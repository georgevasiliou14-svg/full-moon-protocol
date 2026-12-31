#!/bin/bash
# Builds FullMoonProtocol.apk with the plain Android SDK tools. Run from the repository root.
set -euo pipefail
SDK="${ANDROID_HOME:?set ANDROID_HOME}"
BT="$SDK/build-tools/$(ls "$SDK/build-tools" | sort -V | tail -1)"
JAR="$SDK/platforms/$(ls "$SDK/platforms" | grep -E '^android-[0-9]+$' | sort -V | tail -1)/android.jar"
OUT=build
rm -rf "$OUT" && mkdir -p "$OUT/assets" "$OUT/classes" "$OUT/dex"
cp index.html style.css engine.js audio.js models.js clip.js story.js street.js voices.js chapter3.js game.js cards.js "$OUT/assets/"
mkdir -p "$OUT/assets/voices" && find voices -name "*.mp3" -exec cp {} "$OUT/assets/voices/" \;
"$BT/aapt2" compile --dir android/res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$JAR" --manifest android/AndroidManifest.xml -A "$OUT/assets" "$OUT/res.zip"
javac --release 8 -classpath "$JAR" -d "$OUT/classes" android/java/com/fullmoon/protocol/MainActivity.java
"$BT/d8" --min-api 24 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
keytool -genkeypair -keystore "$OUT/key.jks" -storepass android -keypass android -alias key -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Full Moon Protocol"
"$BT/apksigner" sign --ks "$OUT/key.jks" --ks-pass pass:android --out "$OUT/FullMoonProtocol.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify "$OUT/FullMoonProtocol.apk"
