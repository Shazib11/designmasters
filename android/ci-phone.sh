#!/bin/bash
# On the emulator: walk every screen, then open the real (shrunk) release app and make sure it stays open
set -x
mkdir -p shots
adb shell settings put global hide_error_dialogs 1
adb install -r out/app-debug.apk && adb install -r out/app-debug-androidTest.apk
timeout 1200 adb shell am instrument -w com.designmasters.app.test/androidx.test.runner.AndroidJUnitRunner | tee shots/test.txt
adb exec-out run-as com.designmasters.app true
adb pull /sdcard/Android/data/com.designmasters.app/files/shots/. shots/
adb exec-out screencap -p > shots/99-last.png
adb logcat -d -b crash | tee shots/crash.txt | head -40
adb logcat -d -t 200 | grep -i designmasters | cut -c1-200 | tail -40
adb shell dumpsys window | grep mCurrentFocus
adb uninstall com.designmasters.app
[ "$(adb shell getprop ro.build.version.sdk | tr -d '\r')" ] || exit 1
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
keytool -genkeypair -keystore t.jks -storepass testtest -keypass testtest -alias t -keyalg RSA -keysize 2048 -validity 100 -dname CN=t
"$BT/zipalign" -p -f 4 out/app-release.apk r.apk && "$BT/apksigner" sign --ks t.jks --ks-pass pass:testtest r.apk
adb install -r r.apk && adb logcat -c
[ "$(adb shell getprop ro.build.version.sdk | tr -d '\r')" -lt 30 ] && adb shell settings put global animator_duration_scale 1
adb shell am start -W -n com.designmasters.app/.MainActivity | tee shots/start.txt
sleep 12
adb shell settings put global animator_duration_scale 0
sleep 12
timeout 90 adb exec-out screencap -p > shots/90-release.png
adb logcat -d -b crash > shots/crash-release.txt
PID=$(adb shell pidof com.designmasters.app | tr -d '\r')
[ -n "$PID" ] && [ ! -s shots/crash-release.txt ] && grep -q "^OK (" shots/test.txt
