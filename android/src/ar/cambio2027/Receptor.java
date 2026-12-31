package ar.cambio2027;
import android.content.*;
import org.json.JSONObject;
public class Receptor extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent in) {
    if ("ar.cambio2027.AVISO".equals(in.getAction())) {
      int i = in.getIntExtra("i", -1);
      JSONObject a = Avisos.lista(c).optJSONObject(i);
      if (a != null) Avisos.mostrar(c, i, a.optString("ti"), a.optString("tx"), a.optString("ir", "hoy"));
    }
    Avisos.programar(c); // siguiente día, o todo de nuevo tras reiniciar o cambiar la hora
  }
}
