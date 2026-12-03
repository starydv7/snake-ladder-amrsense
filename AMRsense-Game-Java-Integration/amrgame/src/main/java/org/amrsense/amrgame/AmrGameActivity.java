package org.amrsense.amrgame;

import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.util.Base64;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.charset.Charset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

/**
 * Full-screen AMRsense Snake &amp; Ladder game. Works offline: the whole game is one HTML file
 * in assets/amrgame/index.html, shown in a WebView. Start it with {@link AmrGame#open}.
 *
 * The page talks to this screen with JSON messages (the same messages it sends to the
 * AMRsense React Native app): saving, vibration, read aloud, sharing, results and closing.
 */
public class AmrGameActivity extends AppCompatActivity {
    private static final String TAG = "AmrGame";
    private static final String ASSET = "amrgame/index.html";
    // A made-up https address for the page, so web storage works. Nothing is loaded from it.
    private static final String BASE_URL = "https://amrsense-game.local/";
    private static final int CREAM = Color.parseColor("#FDF8EF");
    private static final Pattern LOCALE_TAG = Pattern.compile("^[a-z]{2}-[A-Z]{2}$");
    private static final Pattern GAME_ID = Pattern.compile("^[A-Za-z0-9_-]{1,64}$");
    private static final String EXIT_JS =
            "if (window.__amrBack) { window.__amrBack(); } else { AmrAndroid.postMessage(JSON.stringify({ source: 'amrsense-game', type: 'exit' })); } void 0;";

    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private WebView web;
    private ProgressBar loading;
    private String userId;
    private boolean destroyed;

    // Read aloud. Requests that arrive before the engine is ready wait in `ttsWaiting`.
    private TextToSpeech tts;
    private int ttsState; // 0 starting, 1 ready, -1 failed
    private final List<Runnable> ttsWaiting = new ArrayList<>();

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        userId = getIntent().getStringExtra(AmrGame.EXTRA_USER_ID);

        // Edge-to-edge safe: the game is padded away from the status bar, notch and nav bar.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(true);
        bars.setAppearanceLightNavigationBars(true);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(CREAM);
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets i = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        try {
            web = new WebView(this);
        } catch (Exception e) {
            // No WebView on this phone (rare: disabled or updating "Android System WebView").
            Log.e(TAG, "WebView not available", e);
            Toast.makeText(this, "Please update Android System WebView to play.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        web.setBackgroundColor(CREAM);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // the game has its own text size setting
        s.setSupportMultipleWindows(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true); // chrome://inspect in debug builds only
        }
        web.addJavascriptInterface(new JsBridge(), "AmrAndroid");
        web.setWebViewClient(new Client());
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        loading = new ProgressBar(this);
        root.addView(loading, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        setContentView(root);

        // Android back button: the game goes one screen back; on its home screen it closes.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (web == null) finish();
                else web.evaluateJavascript(EXIT_JS, null);
            }
        });

        tts = new TextToSpeech(getApplicationContext(), status -> main.post(() -> {
            ttsState = status == TextToSpeech.SUCCESS ? 1 : -1;
            List<Runnable> run = new ArrayList<>(ttsWaiting);
            ttsWaiting.clear();
            for (Runnable r : run) r.run();
        }));

        loadGame();
    }

    // The saved data and settings are written into the page itself, before the game code runs.
    private void loadGame() {
        final String language = getIntent().getStringExtra(AmrGame.EXTRA_LANGUAGE);
        final String playerName = getIntent().getStringExtra(AmrGame.EXTRA_PLAYER_NAME);
        io.execute(() -> {
            final String html;
            try {
                String page = readAsset(ASSET);
                JSONObject config = new JSONObject();
                if (language != null) config.put("language", language);
                if (playerName != null) config.put("playerName", playerName);
                String boot = "<script>"
                        // The game was written for a React Native WebView; this gives it the same API.
                        + "window.ReactNativeWebView={postMessage:function(m){try{AmrAndroid.postMessage(String(m));}catch(e){}}};"
                        + "window.__AMRSENSE_STORE__=" + safeJson(AmrGameStore.snapshot(this).toString()) + ";"
                        + "window.__AMRSENSE_CONFIG__=" + safeJson(config.toString()) + ";"
                        + "</script>";
                int head = page.indexOf("<head>");
                html = head < 0 ? boot + page : page.substring(0, head + 6) + boot + page.substring(head + 6);
            } catch (Exception e) {
                Log.e(TAG, "Could not load " + ASSET, e);
                main.post(() -> {
                    Toast.makeText(this, "The game could not be opened.", Toast.LENGTH_LONG).show();
                    finish();
                });
                return;
            }
            main.post(() -> {
                if (!destroyed && web != null) web.loadDataWithBaseURL(BASE_URL, html, "text/html", "UTF-8", null);
            });
        });
    }

    private String readAsset(String name) throws Exception {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream(2 * 1024 * 1024);
            byte[] buf = new byte[64 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return new String(out.toByteArray(), Charset.forName("UTF-8"));
        }
    }

    /** JSON that is safe to place inside a script tag. */
    static String safeJson(String json) {
        return json.replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
    }

    private void reply(int id, Object value) {
        if (destroyed || web == null) return;
        String v = value == null ? "null" : value instanceof Boolean ? value.toString() : JSONObject.quote(String.valueOf(value));
        web.evaluateJavascript("window.__amrReply && window.__amrReply(" + id + ", " + safeJson(v) + ");", null);
    }

    /** Called by the page (on a WebView thread). Work is moved to the main thread. */
    final class JsBridge {
        @JavascriptInterface
        public void postMessage(String data) {
            if (data == null || data.length() > 12 * 1024 * 1024) return;
            main.post(() -> {
                if (!destroyed) handle(data);
            });
        }
    }

    // Messages come from our own bundled page, but they are still checked before use.
    private void handle(String data) {
        JSONObject m;
        try {
            m = new JSONObject(data);
        } catch (Exception e) {
            return;
        }
        if (!"amrsense-game".equals(m.optString("source"))) return;
        switch (m.optString("type")) {
            case "store": {
                Object key = m.opt("key"), value = m.opt("value");
                if (!(key instanceof String) || !((String) key).startsWith(AmrGameStore.PREFIX)) return;
                if (value == JSONObject.NULL || value == null) AmrGameStore.put(this, (String) key, null);
                else if (value instanceof String) AmrGameStore.put(this, (String) key, (String) value);
                break;
            }
            case "haptic": {
                JSONArray p = m.optJSONArray("pattern");
                if (p == null || p.length() == 0 || p.length() > 12) return;
                long[] pattern = new long[p.length()];
                for (int i = 0; i < p.length(); i++) {
                    if (!(p.opt(i) instanceof Number)) return;
                    pattern[i] = Math.max(0, Math.min(1000, Math.round(p.optDouble(i))));
                }
                vibrate(pattern);
                break;
            }
            case "speak": {
                String text = m.optString("text", null), lang = m.optString("lang", "");
                if (text == null || text.length() > 4000 || !LOCALE_TAG.matcher(lang).matches()) return;
                whenTtsReady(() -> speak(text, lang));
                break;
            }
            case "stopSpeak":
                stopSpeech();
                break;
            case "canSpeak": {
                Object id = m.opt("id");
                String lang = m.optString("lang", "");
                if (!(id instanceof Integer) || !LOCALE_TAG.matcher(lang).matches()) return;
                whenTtsReady(() -> reply((Integer) id, canSpeak(lang)));
                break;
            }
            case "share": {
                Object id = m.opt("id");
                String url = m.optString("dataUrl", ""), name = m.optString("filename", ""), text = m.optString("text", "");
                if (!(id instanceof Integer) || !url.startsWith("data:image/png;base64,")) return;
                share((Integer) id, url, name, text);
                break;
            }
            case "gameResult": {
                Object gid = m.opt("clientGameId"), pts = m.opt("points"), won = m.opt("won");
                if (!(gid instanceof String) || !GAME_ID.matcher((String) gid).matches()) return;
                if (!(pts instanceof Integer || pts instanceof Long) || !(won instanceof Boolean)) return;
                long points = ((Number) pts).longValue();
                if (points < 0 || points > 100000) return;
                if (userId == null) {
                    Log.w(TAG, "No userId given to AmrGame.open(), game result not saved");
                    return;
                }
                AmrGameResults.get(this).save(userId, (String) gid, (int) points, (Boolean) won);
                break;
            }
            case "exit":
                stopSpeech();
                finish();
                break;
            default:
                break;
        }
    }

    // ---------- vibration ----------
    private void vibrate(long[] p) {
        try {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            // The game uses web timing (vibrate, pause, vibrate...). Android patterns start with a pause.
            long[] timings = new long[p.length + 1];
            System.arraycopy(p, 0, timings, 1, p.length);
            if (Build.VERSION.SDK_INT >= 26) {
                if (p.length == 1) {
                    if (p[0] > 0) v.vibrate(VibrationEffect.createOneShot(p[0], VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    v.vibrate(VibrationEffect.createWaveform(timings, -1));
                }
            } else {
                if (p.length == 1) v.vibrate(p[0]);
                else v.vibrate(timings, -1);
            }
        } catch (Exception ignored) {
            // vibration is a nice-to-have
        }
    }

    // ---------- read aloud ----------
    private void whenTtsReady(Runnable r) {
        if (ttsState == 0) ttsWaiting.add(r);
        else r.run();
    }

    private void speak(String text, String lang) {
        if (ttsState != 1 || tts == null) return;
        try {
            tts.stop();
            tts.setLanguage(Locale.forLanguageTag(lang)); // not installed: the phone's default voice is used
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "amrgame");
        } catch (Exception e) {
            Log.w(TAG, "speak failed", e);
        }
    }

    private void stopSpeech() {
        try {
            if (tts != null && ttsState == 1) tts.stop();
        } catch (Exception ignored) {
            // nothing to stop
        }
    }

    private boolean canSpeak(String lang) {
        if (ttsState != 1 || tts == null) return false;
        String code = lang.substring(0, 2);
        try {
            Set<Voice> voices = tts.getVoices();
            if (voices != null) {
                for (Voice v : voices) {
                    if (v.getLocale() != null && code.equalsIgnoreCase(v.getLocale().getLanguage())
                            && !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                        return true;
                    }
                }
                return false;
            }
            return tts.isLanguageAvailable(Locale.forLanguageTag(lang)) >= TextToSpeech.LANG_AVAILABLE;
        } catch (Exception e) {
            return false;
        }
    }

    // ---------- share the result card ----------
    private void share(int id, String dataUrl, String filename, String text) {
        final String name = filename.replaceAll("[^A-Za-z0-9_.-]", "_").replaceAll("\\.png$", "");
        io.execute(() -> {
            Uri uri = null;
            try {
                byte[] png = Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT);
                File dir = new File(getCacheDir(), "amrgame_share");
                if (!dir.isDirectory() && !dir.mkdirs()) throw new IllegalStateException("no cache dir");
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) f.delete(); // keep only the latest card
                File file = new File(dir, (name.isEmpty() ? "amrsense" : name) + ".png");
                try (FileOutputStream out = new FileOutputStream(file)) {
                    out.write(png);
                }
                uri = FileProvider.getUriForFile(this, getPackageName() + ".amrgame.fileprovider", file);
            } catch (Exception e) {
                Log.w(TAG, "share: could not write image", e);
            }
            final Uri shared = uri;
            main.post(() -> {
                if (destroyed) return;
                Intent send = new Intent(Intent.ACTION_SEND);
                send.putExtra(Intent.EXTRA_TEXT, text);
                if (shared != null) {
                    send.setType("image/png");
                    send.putExtra(Intent.EXTRA_STREAM, shared);
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } else {
                    send.setType("text/plain");
                }
                try {
                    startActivity(Intent.createChooser(send, getString(R.string.amr_game_share)));
                    reply(id, "shared");
                } catch (ActivityNotFoundException e) {
                    reply(id, "failed");
                }
            });
        });
    }

    // ---------- page navigation and crashes ----------
    private final class Client extends WebViewClient {
        @Override
        public void onPageFinished(WebView view, String url) {
            if (loading != null) loading.setVisibility(View.GONE);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return openOutside(request.getUrl());
        }

        @SuppressWarnings("deprecation")
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return openOutside(Uri.parse(url));
        }

        // The game never navigates. Web links (for example the AMRsense site) open in the browser.
        private boolean openOutside(Uri uri) {
            String scheme = uri.getScheme();
            if ("http".equals(scheme) || "https".equals(scheme)) {
                if (BASE_URL.startsWith(scheme + "://" + uri.getHost())) return true;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {
                    // no browser
                }
            }
            return true;
        }

        // If the WebView's renderer crashes or is killed for memory, close the game instead of
        // crashing the whole AMRsense app. Progress is already saved.
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            Log.w(TAG, "WebView renderer gone, closing the game");
            if (web != null) {
                ((ViewGroup) web.getParent()).removeView(web);
                web.destroy();
                web = null;
            }
            finish();
            return true;
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        stopSpeech();
        if (web != null) web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onDestroy() {
        destroyed = true;
        ttsWaiting.clear();
        if (tts != null) {
            try {
                tts.shutdown();
            } catch (Exception ignored) {
                // already gone
            }
            tts = null;
        }
        if (web != null) {
            web.removeJavascriptInterface("AmrAndroid");
            ViewGroup parent = (ViewGroup) web.getParent();
            if (parent != null) parent.removeView(web);
            web.destroy();
            web = null;
        }
        io.shutdown();
        super.onDestroy();
    }
}
