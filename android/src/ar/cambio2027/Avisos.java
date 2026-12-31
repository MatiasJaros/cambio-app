package ar.cambio2027;
import android.app.*;
import android.content.*;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;
/** Programa las alarmas con el sistema: suenan con la app cerrada y sin internet. */
final class Avisos {
  static final int MAX = 40;
  private Avisos() {}
  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("avisos", Context.MODE_PRIVATE); }
  static JSONArray lista(Context c) { try { return new JSONArray(prefs(c).getString("lista", "[]")); } catch (JSONException e) { return new JSONArray(); } }
  /** Próxima vez estrictamente posterior a "desde", o -1 si ya venció. */
  static long proxima(JSONObject a, long desde) {
    Calendar k = Calendar.getInstance(); k.setTimeInMillis(desde);
    k.set(Calendar.HOUR_OF_DAY, a.optInt("h")); k.set(Calendar.MINUTE, a.optInt("m")); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
    String ini = a.optString("desde", ""), fin = a.optString("hasta", ""), dias = a.optString("dias", "");
    SimpleDateFormat iso = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
    for (int i = 0; i < 400; i++, k.add(Calendar.DAY_OF_YEAR, 1)) {
      if (k.getTimeInMillis() <= desde) continue;
      String f = iso.format(k.getTime());
      if (ini.length() > 0 && f.compareTo(ini) < 0) continue;
      if (fin.length() > 0 && f.compareTo(fin) > 0) return -1;
      if (dias.length() > 0 && dias.indexOf('0' + k.get(Calendar.DAY_OF_WEEK) - 1) < 0) continue;
      return k.getTimeInMillis();
    }
    return -1;
  }
  static PendingIntent pi(Context c, int i) {
    return PendingIntent.getBroadcast(c, i, new Intent(c, Receptor.class).setAction("ar.cambio2027.AVISO").putExtra("i", i), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }
  static void programar(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    JSONArray l = lista(c);
    long ya = System.currentTimeMillis();
    for (int i = 0; i < MAX; i++) {
      PendingIntent p = pi(c, i);
      JSONObject a = l.optJSONObject(i);
      long t = a == null ? -1 : proxima(a, ya);
      if (t < 0) { am.cancel(p); continue; }
      if (android.os.Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
      else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
    }
  }
  static void mostrar(Context c, int id, String ti, String tx, String ir) {
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    NotificationChannel ch = new NotificationChannel("horarios", "Ayuno y entreno", NotificationManager.IMPORTANCE_HIGH);
    ch.enableVibration(true); nm.createNotificationChannel(ch);
    Intent in = new Intent(c, Principal.class).putExtra("ir", ir).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    PendingIntent p = PendingIntent.getActivity(c, 1000 + id, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    nm.notify(id, new Notification.Builder(c, "horarios").setSmallIcon(R.drawable.ic_n).setColor(0xFF7A5CC0).setContentTitle(ti).setContentText(tx)
      .setStyle(new Notification.BigTextStyle().bigText(tx)).setCategory(Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PUBLIC).setAutoCancel(true).setContentIntent(p).build());
  }
}
