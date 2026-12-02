package org.amrsense.javademo;

import android.app.Application;

import org.amrsense.amrgame.AmrGame;
import org.amrsense.amrgame.AmrGameSyncConfig;

/** In the real app: start sync after login, with your server URL, token and user id. */
public class DemoApp extends Application {
    static final String DEMO_USER = "demo-user-1";

    @Override
    public void onCreate() {
        super.onCreate();
        AmrGame.startSync(this, new AmrGameSyncConfig() {
            @Override public String baseUrl() { return "https://api.amrsense.example"; } // demo: no server, results wait in SQLite
            @Override public String path() { return "/api/v1/snl/results"; }
            @Override public String getToken() { return "demo-token"; }
            @Override public String getUserId() { return DEMO_USER; }
        });
    }
}
