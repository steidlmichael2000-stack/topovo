package de.topovo.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.database.Cursor;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;

/**
 * Topovo als App: ein randloser WebView um die Live-Seite. Die Karte läuft unter Status- und
 * Gestenleiste durch; deren Höhe geht als CSS-Pixel an die Seite (TopovoAndroid.raender(),
 * window.androidRaender), die damit --sa-oben/--sa-unten setzt. Updates kommen wie bisher über
 * GitHub Pages, die App selbst muss dafür nicht neu.
 */
public class Haupt extends Activity {
    static final String START = "https://steidlmichael2000-stack.github.io/topovo/";
    static final String HOST = "steidlmichael2000-stack.github.io";
    static final String PFAD = "/topovo";
    static final int DATEI_WAHL = 1, ORT_RECHT = 2;

    WebView web;
    float oben, unten;
    ValueCallback<Uri[]> dateiRueckruf;
    GeolocationPermissions.Callback ortRueckruf;
    String ortHerkunft;
    boolean geladen;
    /** Zufallswort für die Brücke: addJavascriptInterface gilt auch in fremden Rahmen (Windy-Player). Wer schreiben oder
     *  übergebene Dateien lesen will, muss es mitgeben; bekommen hat es nur die Seite im Hauptrahmen (geheimSenden). */
    final String geheim = new java.math.BigInteger(130, new java.security.SecureRandom()).toString(32);
    /** Mit „Öffnen mit“ oder Teilen übergebene Dateien, bis die Seite sie abholt (androidEingang in app.js) */
    final ArrayList<Object[]> eingang = new ArrayList<>();
    static final int EINGANG_MAX = 100_000_000;   // wie KML_MAX_DATEI in app.js

    @Override
    protected void onCreate(Bundle stand) {
        super.onCreate(stand);
        Window w = getWindow();
        w.setDecorFitsSystemWindows(false);   // randlos (ab Android 15 ohnehin Pflicht)
        if (Build.VERSION.SDK_INT >= 30) w.getAttributes().layoutInDisplayCutoutMode =
                android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;

        /* Seite vom Laptop aus über USB prüfen (chrome://inspect bzw. adb, 12.11.2026): geht nur mit
         * eingeschaltetem USB-Debugging und am Handy bestätigtem Rechner. */
        WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(0xff14181d);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);   // target=_blank landet in shouldOverrideUrlLoading
        s.setTextZoom(100);                   // Systemschriftgröße würde sonst die Leisten sprengen
        s.setUserAgentString(s.getUserAgentString() + " TopovoAndroid/1");

        web.addJavascriptInterface(new Bruecke(), "TopovoAndroid");

        web.setOnApplyWindowInsetsListener((v, ins) -> {
            Insets i = ins.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            float d = getResources().getDisplayMetrics().density;
            oben = i.top / d;
            unten = i.bottom / d;
            raenderSenden();
            return ins;
        });

        // Laserkacheln nativ (Nativ.java): Kachel mitschreiben und …/_nativ/schneiden beantworten — aus Seite, Workern und Service Worker
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebResourceRequest r) { return Nativ.abfangen(Haupt.this, r); }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return Nativ.abfangen(Haupt.this, r); }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("https".equals(u.getScheme()) && HOST.equals(u.getHost())
                        && u.getPath() != null && u.getPath().startsWith(PFAD)) return false;
                /* Der eingebettete Windy-Player blättert im eigenen Rahmen (Zeitraffer 24 h/30 Tage …) —
                 * das blieb nicht im iframe, sondern öffnete Firefox (01.12.2026 am Xiaomi). Links mit
                 * target=_blank (Windy-Logo) kommen als Hauptrahmen und gehen weiter nach außen. */
                String h = u.getHost();
                if (!r.isForMainFrame() && "https".equals(u.getScheme()) && h != null
                        && (h.equals("windy.com") || h.endsWith(".windy.com"))) return false;
                aussenOeffnen(u);
                return true;
            }

            @Override
            public void onPageCommitVisible(WebView v, String url) { geheimSenden(); }

            @Override
            public void onPageFinished(WebView v, String url) {
                geheimSenden();
                raenderSenden();
                geladen = true;
                synchronized (eingang) { if (!eingang.isEmpty()) eingangMelden(); }
            }

            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                // Der Seitenprozess ist weg (Speicher): neu aufbauen statt abzustürzen
                recreate();
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String herkunft, GeolocationPermissions.Callback cb) {
                if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    cb.invoke(herkunft, true, false);
                    return;
                }
                ortRueckruf = cb;
                ortHerkunft = herkunft;
                requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION}, ORT_RECHT);
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (dateiRueckruf != null) dateiRueckruf.onReceiveValue(null);
                dateiRueckruf = cb;
                // Alle Dateien zeigen: Android kennt für KML, GPX und DXF oft keinen Typ und blendet sie sonst aus
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(Intent.createChooser(i, "Datei öffnen"), DATEI_WAHL);
                } catch (ActivityNotFoundException e) {
                    dateiRueckruf = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest r) { r.deny(); }

            /* Vollbild aus der Seite (Windy-Player, 01.12.2026): Ohne diese beiden Stellen kann der WebView
             * kein requestFullscreen, und Windy wich auf den Browser aus. Zurück beendet es (onBackPressed). */
            @Override
            public void onShowCustomView(View v, CustomViewCallback cb) {
                if (vollbild != null) { cb.onCustomViewHidden(); return; }
                vollbildZu = cb;
                /* Die App ist randlos: ohne Rand lagen Windys Knöpfe unter der Gestenleiste und in der
                 * runden Displayecke („Verkleinern“ hing unten rechts, 01.12.2026). Systemleisten aus, Rand
                 * nach Leisten, Kamerausschnitt und Eckenradius (so viel, dass ein Knopf ganz drin liegt). */
                FrameLayout huelle = new FrameLayout(Haupt.this);
                huelle.setBackgroundColor(Color.BLACK);
                huelle.addView(v, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                huelle.setOnApplyWindowInsetsListener((h, ins) -> {
                    Insets i = ins.getInsetsIgnoringVisibility(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    int[] r = new int[4];
                    if (Build.VERSION.SDK_INT >= 31) {
                        int[] lage = { android.view.RoundedCorner.POSITION_TOP_LEFT, android.view.RoundedCorner.POSITION_TOP_RIGHT,
                                android.view.RoundedCorner.POSITION_BOTTOM_RIGHT, android.view.RoundedCorner.POSITION_BOTTOM_LEFT };
                        for (int k = 0; k < 4; k++) {
                            android.view.RoundedCorner e = ins.getRoundedCorner(lage[k]);
                            r[k] = e == null ? 0 : (int) Math.ceil(e.getRadius() * 0.3);
                        }
                    }
                    // Gegenüber gleich viel, damit das Bild mittig sitzt (oben Statusleiste, seitlich das Kameraloch)
                    int x = Math.max(Math.max(i.left, i.right), Math.max(Math.max(r[0], r[1]), Math.max(r[2], r[3])));
                    int y = Math.max(Math.max(i.top, i.bottom), Math.max(Math.max(r[0], r[1]), Math.max(r[2], r[3])));
                    h.setPadding(x, y, x, y);
                    return ins;
                });
                vollbild = huelle;
                // Querformat wie bei Video-Playern: hochkant legte Windy das 16:9-Bild oben an, darunter nur Schwarz
                vollbildDrehung = getRequestedOrientation();
                setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                ((ViewGroup) getWindow().getDecorView()).addView(huelle, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                if (Build.VERSION.SDK_INT >= 30) {
                    getWindow().getInsetsController().hide(WindowInsets.Type.systemBars());
                    getWindow().getInsetsController().setSystemBarsBehavior(
                            android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                }
            }

            @Override
            public void onHideCustomView() { vollbildEnde(); }
        });

        // Echte Downloads (keine blob:, die laufen über die Brücke) öffnet der Browser
        web.setDownloadListener((url, ua, cd, mime, laenge) -> aussenOeffnen(Uri.parse(url)));

        if (stand != null) web.restoreState(stand);
        else web.loadUrl(START);
        eingangAufnehmen(getIntent());
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        eingangAufnehmen(i);
    }

    /** Liest übergebene Dateien gleich ein — die Leseberechtigung gilt nur, solange der Auftrag läuft. */
    void eingangAufnehmen(Intent i) {
        if (i == null) return;
        ArrayList<Uri> uris = new ArrayList<>();
        String a = i.getAction();
        if (Intent.ACTION_VIEW.equals(a) && i.getData() != null) uris.add(i.getData());
        else if (Intent.ACTION_SEND.equals(a)) {
            Uri u = (Uri) i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u != null) uris.add(u);
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(a)) {
            ArrayList<Uri> l = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (l != null) uris.addAll(l);
        }
        if (uris.isEmpty()) {
            if (Intent.ACTION_SEND.equals(a)) Toast.makeText(this, "Topovo öffnet nur Dateien (KML, KMZ, GPX, DXF, DWG, CSV)", Toast.LENGTH_LONG).show();
            return;
        }
        setIntent(new Intent(Intent.ACTION_MAIN));   // nach Drehen nicht noch einmal öffnen
        for (Uri u : uris) {
            String name = "Datei";
            try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                if (c != null && c.moveToFirst() && c.getString(0) != null) name = c.getString(0);
            } catch (Exception ignoriert) { }
            if ("Datei".equals(name) && u.getLastPathSegment() != null) name = u.getLastPathSegment();
            try (InputStream ein = getContentResolver().openInputStream(u)) {
                ByteArrayOutputStream puffer = new ByteArrayOutputStream();
                byte[] b = new byte[1 << 16];
                int n, summe = 0;
                while ((n = ein.read(b)) > 0) {
                    summe += n;
                    if (summe > EINGANG_MAX) throw new java.io.IOException("zu groß");
                    puffer.write(b, 0, n);
                }
                synchronized (eingang) { eingang.add(new Object[]{name, puffer.toByteArray()}); }
            } catch (Exception e) {
                Toast.makeText(this, name + " ließ sich nicht lesen", Toast.LENGTH_LONG).show();
            }
        }
        if (geladen) eingangMelden();
    }

    void eingangMelden() {
        web.post(() -> web.evaluateJavascript("window.androidEingang&&window.androidEingang()", null));
    }

    /** evaluateJavascript läuft nur im Hauptrahmen, und dort steht immer Topovo (shouldOverrideUrlLoading). */
    void geheimSenden() {
        if (web == null) return;
        web.evaluateJavascript("window.androidGeheim='" + geheim + "'", null);
    }
    void raenderSenden() {
        if (web == null) return;
        String js = String.format(Locale.ROOT,
                "window.androidRaender&&window.androidRaender({oben:%.2f,unten:%.2f})", oben, unten);
        web.post(() -> web.evaluateJavascript(js, null));
    }

    void aussenOeffnen(Uri u) {
        try {
            Intent i = "intent".equals(u.getScheme())
                    ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME)
                    : new Intent(Intent.ACTION_VIEW, u);
            i.addCategory(Intent.CATEGORY_BROWSABLE);
            i.setComponent(null);
            i.setSelector(null);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "Keine App für diesen Link", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onActivityResult(int code, int ergebnis, Intent daten) {
        if (code == DATEI_WAHL && dateiRueckruf != null) {
            Uri[] uris = null;
            if (ergebnis == RESULT_OK && daten != null) {
                if (daten.getClipData() != null) {
                    int n = daten.getClipData().getItemCount();
                    uris = new Uri[n];
                    for (int k = 0; k < n; k++) uris[k] = daten.getClipData().getItemAt(k).getUri();
                } else if (daten.getData() != null) uris = new Uri[]{daten.getData()};
            }
            dateiRueckruf.onReceiveValue(uris);
            dateiRueckruf = null;
            return;
        }
        super.onActivityResult(code, ergebnis, daten);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] rechte, int[] ergebnisse) {
        if (code == ORT_RECHT && ortRueckruf != null) {
            boolean ja = false;
            for (int e : ergebnisse) ja |= e == PackageManager.PERMISSION_GRANTED;
            ortRueckruf.invoke(ortHerkunft, ja, false);
            ortRueckruf = null;
        }
    }

    View vollbild;
    WebChromeClient.CustomViewCallback vollbildZu;
    int vollbildDrehung = android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;

    void vollbildEnde() {
        if (vollbild == null) return;
        ((ViewGroup) getWindow().getDecorView()).removeView(vollbild);
        vollbild = null;
        setRequestedOrientation(vollbildDrehung);
        if (Build.VERSION.SDK_INT >= 30) getWindow().getInsetsController().show(WindowInsets.Type.systemBars());
        WebChromeClient.CustomViewCallback cb = vollbildZu;
        vollbildZu = null;
        if (cb != null) cb.onCustomViewHidden();
    }

    @Override
    public void onBackPressed() {
        if (vollbild != null) { vollbildEnde(); return; }
        // Die Seite fängt Zurück über ihre Wache im Verlauf ab (Leisten schließen, 3D-Ansicht)
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle aus) {
        super.onSaveInstanceState(aus);
        web.saveState(aus);
    }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() {
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    /** Was die Seite aufrufen kann (window.TopovoAndroid). Läuft nicht im UI-Faden. */
    class Bruecke {
        final HashMap<Integer, Ausgabe> offen = new HashMap<>();
        final java.security.SecureRandom zufall = new java.security.SecureRandom();   // Nummern nicht erratbar (teil, ende)
        boolean fremd(String wort) { return !geheim.equals(wort); }

        class Ausgabe {
            OutputStream aus;
            Uri download;     // in Downloads, sonst Teilen
            File datei;
            String name, mime;
            boolean ansehen;  // nach dem Schreiben im PDF-Betrachter öffnen statt teilen (1.7)
        }

        /** Ob libtopovo.so geladen ist (Laserkacheln nativ entpacken, Nativ.java) */
        @JavascriptInterface
        public boolean nativ() { return Nativ.DA; }

        /** Freier und gesamter Platz der Datenpartition in Bytes (navigator.storage.estimate kappt bei 10 GiB) */
        @JavascriptInterface
        public String speicher() {
            File d = getFilesDir();
            return "{\"frei\":" + d.getUsableSpace() + ",\"gesamt\":" + d.getTotalSpace() + "}";
        }

        @JavascriptInterface
        public String raender() {
            return String.format(Locale.ROOT, "{\"oben\":%.2f,\"unten\":%.2f}", oben, unten);
        }

        /** Liste der übergebenen Dateien als JSON [{"name":…,"groesse":…}], Reihenfolge = Index */
        @JavascriptInterface
        public String eingang(String wort) {
            if (fremd(wort)) return "[]";
            StringBuilder j = new StringBuilder("[");
            synchronized (eingang) {
                for (int k = 0; k < eingang.size(); k++) {
                    if (k > 0) j.append(',');
                    String n = ((String) eingang.get(k)[0]).replace("\\", "\\\\").replace("\"", "\\\"");
                    j.append("{\"name\":\"").append(n).append("\",\"groesse\":").append(((byte[]) eingang.get(k)[1]).length).append('}');
                }
            }
            return j.append(']').toString();
        }

        @JavascriptInterface
        public String eingangTeil(String wort, int k, int von, int laenge) {
            if (fremd(wort)) return "";
            synchronized (eingang) {
                if (k < 0 || k >= eingang.size()) return "";
                byte[] b = (byte[]) eingang.get(k)[1];
                int bis = Math.min(b.length, von + laenge);
                return von >= bis ? "" : Base64.encodeToString(b, von, bis - von, Base64.NO_WRAP);
            }
        }

        /** Die ersten n Einträge sind abgeholt */
        @JavascriptInterface
        public void eingangFertig(String wort, int n) {
            if (fremd(wort)) return;
            synchronized (eingang) { for (int k = 0; k < n && !eingang.isEmpty(); k++) eingang.remove(0); }
        }

        /** Neue Datei, Art: "download", "teilen" oder "ansehen" (1.7, 03.12.2026 gewünscht: das PDF
         *  erst ansehen, nicht gleich teilen). "ansehen" schreibt wie "teilen" in cache/teilen/ und öffnet
         *  die Datei in ende() mit ACTION_VIEW. */
        @JavascriptInterface
        public synchronized int beginnArt(String wort, String name, String mime, String art) {
            if (fremd(wort)) return -1;
            int id = beginn(name, mime, !"download".equals(art));
            Ausgabe a = offen.get(id);
            if (a != null) a.ansehen = "ansehen".equals(art);
            return id;
        }

        /** Bis 1.8 selbst Teil der Brücke, seit 1.9 nur noch über beginnArt */
        synchronized int beginn(String name, String mime, boolean teilen) {
            try {
                Ausgabe a = new Ausgabe();
                a.name = Teilen.sauber(name);
                a.mime = mime == null || mime.isEmpty() ? Teilen.typ(a.name) : mime;
                if (teilen) {
                    File ordner = new File(getCacheDir(), "teilen");
                    File[] alt = ordner.listFiles();
                    if (alt != null) for (File f : alt) f.delete();   // nur die letzte geteilte Datei behalten
                    ordner.mkdirs();
                    a.datei = new File(ordner, a.name);
                    a.aus = new FileOutputStream(a.datei);
                } else {
                    ContentValues w = new ContentValues();
                    w.put(MediaStore.MediaColumns.DISPLAY_NAME, a.name);
                    w.put(MediaStore.MediaColumns.MIME_TYPE, a.mime);
                    w.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    ContentResolver cr = getContentResolver();
                    a.download = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, w);
                    if (a.download == null) return -1;
                    a.aus = cr.openOutputStream(a.download);
                }
                int id;
                do { id = 1 + zufall.nextInt(Integer.MAX_VALUE - 1); } while (offen.containsKey(id));
                offen.put(id, a);
                return id;
            } catch (Exception e) {
                return -1;
            }
        }

        @JavascriptInterface
        public synchronized boolean teil(int id, String b64) {
            Ausgabe a = offen.get(id);
            if (a == null) return false;
            try {
                a.aus.write(Base64.decode(b64, Base64.DEFAULT));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public synchronized void abbrechen(int id) {
            Ausgabe a = offen.remove(id);
            if (a == null) return;
            try { a.aus.close(); } catch (Exception ignoriert) { }
            if (a.download != null) getContentResolver().delete(a.download, null, null);
            if (a.datei != null) a.datei.delete();
        }

        @JavascriptInterface
        public synchronized void ende(int id) {
            Ausgabe a = offen.remove(id);
            if (a == null) return;
            try { a.aus.close(); } catch (Exception ignoriert) { }
            if (a.download != null) {
                ContentValues w = new ContentValues();
                w.put(MediaStore.MediaColumns.IS_PENDING, 0);
                getContentResolver().update(a.download, w, null, null);
                runOnUiThread(() -> Toast.makeText(Haupt.this, "In Downloads gespeichert: " + a.name, Toast.LENGTH_LONG).show());
            } else if (a.ansehen) {
                Uri u = new Uri.Builder().scheme("content").authority(Teilen.STELLE).appendPath(a.name).build();
                Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, a.mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> {
                    try { startActivity(i); }
                    catch (android.content.ActivityNotFoundException e) {
                        Toast.makeText(Haupt.this, "Keine App zum Ansehen gefunden — bitte Teilen nehmen.", Toast.LENGTH_LONG).show();
                    }
                });
            } else {
                Uri u = new Uri.Builder().scheme("content").authority(Teilen.STELLE).appendPath(a.name).build();
                Intent i = new Intent(Intent.ACTION_SEND).setType(a.mime).putExtra(Intent.EXTRA_STREAM, u)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(android.content.ClipData.newRawUri(a.name, u));
                runOnUiThread(() -> startActivity(Intent.createChooser(i, a.name)));
            }
        }

        @JavascriptInterface
        public void teilenText(String wort, String titel, String text) {
            if (fremd(wort)) return;
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain")
                    .putExtra(Intent.EXTRA_SUBJECT, titel).putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, titel)));
        }
    }
}
