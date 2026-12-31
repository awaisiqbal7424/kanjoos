package com.kanjoos.app;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Small private store shared by the screen and the alert reader. Never leaves the phone. */
final class Store {
    private static final int MAX = 200;
    static final Object LOCK = new Object();

    private Store() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("kanjoos", Context.MODE_PRIVATE); }

    private static JSONObject obj(Context c, String key) {
        try { return new JSONObject(prefs(c).getString(key, "{}")); } catch (JSONException e) { return new JSONObject(); }
    }

    static JSONArray list(Context c, String key) {
        try { return new JSONArray(prefs(c).getString(key, "[]")); } catch (JSONException e) { return new JSONArray(); }
    }

    /** null: never asked. Otherwise the user's answer for this app. */
    static Boolean choice(Context c, String pkg) {
        synchronized (LOCK) { JSONObject a = obj(c, "apps").optJSONObject(pkg); return a == null || !a.has("on") ? null : a.optBoolean("on"); }
    }

    static void choose(Context c, String pkg, boolean on) {
        synchronized (LOCK) {
            try {
                JSONObject all = obj(c, "apps"); JSONObject a = all.optJSONObject(pkg);
                if (a == null) a = new JSONObject().put("label", pkg);
                all.put(pkg, a.put("on", on)); prefs(c).edit().putString("apps", all.toString()).commit();
            } catch (JSONException ignored) { }
        }
    }

    /** Remembers only that this app sends payment alerts, not what the alert said. */
    static void found(Context c, String pkg, String label) {
        synchronized (LOCK) {
            try {
                JSONObject all = obj(c, "apps"); if (all.has(pkg)) return;
                all.put(pkg, new JSONObject().put("label", label)); prefs(c).edit().putString("apps", all.toString()).commit();
            } catch (JSONException ignored) { }
        }
    }

    /** answered = apps with a choice; otherwise apps not asked about yet, which are then marked as asked. */
    static String apps(Context c, boolean answered) {
        synchronized (LOCK) {
            JSONArray out = new JSONArray(); JSONObject all = obj(c, "apps"); boolean changed = false;
            try {
                for (java.util.Iterator<String> it = all.keys(); it.hasNext(); ) {
                    String pkg = it.next(); JSONObject a = all.getJSONObject(pkg);
                    if (answered) out.put(new JSONObject().put("pkg", pkg).put("label", a.optString("label")).put("on", a.optBoolean("on")));
                    else if (!a.has("on") && !a.optBoolean("asked")) { a.put("asked", true); changed = true; out.put(new JSONObject().put("pkg", pkg).put("label", a.optString("label"))); }
                }
            } catch (JSONException ignored) { }
            if (changed) prefs(c).edit().putString("apps", all.toString()).commit();
            return out.toString();
        }
    }

    static void addAlert(Context c, String label, String text, long time) {
        synchronized (LOCK) {
            try {
                JSONArray seen = list(c, "seen"); String mark = Integer.toHexString((label + "|" + text).hashCode()) + ":" + time / 600000L;
                String before = Integer.toHexString((label + "|" + text).hashCode()) + ":" + (time / 600000L - 1);
                for (int i = 0; i < seen.length(); i++) if (mark.equals(seen.optString(i)) || before.equals(seen.optString(i))) return;
                seen.put(mark); while (seen.length() > 60) seen.remove(0);
                JSONArray q = list(c, "alerts"); q.put(new JSONObject().put("label", label).put("text", text).put("time", time)); while (q.length() > MAX) q.remove(0);
                prefs(c).edit().putString("alerts", q.toString()).putString("seen", seen.toString()).commit();
            } catch (JSONException ignored) { }
        }
    }

    static String takeAlerts(Context c) {
        synchronized (LOCK) { String s = prefs(c).getString("alerts", "[]"); prefs(c).edit().remove("alerts").commit(); return s; }
    }
}
