set -x
adb root; sleep 3; adb install old.apk; adb install -r new.apk | tee out/r.txt
sleep 100
adb shell am start -W -n com.kanjoosai.app/.MainActivity | tee -a out/r.txt; sleep 8; adb exec-out screencap -p > out/1.png
adb shell pm verify-app-links --re-verify com.kanjoosai.app; sleep 25; adb shell pm get-app-links com.kanjoosai.app | tee -a out/r.txt
adb shell am force-stop com.kanjoosai.app
adb shell "am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d 'https://kanjoosai.pages.dev/#id_token=a.b.c&state=app.bad'" | tee -a out/r.txt; sleep 3; adb exec-out screencap -p > out/2.png
adb logcat -d | grep "FATAL" >> out/r.txt
