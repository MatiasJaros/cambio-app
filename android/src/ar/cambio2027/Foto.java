package ar.cambio2027;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
/** Un solo archivo privado donde la cámara deja la foto. No pasa por la galería. */
public class Foto extends ContentProvider {
  static final Uri URI_CAMARA = Uri.parse("content://ar.cambio2027.foto/camara.jpg");
  static File archivo(Context c) { return new File(c.getCacheDir(), "camara.jpg"); }
  private void validar(Uri u) { if (!URI_CAMARA.equals(u)) throw new SecurityException("uri"); }
  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { return "image/jpeg"; }
  @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException { validar(u); return ParcelFileDescriptor.open(archivo(getContext()), ParcelFileDescriptor.parseMode(modo)); }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    validar(u); if (p == null) p = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
    MatrixCursor c = new MatrixCursor(p, 1); Object[] f = new Object[p.length];
    for (int i = 0; i < p.length; i++) f[i] = OpenableColumns.DISPLAY_NAME.equals(p[i]) ? "camara.jpg" : OpenableColumns.SIZE.equals(p[i]) ? (Object) archivo(getContext()).length() : null;
    c.addRow(f); return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
  @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
