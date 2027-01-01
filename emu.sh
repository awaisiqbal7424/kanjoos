set -x
adb root; sleep 3
F='_ --disable-fre --no-default-browser-check --no-first-run --disable-digital-asset-link-verification-for-url="https://kanjoosai.pages.dev"'
adb shell "echo '$F' > /data/local/tmp/chrome-command-line"; adb shell chmod 644 /data/local/tmp/chrome-command-line; adb shell am set-debug-app --persistent com.android.chrome
adb install out/a.apk
adb shell dumpsys package com.android.chrome | grep versionName
shot() { adb exec-out screencap -p > out/$1.png; }
adb shell am start -W -n com.kanjoosai.app/.MainActivity; sleep 1; shot e1; sleep 15; shot e2
adb shell uiautomator dump /sdcard/u.xml; adb pull /sdcard/u.xml out/u1.xml
sleep 15; shot e3
adb shell dumpsys activity activities | grep -i "ResumedActivity" | head -4
adb shell input keyevent HOME; sleep 2; shot e4
adb logcat -d | grep -i "FATAL\|com.kanjoosai\|asset link" | head -40 > out/log.txt; cat out/log.txt
