package ar.cambio2027;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import org.json.*;
/** Actualización descargada: primera línea = firma en base64; el resto = JSON con los archivos. Solo se acepta si la firma es auténtica. */
final class Paquete {
  static final String CLAVE = "MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAvXYSL0VoPjtN0hVCmaW5Y9dlZjhP5NG4gvPrAxYqSNHm6y+uXy9JBGzgJE2eaEPpJK5zi0lxJB3w5k2dgUv7atHEeRXEyrREgz+Zbe6//2W5/d5uTxQQgnLzN3ExyEepP8PfD6z/fBhoq3Dyb4vq8vDCWO/ZBw0JiY1b4BDi7rrnJQIQonYl9KaXIJNNaI7CFGh8vcn86NyCa3v9mMSzogxkuAOuGj34twyaxijh8/3bfOTi6bPL8vBzrr+czfLFQL7gzpJOPSeVa9O8soYs/rKgdvhnYpMQhUFHFdLdeWIeayBXywfma5BThSG2kJebY/RlLLlYxGmW+ot6Oed6i/UKrisDTVYndEHFcgCYvGs0CBKECoSExiebHmQWFCa7WaH1T3lB+pKj3IAOtoijE5sFHHIfjvHgcf0xInX+EscC2jXnon3TPaUfJLi2JPAzEUvvqxtEAeuZmg3UKh6Fw5QsjRgbOofkg6/LU5+Itl8w0D9iuXYdGO9Co/6bymZtAgMBAAE=";
  final int version, minApk; final Map<String, byte[]> archivos = new HashMap<String, byte[]>();
  private Paquete(int v, int m) { version = v; minApk = m; }
  static Paquete abrir(byte[] b, String clave) throws Exception {
    int c = 0; while (c < b.length && b[c] != '\n') c++;
    if (c == 0 || c >= b.length - 1 || c > 2000) throw new SecurityException("formato");
    byte[] firma = Base64.getDecoder().decode(new String(b, 0, c, StandardCharsets.US_ASCII).trim());
    Signature s = Signature.getInstance("SHA256withRSA");
    s.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(clave))));
    s.update(b, c + 1, b.length - c - 1);
    if (!s.verify(firma)) throw new SecurityException("firma");
    JSONObject o = new JSONObject(new String(b, c + 1, b.length - c - 1, StandardCharsets.UTF_8));
    if (!"cambio2027-web".equals(o.getString("tipo"))) throw new SecurityException("tipo");
    Paquete p = new Paquete(o.getInt("version"), o.getInt("minApk"));
    JSONObject a = o.getJSONObject("archivos");
    for (Iterator<String> i = a.keys(); i.hasNext(); ) { String n = i.next(); p.archivos.put(n, Base64.getDecoder().decode(a.getString(n))); }
    if (!p.archivos.containsKey("index.html") || !p.archivos.containsKey("app.js")) throw new SecurityException("incompleto");
    return p;
  }
}
