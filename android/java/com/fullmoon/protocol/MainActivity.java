package com.fullmoon.protocol;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.MediaPlayer;
import java.util.HashMap;
import android.webkit.JavascriptInterface;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Full-screen wrapper that runs the bundled game offline. */
public class MainActivity extends Activity {
    private WebView web;
    private final HashMap<String, MediaPlayer> players = new HashMap<>();

    private void stop(String channel) {
        MediaPlayer p = players.remove(channel);
        if (p != null) p.release();
    }

    private void hushAll() {
        for (MediaPlayer p : players.values()) p.release();
        players.clear();
    }

    /** What the bundled game asks the app to do: voices, sharing a game code, leaving. */
    public class Bridge {
        @JavascriptInterface
        public void play(final String key, final String channel) {
            runOnUiThread(() -> {
                stop(channel);
                if (!key.matches("[a-z0-9-]+")) return;
                try (AssetFileDescriptor f = getAssets().openFd("voices/" + key + ".mp3")) {
                    MediaPlayer p = new MediaPlayer();
                    p.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                    p.prepare();
                    p.start();
                    players.put(channel, p);
                } catch (Exception e) {
                    // a missing line stays silent
                }
            });
        }

        @JavascriptInterface
        public void hush() { runOnUiThread(MainActivity.this::hushAll); }

        @JavascriptInterface
        public void share(String text) {
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(send, "Send game code"));
        }

        @JavascriptInterface
        public void exit() { runOnUiThread(MainActivity.this::finish); }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onDestroy() { hushAll(); super.onDestroy(); }
    @Override protected void onPause() { super.onPause(); hushAll(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
}
