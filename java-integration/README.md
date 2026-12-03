# AMR Snake & Ladder in the AMRsense Java (Android) app

The game is the same build as the APK and the React Native version: one offline HTML file
(`amrgame/src/main/assets/amrgame/index.html`) shown full screen in a WebView. The `amrgame`
module is plain Java and does the native work: saving progress, vibration, read aloud
(Hindi, Kannada, English), sharing the result card, the Android Back button, and saving
results to SQLite with automatic sync to your server.

## 1. Add the module

1. Copy the `amrgame` folder into the root of the AMRsense Android project (next to `app`).
2. `settings.gradle`: `include ':amrgame'`
3. `app/build.gradle`: `implementation project(':amrgame')`

Needs: AGP 7.0 or newer, `compileSdk` 35 (or change it in `amrgame/build.gradle` to yours), minSdk 21+,
`android.useAndroidX=true`. The manifest entries (activity, permissions, FileProvider) are merged automatically.

## 2. Add the game to the Games section (next to Infection Escape)

```java
import org.amrsense.amrgame.AmrGame;

snakeLadderCard.setOnClickListener(v ->
        AmrGame.open(this, currentUser.getId(), currentLanguage /* "en" | "hi" | "kn" or null */, currentUser.getName()));
```

Icon and texts for your card: `org.amrsense.amrgame.R.drawable.amr_snl_icon`,
`R.string.amr_game_title`, `R.string.amr_game_subtitle`.

## 3. Start result sync after login

```java
AmrGame.startSync(getApplicationContext(), new AmrGameSyncConfig() {
    @Override public String baseUrl() { return BuildConfig.API_URL; }      // e.g. https://api.amrsense.org
    @Override public String path() { return "/api/v1/snl/results"; }
    @Override public String getToken() { return session.getAccessToken(); } // background thread, may refresh
    @Override public String getUserId() { return session.getUserId(); }
});
```

On logout: `AmrGame.stopSync();` and, to remove this user's game progress from the phone, `AmrGame.clearData(context);`

Each finished game sends `POST {baseUrl}{path}` with `Authorization: Bearer <token>`, `Idempotency-Key: <clientGameId>`
and the body `{"userId","clientGameId","points","won"}`. This is the same request the React Native app sends.
Offline or server down: the result waits in SQLite and is sent when the network comes back, when the app
returns to the foreground, or on a retry timer. 2xx and 409 count as done.

## Updating the game later

In the `snake-ladder-amrsense` project run `npm run build:java`, then copy the new
`amrgame/src/main/assets/amrgame/index.html` into the app.

## Demo

`sample` is a small app with a Games screen (Infection Escape + AMR Snake & Ladder) that shows the setup.
Build it with `gradlew :sample:assembleDebug`. It is not needed in the real app.
