package cl.morse.pasoapaso;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Envoltorio nativo de «Morse paso a paso».
 *
 * Sirve la app estática desde assets/www bajo un origen https ficticio
 * (morse.local) interceptado en el dispositivo. Así localStorage —donde vive
 * el progreso— funciona igual que en un sitio normal y la app no necesita
 * permiso de internet.
 *
 * Puente expuesto al JavaScript:
 *   AndroidVibrate.vibrate(milisegundos)
 */
public class MainActivity extends Activity {

    private static final String HOST = "morse.local";
    private static final String START = "https://" + HOST + "/index.html";

    private WebView web;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().setStatusBarColor(Color.parseColor("#f4efe3"));
            getWindow().setNavigationBarColor(Color.parseColor("#f4efe3"));
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                            | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setBackgroundColor(Color.parseColor("#f4efe3"));
        web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);

        web.addJavascriptInterface(new VibrationBridge(), "AndroidVibrate");
        web.addJavascriptInterface(new ThemeBridge(), "AndroidTheme");
        web.setWebViewClient(new LocalClient());

        setContentView(web);
        if (state != null) {
            web.restoreState(state);
        } else {
            web.loadUrl(START);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onPause() {
        // Evita que un tono quede sonando al salir de la app.
        if (web != null) {
            web.evaluateJavascript(
                    "window.MorseApp && window.MorseApp.stopAudio ? window.MorseApp.stopAudio() : null",
                    null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        // La app decide: cierra los ajustes o vuelve al inicio. Cuando ya
        // está en el inicio, la pulsación sale de la app.
        web.evaluateJavascript(
                "window.morseBack ? window.morseBack() : false",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if (value != null && (value.equals("true") || value.equals("\"true\""))) {
                            return;
                        }
                        MainActivity.super.onBackPressed();
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("AndroidVibrate");
            web.removeJavascriptInterface("AndroidTheme");
            web.destroy();
        }
        super.onDestroy();
    }

    /** Ajusta las barras del sistema al modo normal o de alto contraste. */
    private class ThemeBridge {
        @JavascriptInterface
        public void setContrast(final boolean dark) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int color = Color.parseColor(dark ? "#0c0b09" : "#f4efe3");
                    getWindow().setStatusBarColor(color);
                    getWindow().setNavigationBarColor(color);
                    int flags = View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    if (!dark) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    getWindow().getDecorView().setSystemUiVisibility(flags);
                }
            });
        }
    }

    /** Vibración corta para aciertos, errores y pulsaciones del manipulador. */
    private class VibrationBridge {
        @JavascriptInterface
        public void vibrate(double milliseconds) {
            Vibrator vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator == null || !vibrator.hasVibrator()) return;
            long duration = (long) milliseconds;
            if (duration < 10) duration = 10;
            if (duration > 2000) duration = 2000;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(
                        duration, VibrationEffect.DEFAULT_AMPLITUDE));
            } else {
                vibrator.vibrate(duration);
            }
        }
    }

    /** Sirve assets/www sin salir del dispositivo. */
    private class LocalClient extends WebViewClient {

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !HOST.equals(uri.getHost())) {
                return null;
            }
            String path = uri.getPath();
            if (path == null || path.isEmpty() || "/".equals(path)) {
                path = "/index.html";
            } else if (path.endsWith("/")) {
                path += "index.html";
            }

            String assetPath = "www" + path;
            try {
                InputStream in = getAssets().open(assetPath);
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-cache");
                headers.put("Content-Type", mimeFor(path));
                return new WebResourceResponse(
                        mimeFor(path),
                        isText(path) ? "utf-8" : null,
                        200,
                        "OK",
                        headers,
                        in);
            } catch (Exception e) {
                return new WebResourceResponse(
                        "text/plain",
                        "utf-8",
                        404,
                        "Not Found",
                        new HashMap<String, String>(),
                        null);
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null) return true;
            if (HOST.equals(uri.getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception ignored) {
                // Sin app externa para abrir el enlace.
            }
            return true;
        }
    }

    private static boolean isText(String path) {
        String p = path.toLowerCase();
        return p.endsWith(".html") || p.endsWith(".css") || p.endsWith(".js")
                || p.endsWith(".json") || p.endsWith(".svg");
    }

    private static String mimeFor(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        return "application/octet-stream";
    }
}
