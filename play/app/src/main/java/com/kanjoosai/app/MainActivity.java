package com.kanjoosai.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.provider.MediaStore;
import android.speech.RecognizerIntent;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.Toast;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

/** The Kanjoos app. All screens are files inside the app. The internet is only used for login, the account copy and the online AI. */
public class MainActivity extends Activity {
    /* The screens keep the address of the website, so login and the account work the same. The files come from the app, never from the internet */
    private static final String HOST = "kanjoosai.pages.dev", HOME = "https://" + HOST + "/";
    private static final int VOICE = 1, PHOTO = 2, MIC = 3;
    private static final int SHEET = 0xFF121317, VEIL = 0x8C0A0B0E;
    private static final Map<String, String> TYPES = new HashMap<>();
    static {
        String[] t = {"html", "text/html", "css", "text/css", "js", "text/javascript", "json", "application/json", "png", "image/png", "svg", "image/svg+xml", "woff2", "font/woff2", "wasm", "application/wasm"};
        for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]);
    }

    private WebView web;
    private FrameLayout box;
    private View strip, cover;
    private int top;
    private ValueCallback<Uri[]> photo;
    private PermissionRequest mic;
    private Uri camera;
    private volatile boolean ready;
    private volatile boolean dark, veil;
    private String waiting;

    @Override
    protected void onCreate(Bundle saved) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(saved);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        box = new FrameLayout(this);
        strip = new View(this);
        FrameLayout all = new FrameLayout(this);
        all.addView(box, new FrameLayout.LayoutParams(-1, -1));
        all.addView(strip, new FrameLayout.LayoutParams(-1, 0));
        /* the same picture as the opening screen of Android, until the first page is drawn under it. No white flash */
        FrameLayout c = new FrameLayout(this); c.setBackgroundColor(getColor(R.color.splash)); c.setClickable(true);
        ImageView f = new ImageView(this); f.setImageResource(R.drawable.face);
        int size = Math.round(288 * getResources().getDisplayMetrics().density);
        c.addView(f, new FrameLayout.LayoutParams(size, size, Gravity.CENTER));
        all.addView(c, new FrameLayout.LayoutParams(-1, -1)); cover = c;
        c.postDelayed(this::uncover, 5000);
        setContentView(all);
        ViewCompat.setOnApplyWindowInsetsListener(box, (v, in) -> {
            Insets i = in.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            if (top != i.top) { top = i.top; strip.setLayoutParams(new FrameLayout.LayoutParams(-1, top)); }
            js("document.documentElement&&document.documentElement.classList.toggle('kb'," + in.isVisible(WindowInsetsCompat.Type.ime()) + ")");
            return WindowInsetsCompat.CONSUMED;
        });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        open();
        arrived(getIntent());
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void open() {
        web = new WebView(this);
        box.addView(web, new FrameLayout.LayoutParams(-1, -1));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return HOST.equals(r.getUrl().getHost()) ? inside(r.getUrl()) : null; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (ours(r.getUrl())) return false;
                tab(r.getUrl()); return true;
            }
            @Override public void onPageFinished(WebView v, String url) {
                ready = true; deliver();
                v.postVisualStateCallback(0, new WebView.VisualStateCallback() { @Override public void onComplete(long id) { uncover(); } });
            }
            /* Android may stop the screen engine to save memory. Start it again instead of closing the app */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { box.removeView(v); v.destroy(); open(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return choose(cb, p); }
            @Override public void onPermissionRequest(PermissionRequest r) { runOnUiThread(() -> askMic(r)); }
        });
        web.addJavascriptInterface(new Bridge(), "KanjoosNative");
        ready = false;
        web.loadUrl(HOME);
    }

    private static boolean ours(Uri u) { return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && ("/".equals(u.getPath()) || "".equals(u.getPath()) || "/index.html".equals(u.getPath())); }

    /** A file of the app, or an empty "not found". Nothing for our address is ever loaded from the internet. */
    private WebResourceResponse inside(Uri u) {
        String p = u.getPath() == null || u.getPath().length() < 2 ? "index.html" : u.getPath().substring(1), name = p.replace("eng.traineddata.gz", "eng.traineddata.bin");
        String end = p.substring(p.lastIndexOf('.') + 1), type = TYPES.containsKey(end) ? TYPES.get(end) : "application/octet-stream";
        try {
            InputStream in = getAssets().open("web/" + name);
            Map<String, String> head = new HashMap<>(); head.put("Cache-Control", "no-store");
            return new WebResourceResponse(type, type.startsWith("text/") || type.endsWith("json") ? "utf-8" : null, 200, "OK", head, in);
        } catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0])); }
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); arrived(i); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { box.removeAllViews(); web.destroy(); super.onDestroy(); }

    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    private void back() { web.evaluateJavascript("window.goBack?goBack():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
    private void js(String code) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); }); }
    private void toast(String t) { runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show()); }

    private void uncover() {
        View c = cover; if (c == null) return; cover = null;
        c.animate().alpha(0).setDuration(140).withEndAction(() -> ((FrameLayout) c.getParent()).removeView(c)).start();
    }

    /** The strips behind the clock and the home bar follow the page. */
    private void paint() {
        int bg = dark ? 0xFF121317 : 0xFFFFFFFF, sheet = dark ? SHEET : bg;
        box.setBackgroundColor(veil ? sheet : bg); web.setBackgroundColor(bg); strip.setBackgroundColor(veil ? VEIL : 0);
        WindowInsetsControllerCompat w = WindowCompat.getInsetsController(getWindow(), box);
        w.setAppearanceLightStatusBars(!dark); w.setAppearanceLightNavigationBars(!dark);
    }

    /* ---------- login ---------- */
    /** Google sent the person back: by our web address after the #, or by kanjoos://login after the ?. The page checks the answer. */
    private void arrived(Intent i) {
        Uri u = i == null ? null : i.getData(); if (u == null) return;
        String a = "kanjoos".equals(u.getScheme()) ? u.getEncodedQuery() : u.getEncodedFragment();
        if (a != null && a.contains("state=")) { waiting = a; deliver(); }
        i.setData(null);
    }
    private void deliver() { if (ready && waiting != null) { String a = waiting; waiting = null; js("window.onLogin&&onLogin(" + JSONObject.quote(a) + ")"); } }

    private void tab(Uri u) {
        String s = u.getScheme();
        try {
            if ("https".equals(s)) new CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(this, u);
            else if ("mailto".equals(s) || "tel".equals(s)) startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) { toast("This phone has no browser for that link."); }
    }

    /* ---------- microphone ---------- */
    private void askMic(PermissionRequest r) {
        boolean ok = HOST.equals(r.getOrigin().getHost()) && r.getResources().length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0]);
        if (!ok) { r.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(r.getResources()); return; }
        if (mic != null) mic.deny();
        mic = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
    }

    @Override public void onRequestPermissionsResult(int code, String[] what, int[] got) {
        super.onRequestPermissionsResult(code, what, got);
        if (code != MIC || mic == null) return;
        PermissionRequest r = mic; mic = null;
        if (got.length > 0 && got[0] == PackageManager.PERMISSION_GRANTED) r.grant(r.getResources()); else r.deny();
    }

    /* ---------- files and photos ---------- */
    private File shared(String name) throws IOException {
        File dir = new File(getCacheDir(), "share");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("share folder");
        return new File(dir, new File(name).getName());
    }

    private void send(String name, String type, byte[] data, String words, String title) {
        try {
            File f = shared(name);
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(data); }
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
            Intent i = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (words != null) i.putExtra(Intent.EXTRA_TEXT, words);
            i.setClipData(ClipData.newRawUri("", u));
            runOnUiThread(() -> startActivity(Intent.createChooser(i, title)));
        } catch (IOException e) { toast("The file could not be made."); }
    }

    private boolean choose(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
        if (photo != null) photo.onReceiveValue(null);
        photo = cb; camera = null;
        boolean image = p.getAcceptTypes() != null && p.getAcceptTypes().length > 0 && p.getAcceptTypes()[0].startsWith("image");
        Intent pick = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
        Intent all = Intent.createChooser(pick, image ? "Receipt photo" : "Backup file");
        if (image) {
            try {
                camera = FileProvider.getUriForFile(this, getPackageName() + ".files", shared("receipt.jpg"));
                Intent shot = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, camera).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                shot.setClipData(ClipData.newRawUri("", camera));
                if (p.isCaptureEnabled() && shot.resolveActivity(getPackageManager()) != null) { startActivityForResult(shot, PHOTO); return true; }
                all.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{shot});
            } catch (IOException e) { camera = null; }
        }
        try { startActivityForResult(all, PHOTO); return true; } catch (ActivityNotFoundException e) { photo = null; toast("No app can open photos."); return false; }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == PHOTO && photo != null) {
            Uri u = result != RESULT_OK ? null : data != null && data.getData() != null ? data.getData() : camera;
            photo.onReceiveValue(u == null ? null : new Uri[]{u}); photo = null;
        } else if (code == VOICE && result == RESULT_OK && data != null) {
            ArrayList<String> said = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (said != null && !said.isEmpty()) js("onVoice(" + JSONObject.quote(said.get(0)) + ")");
        }
    }

    /** What the screens may ask the phone to do. Only the files of the app are ever shown, so nobody else can call this. */
    private final class Bridge {
        @JavascriptInterface public void openTab(String url) { runOnUiThread(() -> tab(Uri.parse(url))); }
        @JavascriptInterface public void googleLogin(String client, String nonce) {
            runOnUiThread(() -> {
                GetCredentialRequest q = new GetCredentialRequest.Builder().addCredentialOption(new GetSignInWithGoogleOption.Builder(client).setNonce(nonce).build()).build();
                CredentialManager.create(MainActivity.this).getCredentialAsync(MainActivity.this, q, new CancellationSignal(), MainActivity.this::runOnUiThread, new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override public void onResult(GetCredentialResponse r) {
                        try { js("onGoogle(" + JSONObject.quote(GoogleIdTokenCredential.createFrom(r.getCredential().getData()).getIdToken()) + ")"); } catch (RuntimeException e) { js("onGoogle('')"); }
                    }
                    @Override public void onError(GetCredentialException e) { js("onGoogle('')"); }
                });
            });
        }
        @JavascriptInterface public void setReminder(boolean on, int h, int m) { Reminder.set(MainActivity.this, on, h, m); }
        @JavascriptInterface public void askNotifications() { if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9)); }
        @JavascriptInterface public void clearAll() { Reminder.prefs(MainActivity.this).edit().clear().commit(); Reminder.plan(MainActivity.this); }
        @JavascriptInterface public void copy(String t) { runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Kanjoos", t))); }
        @JavascriptInterface public void setDark(boolean on) { dark = on; runOnUiThread(MainActivity.this::paint); }
        @JavascriptInterface public void setVeil(boolean on) { if (veil != on) { veil = on; runOnUiThread(MainActivity.this::paint); } }
        @JavascriptInterface public void startVoice(String lang) {
            runOnUiThread(() -> {
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_PROMPT, "What did you spend?");
                try { startActivityForResult(i, VOICE); } catch (ActivityNotFoundException e) { toast("Use the mic on your keyboard. This phone has no voice app."); }
            });
        }
        @JavascriptInterface public void shareFile(String name, String type, String text) { send(name, type, text.getBytes(StandardCharsets.UTF_8), null, "Save or send"); }
        @JavascriptInterface public void shareImage(String data, String words) { send("kanjoos.png", "image/png", Base64.decode(data.substring(data.indexOf(',') + 1), Base64.DEFAULT), words, "Share"); }
    }
}
