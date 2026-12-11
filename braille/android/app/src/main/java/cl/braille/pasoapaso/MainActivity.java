package cl.braille.pasoapaso;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Envoltorio nativo de «Braille paso a paso».
 *
 * La interfaz vive en assets/www y se sirve desde un origen https ficticio que
 * se intercepta en el propio dispositivo. Así la app funciona sin conexión,
 * sin permiso de internet y con localStorage igual que en un sitio normal.
 *
 * Puentes expuestos al JavaScript:
 *   AndroidTTS.speak(texto, velocidad) / AndroidTTS.stop()
 *   AndroidVibrate.vibrate(milisegundos)
 */
public class MainActivity extends Activity {

    private static final String HOST = "braille.local";
    private static final String START_URL = "https://" + HOST + "/index.html";

    private WebView web;
    private TtsBridge tts;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        setTheme(R.style.AppTheme);
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().setStatusBarColor(Color.parseColor("#F6F1E6"));
            getWindow().setNavigationBarColor(Color.parseColor("#F6F1E6"));
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                            | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setBackgroundColor(Color.parseColor("#F6F1E6"));
        web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);
        setContentView(web);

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

        tts = new TtsBridge();
        web.addJavascriptInterface(tts, "AndroidTTS");
        web.addJavascriptInterface(new VibrationBridge(), "AndroidVibrate");

        web.setWebViewClient(new LocalClient());
        web.setWebChromeClient(new WebChromeClient());

        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl(START_URL);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onPause() {
        if (tts != null) tts.stop();
        super.onPause();
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        // La app cierra primero ajustes o el detalle abierto. Si no hay nada
        // que cerrar, se navega por el historial y, al final, se sale.
        web.evaluateJavascript(
                "window.brailleBack ? window.brailleBack() : false",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if (value != null && (value.equals("true") || value.equals("\"true\""))) {
                            return;
                        }
                        if (web.canGoBack()) {
                            web.goBack();
                        } else {
                            MainActivity.super.onBackPressed();
                        }
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (web != null) {
            web.removeJavascriptInterface("AndroidTTS");
            web.removeJavascriptInterface("AndroidVibrate");
            web.destroy();
        }
        super.onDestroy();
    }

    /** Voz del sistema en español, controlada desde la app. */
    private class TtsBridge {
        private final TextToSpeech engine;
        private boolean ready = false;
        private String pendingText = null;
        private float pendingRate = 1f;

        TtsBridge() {
            engine = new TextToSpeech(MainActivity.this, new TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    if (status != TextToSpeech.SUCCESS) return;
                    int result = engine.setLanguage(new Locale("es", "ES"));
                    if (result == TextToSpeech.LANG_MISSING_DATA
                            || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                        engine.setLanguage(Locale.getDefault());
                    }
                    ready = true;
                    if (pendingText != null) {
                        String text = pendingText;
                        float rate = pendingRate;
                        pendingText = null;
                        speakNow(text, rate);
                    }
                }
            });
        }

        @JavascriptInterface
        public void speak(final String text, final double rate) {
            if (text == null || text.trim().isEmpty()) return;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (!ready) {
                        pendingText = text;
                        pendingRate = (float) rate;
                    } else {
                        speakNow(text, (float) rate);
                    }
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    pendingText = null;
                    if (ready) engine.stop();
                }
            });
        }

        void speakNow(String text, float rate) {
            float safeRate = Math.max(0.5f, Math.min(2.0f, rate <= 0 ? 1f : rate));
            engine.setSpeechRate(safeRate);
            engine.stop();
            engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "braille-paso-a-paso");
        }

        void shutdown() {
            pendingText = null;
            if (engine != null) {
                engine.stop();
                engine.shutdown();
            }
        }
    }

    /** Vibración corta para aciertos, errores y puntos del cajetín. */
    private class VibrationBridge {
        @JavascriptInterface
        public void vibrate(double milliseconds) {
            Vibrator vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator == null || !vibrator.hasVibrator()) return;
            long duration = (long) milliseconds;
            if (duration < 10) duration = 10;
            if (duration > 2000) duration = 2000;
            vibrator.vibrate(VibrationEffect.createOneShot(
                    duration, VibrationEffect.DEFAULT_AMPLITUDE));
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
            } catch (IOException e) {
                return new WebResourceResponse(
                        "text/plain",
                        "utf-8",
                        404,
                        "Not Found",
                        Collections.<String, String>emptyMap(),
                        new ByteArrayInputStream("No encontrado".getBytes()));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            return uri == null || !HOST.equals(uri.getHost());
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
