package org.amrsense.amrgame;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.Map;

/**
 * Saved game data (progress, coins, pets, settings) as key -> JSON string in SharedPreferences.
 * The page receives a snapshot when it starts and sends every change back.
 */
final class AmrGameStore {
    private AmrGameStore() {}

    static final String PREFIX = "amrsense-snl";
    private static final String FILE = "amrsense_snl_store";
    private static final int MAX_VALUE = 2 * 1024 * 1024; // one key never needs more than this

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(FILE, Context.MODE_PRIVATE);
    }

    static JSONObject snapshot(Context c) {
        JSONObject out = new JSONObject();
        for (Map.Entry<String, ?> e : prefs(c).getAll().entrySet()) {
            if (e.getKey().startsWith(PREFIX) && e.getValue() instanceof String) {
                try {
                    out.put(e.getKey(), e.getValue());
                } catch (Exception ignored) {
                    // a bad entry is skipped; the game uses its default
                }
            }
        }
        return out;
    }

    /** value == null removes the key. */
    static void put(Context c, String key, String value) {
        if (key == null || !key.startsWith(PREFIX) || key.length() > 200) return;
        if (value != null && value.length() > MAX_VALUE) return;
        SharedPreferences.Editor ed = prefs(c).edit();
        if (value == null) ed.remove(key);
        else ed.putString(key, value);
        ed.apply();
    }

    static void clear(Context c) {
        prefs(c).edit().clear().apply();
    }
}
