package com.kanjoos.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognizerIntent;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.json.JSONObject;

/** Shows the Kanjoos screens and gives them the few phone features they need. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/assets/web/index.html";
    private static final int VOICE = 1, PHOTO = 2;
    private static WeakReference<MainActivity> current = new WeakReference<>(null);
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    private WebView web;
    private FrameLayout box;
    private ValueCallback<Uri[]> photo;
    private Uri camera;

    /** Called when a new alert was kept, so an open screen shows it at once. */
    static void poke() { MAIN.post(() -> { MainActivity a = current.get(); if (a != null) a.js("window.onAlerts&&onAlerts()"); }); }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        box = new FrameLayout(this);
        web = new WebView(this);
        box.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(box);
        ViewCompat.setOnApplyWindowInsetsListener(box, (v, in) -> {
            Insets i = in.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            boolean kb = in.isVisible(WindowInsetsCompat.Type.ime());
            js("document.documentElement.classList.toggle('kb'," + kb + ")");
            return WindowInsetsCompat.CONSUMED;
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder().addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return loader.shouldInterceptRequest(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return choose(cb, p); }
        });
        web.addJavascriptInterface(new Bridge(), "KanjoosNative");
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        web.loadUrl(HOME);
    }

    @Override protected void onResume() { super.onResume(); current = new WeakReference<>(this); web.onResume(); js("window.onAlerts&&onAlerts()"); }
    @Override protected void onPause() { current.clear(); web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { box.removeAllViews(); web.destroy(); super.onDestroy(); }

    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    private void back() { web.evaluateJavascript("window.goBack?goBack():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
    private void js(String code) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); }); }
    private void toast(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    private File shared(String name) throws IOException {
        File dir = new File(getCacheDir(), "share");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("share folder");
        return new File(dir, new File(name).getName());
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

    private void receiptText(String text, boolean failed) { js("window.onReceiptText&&onReceiptText(" + (text == null ? "''" : JSONObject.quote(text)) + "," + failed + ")"); }

    /** ML Kit returns blocks. Receipts need whole rows, so words on the same height are joined. */
    static String rows(Text t) {
        List<Text.Line> lines = new ArrayList<>();
        for (Text.TextBlock b : t.getTextBlocks()) for (Text.Line l : b.getLines()) if (l.getBoundingBox() != null) lines.add(l);
        Collections.sort(lines, (a, b) -> Integer.compare(a.getBoundingBox().centerY(), b.getBoundingBox().centerY()));
        StringBuilder out = new StringBuilder(); List<Text.Line> row = new ArrayList<>();
        for (Text.Line l : lines) {
            if (!row.isEmpty() && Math.abs(l.getBoundingBox().centerY() - row.get(0).getBoundingBox().centerY()) > Math.max(8, row.get(0).getBoundingBox().height() * 0.6)) { flush(row, out); }
            row.add(l);
        }
        flush(row, out);
        return out.toString();
    }

    private static void flush(List<Text.Line> row, StringBuilder out) {
        Collections.sort(row, (a, b) -> Integer.compare(a.getBoundingBox().left, b.getBoundingBox().left));
        for (Text.Line l : row) out.append(l.getText()).append("  ");
        out.append('\n'); row.clear();
    }

    /** What the screens may ask the phone to do. Only our own bundled pages are ever loaded. */
    private final class Bridge {
        @JavascriptInterface public boolean alertsAllowed() {
            String on = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
            if (on == null) return false;
            ComponentName me = new ComponentName(MainActivity.this, AlertListener.class);
            for (String s : on.split(":")) if (me.equals(ComponentName.unflattenFromString(s))) return true;
            return false;
        }
        @JavascriptInterface public void openAlertSettings() { runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)); } catch (ActivityNotFoundException e) { toast("Open Settings and search for notification access."); } }); }
        @JavascriptInterface public String alertApps() { return Store.apps(MainActivity.this, true); }
        @JavascriptInterface public String newApps() { return Store.apps(MainActivity.this, false); }
        @JavascriptInterface public String takeAlerts() { return Store.takeAlerts(MainActivity.this); }
        @JavascriptInterface public void setAlertApp(String pkg, boolean on) { Store.choose(MainActivity.this, pkg, on); }
        @JavascriptInterface public void setReminder(boolean on, int h, int m) { Reminder.set(MainActivity.this, on, h, m); }
        @JavascriptInterface public void askNotifications() { if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9)); }
        @JavascriptInterface public void clearAll() { Store.prefs(MainActivity.this).edit().clear().commit(); Reminder.plan(MainActivity.this); }
        @JavascriptInterface public void setDark(boolean dark) {
            runOnUiThread(() -> {
                int bg = dark ? 0xFF121317 : 0xFFFFFFFF; box.setBackgroundColor(bg); web.setBackgroundColor(bg);
                androidx.core.view.WindowInsetsControllerCompat w = WindowCompat.getInsetsController(getWindow(), box);
                w.setAppearanceLightStatusBars(!dark); w.setAppearanceLightNavigationBars(!dark);
            });
        }
        @JavascriptInterface public void startVoice(String lang) {
            runOnUiThread(() -> {
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_PROMPT, "What did you spend?");
                try { startActivityForResult(i, VOICE); } catch (ActivityNotFoundException e) { toast("Use the mic on your keyboard. This phone has no voice app."); }
            });
        }
        @JavascriptInterface public void readReceipt(String dataUrl) {
            byte[] b = Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT);
            Bitmap bmp = BitmapFactory.decodeByteArray(b, 0, b.length);
            if (bmp == null) { receiptText(null, true); return; }
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(InputImage.fromBitmap(bmp, 0)).addOnSuccessListener(t -> receiptText(rows(t), false)).addOnFailureListener(e -> receiptText(null, true));
        }
        @JavascriptInterface public void shareFile(String name, String type, String text) {
            try {
                File f = shared(name);
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(text.getBytes(StandardCharsets.UTF_8)); }
                Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", u));
                runOnUiThread(() -> startActivity(Intent.createChooser(i, "Save or send")));
            } catch (IOException e) { runOnUiThread(() -> toast("The file could not be made.")); }
        }
    }
}
