package com.kanjoosai.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.Calendar;

/** One message a day at the time the user picked. */
public class Reminder extends BroadcastReceiver {
    private static final String SHOW = "com.kanjoosai.app.SHOW", CHANNEL = "daily";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("kanjoos", Context.MODE_PRIVATE); }

    private static PendingIntent intent(Context c) {
        return PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(SHOW), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void set(Context c, boolean on, int h, int m) {
        prefs(c).edit().putBoolean("remind", on).putInt("h", h).putInt("m", m).apply();
        plan(c);
    }

    static void plan(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        SharedPreferences p = prefs(c);
        am.cancel(intent(c));
        if (!p.getBoolean("remind", false)) return;
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, p.getInt("h", 21)); t.set(Calendar.MINUTE, p.getInt("m", 30)); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
        if (t.getTimeInMillis() <= System.currentTimeMillis()) t.add(Calendar.DATE, 1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), intent(c));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (SHOW.equals(i.getAction())) show(c);
        plan(c);
    }

    private static void show(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Daily reminder", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        nm.notify(1, new Notification.Builder(c, CHANNEL).setSmallIcon(R.drawable.ic_note).setColor(0xFF0B6B4F).setContentTitle("Aaj kitna kharch hua?").setContentText("Tell Kanjoos what you spent today.").setContentIntent(open).setAutoCancel(true).build());
    }
}
