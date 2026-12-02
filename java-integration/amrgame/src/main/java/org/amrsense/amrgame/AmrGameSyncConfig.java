package org.amrsense.amrgame;

/**
 * Tells the game where and how to send results. All methods are called on a background
 * thread, so {@link #getToken()} may refresh the token with a blocking network call.
 */
public interface AmrGameSyncConfig {
    /** Server base URL, for example "https://api.amrsense.org". */
    String baseUrl();

    /** Path of the results endpoint, for example "/api/v1/snl/results". */
    String path();

    /** Current access token (refreshed if needed), or null when logged out. */
    String getToken();

    /** Logged-in user's id, or null when logged out. */
    String getUserId();
}
