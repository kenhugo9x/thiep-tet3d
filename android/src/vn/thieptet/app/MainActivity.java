package vn.thieptet.app;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;
import java.util.*;

/** Vỏ Android: chạy web app từ assets (không cần mạng) và lưu video vào thư viện. */
public class MainActivity extends Activity {
  static final String HOST = "thieptet.local";
  static final String[] SITES = {"https://raw.githubusercontent.com/kenhugo9x/thiep-tet3d/main/", "https://kenhugo9x.github.io/thiep-tet3d/"}; // nơi lấy bản mới, thử lần lượt
  static final java.util.concurrent.atomic.AtomicBoolean CHECKING = new java.util.concurrent.atomic.AtomicBoolean();
  volatile File live; volatile int bundled; long lastCheck; WebView web; File tmp; OutputStream out; boolean bad;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    tmp = new File(getCacheDir(), "video.tmp");
    try { bundled = Updater.version(Updater.read(getAssets().open("www/update.txt"))); } catch (Exception e) { bundled = 0; }
    web = new WebView(this); web.setBackgroundColor(0xFF9C141B); setContentView(web);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setTextZoom(100);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      /* API 24+ */ public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return null;
        String p = u.getPath() == null ? "" : u.getPath(); if (p.equals("/") || p.isEmpty()) p = "/index.html";
        if (p.equals("/index.html")) live = Updater.current(root(), bundled); // chọn bản mới nhất mỗi lần nạp trang
        try { if (HOST.equals(u.getHost())) return new WebResourceResponse(mime(p), p.endsWith(".woff2") ? null : "utf-8", open(p)); } catch (IOException e) { /* không có tệp */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
      }
    });
    web.loadUrl("https://" + HOST + "/index.html");
  }
  File root() { return new File(getFilesDir(), "web"); }
  InputStream open(String p) throws IOException { File d = live; if (p.contains("..")) throw new IOException(p); return d == null ? getAssets().open("www" + p) : new FileInputStream(new File(d, p)); }
  /** Hỏi GitHub xem có bản mới không, tải ngầm rồi báo cho trang. Không có mạng thì bỏ qua. */
  void check() {
    if (System.currentTimeMillis() - lastCheck < 60000 || !CHECKING.compareAndSet(false, true)) return; lastCheck = System.currentTimeMillis();
    new Thread(new Runnable() { public void run() {
      try { if (Updater.update(SITES, root(), bundled)) runOnUiThread(new Runnable() { public void run() { if (!isDestroyed()) web.evaluateJavascript("window.onAppUpdate&&onAppUpdate()", null); } }); }
      catch (Exception e) { /* để lần sau */ } finally { CHECKING.set(false); }
    } }).start();
  }
  static String mime(String p) { if (p.endsWith(".json")) return "application/json"; if (p.endsWith(".png")) return "image/png"; return p.endsWith(".js") ? "text/javascript" : p.endsWith(".html") ? "text/html" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream"; }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); check(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

  class Bridge {
    @JavascriptInterface public synchronized void begin() { bad = false; try { if (out != null) out.close(); out = new BufferedOutputStream(new FileOutputStream(tmp)); } catch (IOException e) { bad = true; } }
    @JavascriptInterface public synchronized void chunk(String b64) { try { out.write(Base64.decode(b64, Base64.NO_WRAP)); } catch (Exception e) { bad = true; } }
    @JavascriptInterface public synchronized boolean finish(String name, String type) {
      Uri u = null; ContentResolver cr = getContentResolver();
      try {
        out.close(); out = null; if (bad) return false;
        String ext = type.contains("mp4") ? ".mp4" : ".webm"; ContentValues v = new ContentValues();
        v.put("_display_name", "thiep-tet-" + System.currentTimeMillis() + ext); v.put("mime_type", type); v.put("relative_path", "Movies/ThiepTet"); v.put("is_pending", 1);
        u = cr.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v); if (u == null) return false;
        OutputStream o = cr.openOutputStream(u); InputStream i = new FileInputStream(tmp);
        try { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); } finally { i.close(); o.close(); }
        v.clear(); v.put("is_pending", 0); cr.update(u, v, null, null); tmp.delete();
        final Intent s = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); s.setClipData(ClipData.newRawUri("", u));
        runOnUiThread(new Runnable() { public void run() { startActivity(Intent.createChooser(s, "Gửi thiệp Tết")); } });
        return true;
      } catch (Exception e) { if (u != null) cr.delete(u, null, null); return false; }
    }
  }
}
