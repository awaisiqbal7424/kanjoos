set -x
adb root; sleep 3; adb install new.apk
echo '_ --disable-fre --no-default-browser-check --no-first-run' > f; adb push f /data/local/tmp/chrome-command-line; adb shell chmod 644 /data/local/tmp/chrome-command-line; adb shell am set-debug-app --persistent com.android.chrome
sleep 100
shot() { adb exec-out screencap -p > out/$1.png; }
adb shell "am start -a android.intent.action.VIEW -d 'https://kanjoosai.pages.dev/#id_token=a.b.c&state=app.bad'"; for i in 1 2 3 4 5 6 7 8; do shot c$i; sleep .5; done
adb shell input tap 540 1741; sleep 20; shot g1
adb logcat -d | grep "FATAL\|CONSOLE" > out/r.txt; true
