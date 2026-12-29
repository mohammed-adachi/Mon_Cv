#!/usr/bin/env bash
set -euo pipefail
umask 077
tools="${ANDROID_HOME:?}/build-tools/35.0.0"
base=src-tauri/gen/android/app/build/outputs
case "${PACKAGE_MODE:?}" in
  test-apk) source_dir="$base/apk"; variant=debug; ext=apk ;;
  release-apk) source_dir="$base/apk"; variant=release; ext=apk ;;
  release-aab) source_dir="$base/bundle"; variant=release; ext=aab ;;
  *) exit 1 ;;
esac
mapfile -d '' -t packages < <(find "$source_dir" -type f -iname "*$variant*.$ext" -print0)
if (( ${#packages[@]} != 1 )); then
  echo "::error::Expected one $variant $ext in $source_dir, found ${#packages[@]}"
  exit 1
fi
input="${packages[0]}"
mkdir freecv-output
output="freecv-output/FreeCV-$PACKAGE_MODE.$ext"
if [[ "$variant" == release ]]; then
  : "${KEYSTORE_B64:?Missing FREECV_KEYSTORE_BASE64}" "${STORE_PASSWORD:?Missing FREECV_KEYSTORE_PASSWORD}"
  export KEY_PASSWORD="${KEY_PASSWORD:-$STORE_PASSWORD}"
  KEY_ALIAS="${KEY_ALIAS:-freecv}"
  temp=$(mktemp -d "${RUNNER_TEMP:?}/freecv.XXXXXXXX")
  trap 'rm -rf "$temp"' EXIT
  printf '%s' "$KEYSTORE_B64" | base64 --decode > "$temp/upload.keystore"
  unset KEYSTORE_B64
  if [[ "$ext" == apk ]]; then
    "$tools/zipalign" -P 16 -f 4 "$input" "$temp/aligned.apk"
    "$tools/apksigner" sign --ks "$temp/upload.keystore" --ks-key-alias "$KEY_ALIAS" \
      --ks-pass env:STORE_PASSWORD --key-pass env:KEY_PASSWORD --out "$output" "$temp/aligned.apk"
    rm -f "$output.idsig"
  else
    jarsigner -keystore "$temp/upload.keystore" -storepass:env STORE_PASSWORD \
      -keypass:env KEY_PASSWORD -signedjar "$output" "$input" "$KEY_ALIAS"
    jarsigner -verify "$output"
  fi
else
  output="$input"
fi
if [[ "$ext" == apk ]]; then
  "$tools/apksigner" verify "$output"
fi
unzip -tq "$output"
{
  printf '### %s\n\n' "$output"
  stat -c %s "$output" | awk '{printf "Size: %.2f MB\n\n", $1 / 1000000}'
  unzip -l "$output" | awk '/\.so$/ {printf "- %s: %.2f MB (uncompressed)\n", $4, $1 / 1000000}'
  echo
  sha256sum "$output"
} >> "${GITHUB_STEP_SUMMARY:?}"
