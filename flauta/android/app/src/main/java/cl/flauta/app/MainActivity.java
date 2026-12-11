package cl.flauta.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/**
 * Envoltorio nativo del método «Flauta Traversa».
 *
 * La interfaz vive en assets/www y se sirve a un origen https ficticio que se
 * intercepta en el propio dispositivo. Así la app no necesita permiso de
 * internet, funciona sin conexión y localStorage se comporta como en un sitio
 * normal. El único permiso real es RECORD_AUDIO, para el afinador.
 */
public class MainActivity extends Activity {

    private static final String HOST = "flauta.local";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final int REQ_MIC = 7101;

    private WebView web;
    private PermissionRequest pendingWebRequest;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        setTheme(R.style.AppTheme);
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().setStatusBarColor(Color.parseColor("#0E4A58"));
            getWindow().setNavigationBarColor(Color.parseColor("#F6F2E8"));
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setBackgroundColor(Color.parseColor("#F6F2E8"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);

        web.setWebViewClient(new LocalClient());
        web.setWebChromeClient(new MicChromeClient());
        web.addJavascriptInterface(new MicBridge(), "FlautaAndroid");

        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl(START_URL);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        // Primero deja que la app cierre la hoja abierta y vuelva a Inicio;
        // si ya esta en Inicio, sale de la aplicacion.
        web.evaluateJavascript(
                "window.flautaBack ? window.flautaBack() : false",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if ("true".equals(value)) {
                            return;
                        }
                        // La app ya resolvio el historial de vistas: estar en Inicio
                        // significa que Atras debe salir, sin rebobinar el WebView.
                        MainActivity.super.onBackPressed();
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /* ---------- micrófono ---------- */

    private boolean hasMicPermission() {
        return checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                == PackageManager.PERMISSION_GRANTED;
    }

    private void askMicPermission() {
        if (hasMicPermission()) {
            notifyMicPermission(true);
            grantPendingRequest();
        } else {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
        }
    }

    private void notifyMicPermission(final boolean granted) {
        if (web == null) return;
        web.post(new Runnable() {
            @Override
            public void run() {
                if (web == null) return;
                web.evaluateJavascript(
                        "window.flautaMicPermission && window.flautaMicPermission(" + granted + ");",
                        null);
            }
        });
    }

    private void grantPendingRequest() {
        if (pendingWebRequest == null) return;
        try {
            pendingWebRequest.grant(pendingWebRequest.getResources());
        } catch (Exception ignored) {
        }
        pendingWebRequest = null;
    }

    private void denyPendingRequest() {
        if (pendingWebRequest == null) return;
        try {
            pendingWebRequest.deny();
        } catch (Exception ignored) {
        }
        pendingWebRequest = null;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != REQ_MIC) return;
        boolean granted = grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (granted) grantPendingRequest();
        else {
            denyPendingRequest();
            Toast.makeText(this, "Permiso de micrófono denegado", Toast.LENGTH_SHORT).show();
        }
        notifyMicPermission(granted);
    }

    /** Puente para que el JavaScript pida el permiso en el momento justo. */
    private class MicBridge {
        @JavascriptInterface
        public void requestMic() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    askMicPermission();
                }
            });
        }

        @JavascriptInterface
        public String platform() {
            return "android";
        }
    }

    private class MicChromeClient extends WebChromeClient {
        @Override
        public void onPermissionRequest(final PermissionRequest request) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (hasMicPermission()) {
                        request.grant(request.getResources());
                    } else {
                        pendingWebRequest = request;
                        askMicPermission();
                    }
                }
            });
        }

        @Override
        public void onPermissionRequestCanceled(PermissionRequest request) {
            if (pendingWebRequest == request) pendingWebRequest = null;
        }
    }

    /* ---------- servidor local de assets ---------- */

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
            if (uri == null) return true;
            if (HOST.equals(uri.getHost())) return false;
            // Las fuentes del método se abren en el navegador del sistema.
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception ignored) {
            }
            return true;
        }
    }

    private static boolean isText(String path) {
        String p = path.toLowerCase();
        return p.endsWith(".html") || p.endsWith(".css") || p.endsWith(".js")
                || p.endsWith(".json") || p.endsWith(".svg")
                || p.endsWith(".webmanifest");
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
        if (p.endsWith(".woff")) return "font/woff";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}
