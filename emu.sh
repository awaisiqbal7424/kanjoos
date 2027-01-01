set -x
adb root; sleep 3; adb install out/t.apk; adb shell settings put global hide_error_dialogs 1
echo '_ --disable-fre --no-default-browser-check --no-first-run' > f; adb push f /data/local/tmp/chrome-command-line; adb shell chmod 644 /data/local/tmp/chrome-command-line; adb shell am set-debug-app --persistent com.android.chrome
sleep 110; adb shell am force-stop com.google.android.apps.nexuslauncher
shot() { adb exec-out screencap -p > out/$1.png; }
adb shell am start -W -n com.kanjoosai.app/.MainActivity; sleep 6; adb shell am force-stop com.kanjoosai.app; sleep 2
adb shell screenrecord --time-limit 9 /sdcard/v.mp4 & sleep 1
adb shell "am start -a android.intent.action.VIEW -d 'kanjoos://login?id_token=a.b.c&state=app.bad'"; sleep 10; adb pull /sdcard/v.mp4 out/v.mp4
adb shell input tap 540 1741; sleep 25; shot g1; adb shell dumpsys activity activities | grep -m1 topResumed > out/r.txt
adb logcat -d | grep "FATAL\|CONSOLE" >> out/r.txt; true
