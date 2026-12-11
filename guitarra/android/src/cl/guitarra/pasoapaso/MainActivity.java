package cl.guitarra.pasoapaso;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Envoltorio nativo de «Guitarra paso a paso».
 *
 * Sirve la app estática desde assets/www bajo un origen https ficticio
 * (guitarra.local) interceptado en el dispositivo. Así localStorage —donde
 * vive el progreso— funciona igual que en un sitio normal y la app no
 * necesita permiso de internet.
 */
public class MainActivity extends Activity {

    private static final String HOST = "guitarra.local";
    private static final String START = "https://" + HOST + "/index.html";

    private WebView web;
    private PermissionRequest pendingMicRequest;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().setStatusBarColor(Color.parseColor("#1f1b17"));
            getWindow().setNavigationBarColor(Color.parseColor("#f4efe3"));
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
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

        web.setWebViewClient(new LocalClient());

        // El afinador necesita el micrófono. La app solo recibe el audio en
        // directo para medir la frecuencia; no lo guarda ni lo envía.
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        grantMicrophone(request);
                    }
                });
            }
        });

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
        // Evita que una nota o el metrónomo sigan sonando al salir de la app.
        if (web != null) {
            web.evaluateJavascript(
                    "try {" +
                    "if (typeof allNotesOff === 'function') allNotesOff();" +
                    "if (typeof stopSong === 'function') stopSong();" +
                    "if (typeof stopRiff === 'function') stopRiff();" +
                    "if (typeof stopTuner === 'function') stopTuner();" +
                    "if (typeof stopTrainer === 'function') stopTrainer();" +
                    "if (typeof stopMetronome === 'function') stopMetronome();" +
                    "} catch (e) {}",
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

    /** Concede el micrófono solo a la propia app, pidiendo permiso si hace falta. */
    private void grantMicrophone(PermissionRequest request) {
        Uri origin = request.getOrigin();
        if (origin == null || !HOST.equals(origin.getHost())) {
            request.deny();
            return;
        }
        boolean wantsAudio = false;
        for (String resource : request.getResources()) {
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) {
                wantsAudio = true;
                break;
            }
        }
        if (!wantsAudio) {
            request.deny();
            return;
        }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                == PackageManager.PERMISSION_GRANTED) {
            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            return;
        }
        if (pendingMicRequest != null) {
            pendingMicRequest.deny();
        }
        pendingMicRequest = request;
        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 71);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code != 71) return;
        PermissionRequest request = pendingMicRequest;
        pendingMicRequest = null;
        if (request == null) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) {
            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        } else {
            request.deny();
        }
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        // La app decide: cierra la hoja abierta o vuelve al inicio.
        web.evaluateJavascript(
                "window.guitarraBack ? window.guitarraBack() : false",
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
            web.destroy();
        }
        super.onDestroy();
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
                || p.endsWith(".json") || p.endsWith(".webmanifest") || p.endsWith(".svg");
    }

    private static String mimeFor(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }
}
