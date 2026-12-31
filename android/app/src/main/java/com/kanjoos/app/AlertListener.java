package com.kanjoos.app;

import android.app.Notification;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import java.util.regex.Pattern;

/**
 * Reads payment alerts. An alert's text is kept only when the user has said yes to that app
 * and the text looks like a payment. OTPs and everything else are dropped at once.
 */
public class AlertListener extends NotificationListenerService {
    static final Pattern SECRET = Pattern.compile("\\b(otp|one[- ]?time|verification code|security code|pin code|password|passcode|cvv|do not share)\\b", Pattern.CASE_INSENSITIVE);
    static final Pattern MONEY = Pattern.compile("(?:pkr|\\brs\\.?|rupees)\\s*:?\\s*\\d|\\d\\s*(?:pkr|rs\\b|rupees)", Pattern.CASE_INSENSITIVE);
    static final Pattern MOVED = Pattern.compile("\\b(debited|spent|purchase|paid|payment (?:of|to|made)|sent|transferred|withdrawn|withdrawal|charged|deducted|credited|received|deposited|cash ?back|refund(?:ed)?)\\b", Pattern.CASE_INSENSITIVE);
    static final Pattern BANKISH = Pattern.compile("\\b(a/c|account|acct|card|iban|raast|trx|txn|tid|ref|balance|bal|wallet|successful|successfully|has been)\\b", Pattern.CASE_INSENSITIVE);

    static boolean isPayment(String t) { return !SECRET.matcher(t).find() && MONEY.matcher(t).find() && MOVED.matcher(t).find(); }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || sbn.getPackageName().equals(getPackageName())) return;
        Notification n = sbn.getNotification();
        if (n == null || (n.flags & (Notification.FLAG_GROUP_SUMMARY | Notification.FLAG_ONGOING_EVENT)) != 0) return;
        String pkg = sbn.getPackageName();
        Boolean choice = Store.choice(this, pkg);
        if (Boolean.FALSE.equals(choice)) return;
        Bundle x = n.extras;
        if (x == null) return;
        CharSequence title = x.getCharSequence(Notification.EXTRA_TITLE), big = x.getCharSequence(Notification.EXTRA_BIG_TEXT), small = x.getCharSequence(Notification.EXTRA_TEXT);
        CharSequence body = big != null && big.length() > 0 ? big : small;
        if (body == null) return;
        String text = body.toString();
        if (!isPayment(text) && title != null) text = title + ". " + body;
        if (text.length() > 600) text = text.substring(0, 600);
        if (!isPayment(text)) return;
        String label = pkg;
        try { PackageManager pm = getPackageManager(); label = pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString(); } catch (PackageManager.NameNotFoundException ignored) { }
        if (choice == null) { if (BANKISH.matcher(text).find()) Store.found(this, pkg, label); }
        else Store.addAlert(this, label, text, sbn.getPostTime());
        MainActivity.poke();
    }
}
