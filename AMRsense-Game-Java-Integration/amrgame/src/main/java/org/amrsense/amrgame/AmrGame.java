package org.amrsense.amrgame;

import android.content.Context;
import android.content.Intent;

/**
 * Entry point for the AMRsense Snake &amp; Ladder game inside the AMRsense Java app.
 *
 * <pre>
 * // Games section, next to Infection Escape:
 * AmrGame.open(context, userId, "hi", userName);
 *
 * // Once after login (for example in your Application or main Activity):
 * AmrGame.startSync(context, mySyncConfig);
 *
 * // On logout:
 * AmrGame.stopSync();
 * AmrGame.clearData(context);
 * </pre>
 */
public final class AmrGame {
    private AmrGame() {}

    /** Version of the bundled game page. */
    public static final String GAME_VERSION = "1.0.0";

    static final String EXTRA_USER_ID = "org.amrsense.amrgame.USER_ID";
    static final String EXTRA_LANGUAGE = "org.amrsense.amrgame.LANGUAGE";
    static final String EXTRA_PLAYER_NAME = "org.amrsense.amrgame.PLAYER_NAME";

    /**
     * Opens the game full screen.
     *
     * @param userId     logged-in AMRsense user id. Each finished game's points and win are
     *                   saved for this user and synced. Pass null for guests (nothing is saved).
     * @param language   "en", "hi" or "kn". Pass null to let the player choose in the game.
     * @param playerName shown as Player 1's name (the player can still change it). May be null.
     */
    public static void open(Context context, String userId, String language, String playerName) {
        Intent i = intent(context, userId, language, playerName);
        if (!(context instanceof android.app.Activity)) i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        context.startActivity(i);
    }

    /** Same as {@link #open} but returns the Intent, for apps that start activities themselves. */
    public static Intent intent(Context context, String userId, String language, String playerName) {
        Intent i = new Intent(context, AmrGameActivity.class);
        if (userId != null && !userId.trim().isEmpty()) i.putExtra(EXTRA_USER_ID, userId.trim());
        String lang = normalizeLanguage(language);
        if (lang != null) i.putExtra(EXTRA_LANGUAGE, lang);
        if (playerName != null && !playerName.trim().isEmpty()) {
            String n = playerName.trim();
            i.putExtra(EXTRA_PLAYER_NAME, n.length() > 24 ? n.substring(0, 24) : n);
        }
        return i;
    }

    /** Accepts "en", "hi", "kn" (also "hi-IN", "kn_IN", "Hindi"...). Anything else gives null. */
    static String normalizeLanguage(String language) {
        if (language == null) return null;
        String l = language.trim().toLowerCase(java.util.Locale.ROOT);
        if (l.startsWith("en")) return "en";
        if (l.startsWith("hi")) return "hi";
        if (l.startsWith("kn") || l.startsWith("kan")) return "kn";
        return null;
    }

    /** Starts automatic result sync: now, when the network comes back, and when the app returns to the foreground. */
    public static void startSync(Context context, AmrGameSyncConfig config) {
        AmrGameResults.get(context).start(config);
    }

    /** Stops automatic sync (call on logout). Unsent results stay saved on the phone. */
    public static void stopSync() {
        AmrGameResults.stopIfStarted();
    }

    /** Sends waiting results now. Safe to call any time. */
    public static void syncNow(Context context) {
        AmrGameResults.get(context).syncNow();
    }

    /**
     * Number of results still waiting to be sent for a user. Reads the database:
     * call it from a background thread.
     */
    public static int pendingResults(Context context, String userId) {
        return AmrGameResults.get(context).pendingCount(userId);
    }

    /** Removes the saved game progress, coins and pets on this phone (for example on logout). */
    public static void clearData(Context context) {
        AmrGameStore.clear(context);
    }
}
