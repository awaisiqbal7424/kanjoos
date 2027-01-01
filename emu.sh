set -x
adb root; sleep 3
adb install out/t.apk
sleep 100; adb shell am force-stop com.google.android.apps.nexuslauncher
# the very first opening has no internet at all
adb shell svc wifi disable; adb shell svc data disable; sleep 4
adb shell am start -W -n com.kanjoosai.app/.MainActivity | tee out/start.txt
python3 drive.py 2>&1 | tee out/drive.txt
adb logcat -d | grep -i "FATAL\|AndroidRuntime\|kanjoosai\|chromium" | tail -80 > out/log.txt
