package cl.litueche.arboles;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/**
 * Guía de campo: Árboles nativos del secano costero de Litueche.
 *
 * La app es un contenedor nativo del contenido HTML incluido en assets/www.
 * Funciona sin conexión; los enlaces externos y los QR se abren en el navegador.
 */
public class MainActivity extends Activity {

    private static final String INICIO = "file:///android_asset/www/index.html";

    private WebView web;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(246, 242, 231));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings ajustes = web.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setAllowFileAccess(true);
        ajustes.setAllowContentAccess(false);
        ajustes.setAllowFileAccessFromFileURLs(false);
        ajustes.setAllowUniversalAccessFromFileURLs(false);
        ajustes.setSupportZoom(true);
        ajustes.setBuiltInZoomControls(true);
        ajustes.setDisplayZoomControls(false);
        ajustes.setMediaPlaybackRequiresUserGesture(true);
        ajustes.setTextZoom(100);

        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new AlmacenNativo(), "PuenteNativo");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest peticion) {
                return abrirFuera(peticion.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView vista, String url) {
                return abrirFuera(Uri.parse(url));
            }
        });

        setContentView(web);

        if (estado == null) {
            web.loadUrl(INICIO);
        } else {
            web.restoreState(estado);
        }
    }

    /** Mantiene la navegación interna y deriva los enlaces web al navegador. */
    private boolean abrirFuera(Uri uri) {
        if (uri == null) return true;
        String esquema = uri.getScheme();
        if (esquema == null) return true;
        if ("file".equals(esquema)) return false;
        if ("http".equals(esquema) || "https".equals(esquema)) {
            try {
                Intent intento = new Intent(Intent.ACTION_VIEW, uri);
                intento.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intento);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(this, R.string.sin_navegador, Toast.LENGTH_SHORT).show();
            }
            return true;
        }
        return true;
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    /**
     * Puente para guardar el registro de especies observadas aunque el WebView
     * no permita localStorage sobre el origen file://.
     */
    public class AlmacenNativo {
        @JavascriptInterface
        public String leer(String clave) {
            return getSharedPreferences("guia_litueche", MODE_PRIVATE).getString(clave, "[]");
        }

        @JavascriptInterface
        public void guardar(String clave, String valor) {
            getSharedPreferences("guia_litueche", MODE_PRIVATE)
                    .edit()
                    .putString(clave, valor)
                    .apply();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle salida) {
        super.onSaveInstanceState(salida);
        if (web != null) web.saveState(salida);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.setWebChromeClient(null);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
