package ar.cambio2027;
import android.content.*;
import java.io.*;
import java.net.*;
/** Baja, comprueba y guarda la última versión de las pantallas. Ante cualquier duda, la app sigue con la que tiene. */
final class Actualizador {
  static final int APK = 4;
  static final String URL_PAQUETE = "https://raw.githubusercontent.com/MatiasJaros/cambio-app/main/publicado/app.paquete";
  private static final int MAX = 6 * 1024 * 1024;
  private static boolean bajando;
  private Actualizador() {}
  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("version", Context.MODE_PRIVATE); }
  static File archivo(Context c) { return new File(c.getFilesDir(), "app.paquete"); }
  static int incluida(Context c) { try { return Integer.parseInt(new String(leer(c.getAssets().open("web/version.txt"), 100), "US-ASCII").trim()); } catch (Exception e) { return 0; } }
  static byte[] leer(InputStream in, int max) throws IOException {
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("muy grande"); } return o.toByteArray(); } finally { in.close(); }
  }
  static boolean sirve(Context c, Paquete p) { return p.minApk <= APK && p.version > incluida(c) && p.version != prefs(c).getInt("mala", 0); }
  /** La descargada si es auténtica y sana; null = usar la que vino en la app. */
  static Paquete guardada(Context c) {
    if (!archivo(c).exists()) return null;
    try { Paquete p = Paquete.abrir(new android.util.AtomicFile(archivo(c)).readFully(), Paquete.CLAVE); if (sirve(c, p)) return p; } catch (Exception e) { /* dañada */ }
    return null;
  }
  static void marcarMala(Context c, int v) { prefs(c).edit().putInt("mala", v).putInt("intentos", 0).commit(); }
  /** Devuelve true si quedó una versión nueva lista para usar. Llamar fuera del hilo principal. */
  static boolean buscar(Context c, int enUso) {
    synchronized (Actualizador.class) { if (bajando) return false; bajando = true; }
    HttpURLConnection h = null; android.util.AtomicFile f = new android.util.AtomicFile(archivo(c)); FileOutputStream o = null;
    try {
      h = (HttpURLConnection) new URL(URL_PAQUETE).openConnection(); h.setConnectTimeout(10000); h.setReadTimeout(20000); h.setInstanceFollowRedirects(false); h.setUseCaches(false);
      if (h.getResponseCode() != 200) return false;
      byte[] b = leer(h.getInputStream(), MAX);
      Paquete p = Paquete.abrir(b, Paquete.CLAVE);
      if (!sirve(c, p) || p.version <= enUso) return false;
      o = f.startWrite(); o.write(b); f.finishWrite(o); o = null;
      return true;
    } catch (Exception e) { if (o != null) f.failWrite(o); return false; }
    finally { if (h != null) h.disconnect(); synchronized (Actualizador.class) { bajando = false; } }
  }
}
