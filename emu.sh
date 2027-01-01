set -x
adb root; sleep 3
# no switch for the address bar check here: it must pass by itself
echo '_ --disable-fre --no-default-browser-check --no-first-run' > f; adb push f /data/local/tmp/chrome-command-line; adb shell chmod 644 /data/local/tmp/chrome-command-line; adb shell am set-debug-app --persistent com.android.chrome
adb install out/a.apk
sleep 20; adb shell am force-stop com.google.android.apps.nexuslauncher
shot() { adb exec-out screencap -p > out/$1.png; }
adb shell am start -W -n com.kanjoosai.app/.MainActivity; sleep 25; shot e1
tap() { adb shell uiautomator dump /sdcard/u.xml; adb pull /sdcard/u.xml u.xml; python3 - "$@" <<'P' > tap.sh
import re,sys
s=open('u.xml').read()
for t in sys.argv[1:]:
    m=re.search(r'(?:text|content-desc)="%s"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"'%re.escape(t),s)
    if m: a=list(map(int,m.groups())); print('adb shell input tap',(a[0]+a[2])//2,(a[1]+a[3])//2); break
P
cat tap.sh; bash tap.sh; sleep 4; }
tap "Wait" "Close app"; shot e1; tap "Use without login"; shot e2; cp u.xml out/u2.xml
adb shell uiautomator dump /sdcard/u.xml; adb pull /sdcard/u.xml out/u3.xml
adb shell svc wifi disable; adb shell svc data disable; sleep 3; adb shell am force-stop com.kanjoosai.app; adb shell am force-stop com.android.chrome; adb shell am start -W -n com.kanjoosai.app/.MainActivity; sleep 12; shot e3
adb logcat -d | grep -i "FATAL\|OriginVerif\|asset link" | head -20 > out/log.txt; cat out/log.txt
