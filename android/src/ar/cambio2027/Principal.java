package ar.cambio2027;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;
public class Principal extends Activity {
  static final String BASE = "https://cambio2027.invalid/";
  WebView w; ValueCallback<Uri[]> archivo;
  volatile Paquete web; boolean camara, lista, nueva, visible; long buscado; final Handler reloj = new Handler(Looper.getMainLooper());
  final Runnable control = new Runnable() { @Override public void run() { if (!lista && visible && web != null) { Actualizador.marcarMala(Principal.this, web.version); cargar(""); } } };
  int enUso() { return web != null ? web.version : Actualizador.incluida(this); }
  /** Abre la versión descargada. Si no llega a arrancar en 12 segundos, o falla dos veces, vuelve a la incluida. */
  void cargar(String ancla) {
    reloj.removeCallbacks(control); lista = false; nueva = false;
    web = Actualizador.guardada(this);
    if (web != null) {
      int n = Actualizador.prefs(this).getInt("intentos", 0);
      if (n >= 2) { Actualizador.marcarMala(this, web.version); web = null; } else Actualizador.prefs(this).edit().putInt("intentos", n + 1).commit();
    }
    if (web != null) reloj.postDelayed(control, 12000);
    w.clearCache(true); w.loadUrl(BASE + "index.html?v=" + enUso() + "-" + System.currentTimeMillis() + ancla);
  }
  void buscar() {
    if (System.currentTimeMillis() - buscado < 15 * 60000L) return;
    buscado = System.currentTimeMillis(); final int v = enUso(); final Context c = getApplicationContext();
    new Thread(new Runnable() { @Override public void run() { if (Actualizador.buscar(c, v)) runOnUiThread(new Runnable() { @Override public void run() { if (isDestroyed()) return; nueva = true; w.evaluateJavascript("window.hayMejora&&hayMejora()", null); } }); } }).start();
  }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this); w.setBackgroundColor(0xFF070609); setContentView(w);
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    w.addJavascriptInterface(new Puente(), "Nativo");
    w.setWebViewClient(new WebViewClient() {
      // Todo sale de los archivos de la app; nada se pide a internet.
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (u.startsWith("data:") || u.startsWith("blob:")) return null;
        if (u.startsWith(BASE)) {
          String p = r.getUrl().getPath().substring(1); if (p.isEmpty()) p = "index.html";
          try {
            String t = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
            WebResourceResponse x = new WebResourceResponse(t, t.startsWith("text") ? "utf-8" : null, web != null ? abrir(web.archivos.get(p)) : getAssets().open("web/" + p));
            x.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-store")); return x;
          } catch (IOException e) { /* sigue como 404 */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith(BASE); }
    });
    w.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (archivo != null) archivo.onReceiveValue(null);
        archivo = cb;
        String[] tipos = p.getAcceptTypes(); boolean foto = tipos.length > 0 && tipos[0].startsWith("image");
        if (foto && p.isCaptureEnabled()) {
          try {
            Foto.archivo(Principal.this).delete(); camara = true;
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, Foto.URI_CAMARA).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(ClipData.newRawUri("", Foto.URI_CAMARA)); startActivityForResult(i, 7); return true;
          } catch (ActivityNotFoundException e) { camara = false; /* sin app de cámara: sigue con la galería */ }
        }
        camara = false;
        try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(foto ? "image/*" : "*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE), 7); }
        catch (ActivityNotFoundException e) { archivo = null; return false; }
        return true;
      }
    });
    cargar(ancla(getIntent()));
  }
  static InputStream abrir(byte[] b) throws IOException { if (b == null) throw new FileNotFoundException(); return new ByteArrayInputStream(b); }
  static String ancla(Intent i) { String t = i == null ? null : i.getStringExtra("ir"); return t != null && t.matches("[a-z]+") ? "#" + t : ""; }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); String t = ancla(i); if (t.length() > 1) w.evaluateJavascript("irA('" + t.substring(1) + "')", null); }
  @Override protected void onActivityResult(int q, int r, Intent d) { if (q == 7 && archivo != null) { archivo.onReceiveValue(r != RESULT_OK ? null : camara ? (Foto.archivo(this).length() > 0 ? new Uri[]{Foto.URI_CAMARA} : null) : d != null ? elegidos(d) : null); archivo = null; } }
  static Uri[] elegidos(Intent d) {
    ClipData c = d.getClipData();
    if (c != null && c.getItemCount() > 0) { Uri[] u = new Uri[c.getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri(); return u; }
    return d.getData() != null ? new Uri[]{d.getData()} : null;
  }
  @Override public void onBackPressed() { w.evaluateJavascript("atras()", new ValueCallback<String>() { @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); } }); }
  @Override protected void onPause() { super.onPause(); visible = false; w.onPause(); }
  @Override protected void onResume() { super.onResume(); visible = true; w.onResume(); if (!lista && web != null) { reloj.removeCallbacks(control); reloj.postDelayed(control, 12000); } buscar(); }
  @Override protected void onDestroy() { reloj.removeCallbacks(control); w.destroy(); super.onDestroy(); }
  boolean permiso() { return Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED; }
  class Puente {
    @JavascriptInterface public void listo() { runOnUiThread(new Runnable() { @Override public void run() { lista = true; reloj.removeCallbacks(control); Actualizador.prefs(Principal.this).edit().putInt("intentos", 0).apply(); } }); }
    @JavascriptInterface public void actualizar() { runOnUiThread(new Runnable() { @Override public void run() { if (nueva) cargar(""); } }); }
    @JavascriptInterface public int version() { return enUso(); }
    @JavascriptInterface public String personal() { try { return new String(Actualizador.leer(getAssets().open("personal.json"), 10000), StandardCharsets.UTF_8); } catch (IOException e) { return ""; } }
    @JavascriptInterface public synchronized void guardar(String j) {
      android.util.AtomicFile f = new android.util.AtomicFile(new File(getFilesDir(), "datos.json")); FileOutputStream o = null;
      try { o = f.startWrite(); o.write(j.getBytes(StandardCharsets.UTF_8)); f.finishWrite(o); } catch (IOException e) { if (o != null) f.failWrite(o); }
    }
    @JavascriptInterface public synchronized String leer() { try { return new String(new android.util.AtomicFile(new File(getFilesDir(), "datos.json")).readFully(), StandardCharsets.UTF_8); } catch (IOException e) { return ""; } }
    @JavascriptInterface public void programar(String j) { Avisos.prefs(Principal.this).edit().putString("lista", j).commit(); Avisos.programar(Principal.this); }
    @JavascriptInterface public String estadoAvisos() { return "{\"permiso\":" + (permiso() && ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled()) + "}"; }
    @JavascriptInterface public void pedirPermiso() { runOnUiThread(new Runnable() { @Override public void run() {
      SharedPreferences p = Avisos.prefs(Principal.this);
      if (!permiso() && p.getInt("pedido", 0) < 2) { p.edit().putInt("pedido", p.getInt("pedido", 0) + 1).apply(); requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1); }
      else if ("{\"permiso\":false}".equals(estadoAvisos())) startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getPackageName()));
    } }); }
    @JavascriptInterface public void probar() { Avisos.mostrar(Principal.this, 99, "Aviso de prueba", "Así te voy a avisar del ayuno y del entreno.", "hoy"); }
    @JavascriptInterface public void vibrar(int ms) { ((Vibrator) getSystemService(VIBRATOR_SERVICE)).vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(ms, 1500)), VibrationEffect.DEFAULT_AMPLITUDE)); }
    @JavascriptInterface public void pantalla(final boolean si) { runOnUiThread(new Runnable() { @Override public void run() { if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } }); }
    @JavascriptInterface public boolean guardarImagen(String n, String b64) {
      ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, n); v.put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg"); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Cambio 2027");
      Uri u = null;
      try { byte[] b = Base64.getDecoder().decode(b64); u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); OutputStream o = getContentResolver().openOutputStream(u); try { o.write(b); } finally { o.close(); } return true; }
      catch (Exception e) { if (u != null) getContentResolver().delete(u, null, null); return false; }
    }
    @JavascriptInterface public boolean exportar(String n, String t) {
      ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, n); v.put(MediaStore.MediaColumns.MIME_TYPE, "application/json"); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
      Uri u = null;
      try { u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); OutputStream o = getContentResolver().openOutputStream(u); try { o.write(t.getBytes(StandardCharsets.UTF_8)); } finally { o.close(); } return true; }
      catch (Exception e) { if (u != null) getContentResolver().delete(u, null, null); return false; }
    }
  }
}
