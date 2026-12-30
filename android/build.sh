#!/bin/bash
# Đóng gói APK. Cần: aapt2, zipalign, apksigner, dalvik-exchange, libandroid-23-java (gói apt của Ubuntu).
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; rm -rf build; mkdir -p build/{cls,assets/www}
(cd .. && cp --parents update.txt $(tail -n +2 update.txt | cut -c66-) android/build/assets/www/)
[ -f thiep-tet.keystore ] || { P=$(openssl rand -hex 12); echo "$P" > keystore-password.txt; chmod 600 keystore-password.txt; keytool -genkeypair -keystore thiep-tet.keystore -alias tet -keyalg RSA -keysize 2048 -validity 10950 -storepass "$P" -keypass "$P" -dname "CN=Thiep Tet 3D"; }
aapt2 compile --dir res -o build/res.zip
aapt2 link -I $J --manifest AndroidManifest.xml -A build/assets -o build/base.apk build/res.zip
javac --release 8 -cp $J -d build/cls src/vn/thieptet/app/*.java
dalvik-exchange --dex --min-sdk-version=26 --output=build/classes.dex build/cls
(cd build && zip -q base.apk classes.dex); zipalign -f 4 build/base.apk build/al.apk
apksigner sign --ks thiep-tet.keystore --ks-pass file:keystore-password.txt --out ThiepTet3D.apk build/al.apk; rm -f ThiepTet3D.apk.idsig; cp ThiepTet3D.apk ../ThiepTet3D.apk
apksigner verify -v ThiepTet3D.apk | head -5; aapt dump badging ThiepTet3D.apk | grep -E "package|sdk|target|launchable"; ls -la ThiepTet3D.apk
