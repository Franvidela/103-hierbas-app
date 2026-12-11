package cl.cartaastral.app;



import android.app.Activity;

import android.content.Context;

import android.content.Intent;

import android.graphics.Color;

import android.net.Uri;

import android.os.Build;

import android.os.Bundle;

import android.print.PrintAttributes;

import android.print.PrintDocumentAdapter;

import android.print.PrintManager;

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

import java.util.Map;



/**

 * Envoltorio nativo de Â«Carta AstralÂ».

 *

 * La interfaz vive en assets/www y se sirve desde un origen https ficticio

 * interceptado en el propio dispositivo. AsÃ­ la app no pide permiso de

 * internet, funciona sin conexiÃ³n y localStorage se comporta como en un sitio.

 */

public class MainActivity extends Activity {



    private static final String HOST = "cartaastral.local";

    private static final String START_URL = "https://" + HOST + "/";



    private WebView web;



    @Override

    protected void onCreate(Bundle savedInstanceState) {

        setTheme(R.style.AppTheme);

        super.onCreate(savedInstanceState);



        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {

            getWindow().setStatusBarColor(Color.parseColor("#0B1018"));

            getWindow().setNavigationBarColor(Color.parseColor("#0B1018"));

            // Iconos claros sobre el fondo nocturno.

            getWindow().getDecorView().setSystemUiVisibility(0);

        }



        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);



        web = new WebView(this);

        web.setLayoutParams(new ViewGroup.LayoutParams(

                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        web.setBackgroundColor(Color.parseColor("#0B1018"));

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



        web.addJavascriptInterface(new PrintBridge(), "CartaAstralAndroid");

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

    public void onBackPressed() {

        if (web != null && web.canGoBack()) {

            web.goBack();

        } else {

            super.onBackPressed();

        }

    }



    @Override

    protected void onDestroy() {

        if (web != null) {

            web.destroy();

        }

        super.onDestroy();

    }



    /**

     * Puente para que el botÃ³n Â«ImprimirÂ» use el diÃ¡logo del sistema

     * (tambiÃ©n permite Â«Guardar como PDFÂ»). Si no hay servicio de impresiÃ³n,

     * se ignora sin interrumpir la app.

     */

    private class PrintBridge {

        @JavascriptInterface

        public void imprimir() {

            runOnUiThread(new Runnable() {

                @Override

                public void run() {

                    try {

                        // La lectura va completa aunque los bloques estÃ©n plegados.

                        web.evaluateJavascript(

                                "(function(){var d=document.querySelectorAll('#resultado .lectura details');" +

                                "for(var i=0;i<d.length;i++){d[i].open=true;}})()",

                                new ValueCallback<String>() {

                                    @Override

                                    public void onReceiveValue(String value) {

                                        printNow();

                                    }

                                });

                    } catch (Exception ignored) {

                        // Sin WebView disponible.

                    }

                }

            });

        }

    }



    private void printNow() {

        try {

            PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);

            if (pm == null) return;

            PrintDocumentAdapter adapter = web.createPrintDocumentAdapter("Carta Astral");

            pm.print("Carta Astral", adapter, new PrintAttributes.Builder().build());

        } catch (Exception ignored) {

            // Sin servicio de impresiÃ³n disponible.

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

            if (uri == null) {

                return true;

            }

            if (HOST.equals(uri.getHost())) {

                return false;

            }

            // Los enlaces externos se abren fuera de la app.

            String scheme = uri.getScheme();

            if ("http".equals(scheme) || "https".equals(scheme) || "mailto".equals(scheme)) {

                try {

                    startActivity(new Intent(Intent.ACTION_VIEW, uri));

                } catch (Exception ignored) {

                    // Sin navegador disponible: no hacemos nada.

                }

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

        if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/json";

        if (p.endsWith(".svg")) return "image/svg+xml";

        if (p.endsWith(".png")) return "image/png";

        if (p.endsWith(".webp")) return "image/webp";

        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";

        if (p.endsWith(".woff2")) return "font/woff2";

        if (p.endsWith(".woff")) return "font/woff";

        if (p.endsWith(".ttf")) return "font/ttf";

        if (p.endsWith(".otf")) return "font/otf";

        return "application/octet-stream";

    }

}

