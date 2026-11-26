#!/usr/bin/env bash
# Copies the web game into the Android assets and builds the APK.
# Needs ANDROID_HOME (Android SDK with platform 34 + build-tools 34) and Gradle 8.9+.
set -euo pipefail
cd "$(dirname "$0")"
WWW=app/src/main/assets/www
mkdir -p "$WWW/js"
cp ../js/*.js "$WWW/js/"
python3 - "$WWW" <<'PY'
import sys,re
www=sys.argv[1]
src=open('../index.html',encoding='utf8').read()
fonts='''<style>@font-face{font-family:'Lalezar';src:url(fonts/Lalezar.ttf) format('truetype');font-display:block}
@font-face{font-family:'Cairo';src:url(fonts/Cairo.ttf) format('truetype');font-weight:200 1000;font-display:block}</style>'''
src=re.sub(r'<link rel="preconnect"[^>]*>\n?','',src)
src=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>',fonts,src)
page='<!doctype html>\n<html lang="ar"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">\n<style>[hidden]{display:none!important}</style>\n'+src.replace('<div id="app">','</head><body>\n<div id="app">',1)+'\n</body></html>\n'
open(www+'/index.html','w',encoding='utf8').write(page)
PY
gradle -q --no-daemon assembleRelease
cp app/build/outputs/apk/release/app-release.apk ./RasBRas.apk
ls -la RasBRas.apk
