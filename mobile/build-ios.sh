#!/usr/bin/env bash
# Compila el IPA (sin firmar) de una de las apps.
#
# Requisitos: macOS con Xcode 16 o superior, Node 22+ y las dependencias de
# mobile/ instaladas (npm install).
#
# Uso:
#   bash build-ios.sh hierbas
#   bash build-ios.sh braille
#   bash build-ios.sh lsch
#   bash build-ios.sh morse
#   bash build-ios.sh piano
#   bash build-ios.sh guitarra
#   bash build-ios.sh origami
#   bash build-ios.sh poemas
#   bash build-ios.sh primeras-manos
#   bash build-ios.sh carta-astral
#   bash build-ios.sh flauta
#
# El resultado queda en mobile/build/<app>/<app>-unsigned.ipa.
# Ese IPA no está firmado: para instalarlo en un iPhone hay que firmarlo con
# Sideloadly/AltStore (Apple ID gratis, caduca a los 7 días) o con una cuenta
# de Apple Developer. Ver IOS.md.

set -euo pipefail

APP_ID="${1:-}"
if [[ -z "$APP_ID" ]]; then
  echo "uso: bash build-ios.sh <hierbas|braille|lsch|primeras-manos|morse|piano|guitarra|origami|poemas|carta-astral|flauta>" >&2
  exit 1
fi

cd "$(dirname "$0")"
export PATH="$PWD/node_modules/.bin:$PATH"

if [[ ! -d node_modules ]]; then
  echo "Faltan dependencias. Ejecuta primero: npm install" >&2
  exit 1
fi

node prepare.mjs "$APP_ID"

BUILD_DIR="$PWD/build/$APP_ID"
cd "$BUILD_DIR"

APP_NAME=$(node -p "require('./.appmeta.json').name")
BUNDLE_ID=$(node -p "require('./.appmeta.json').bundleId")
VERSION=$(node -p "require('./.appmeta.json').version")
BUILD_NUMBER=$(node -p "require('./.appmeta.json').build")

if [[ ! -d ios ]]; then
  npx cap add ios
fi
npx cap sync ios

# Nombre visible, bundle id y versión dentro del proyecto Xcode.
/usr/libexec/PlistBuddy -c "Set :CFBundleDisplayName \"$APP_NAME\"" ios/App/App/Info.plist
if [[ "$APP_ID" == "guitarra" || "$APP_ID" == "flauta" ]]; then
  # El afinador usa el micrófono solo para medir la frecuencia, sin grabar.
  /usr/libexec/PlistBuddy -c "Add :NSMicrophoneUsageDescription string \"El micrófono se usa solo para afinar el instrumento; no se graba ni se envía audio.\"" ios/App/App/Info.plist
fi
sed -i '' "s/com\.getcapacitor\.App/$BUNDLE_ID/g" ios/App/App.xcodeproj/project.pbxproj
sed -E -i '' "s/MARKETING_VERSION = [0-9.]+;/MARKETING_VERSION = $VERSION;/g" ios/App/App.xcodeproj/project.pbxproj
sed -E -i '' "s/CURRENT_PROJECT_VERSION = [0-9]+;/CURRENT_PROJECT_VERSION = $BUILD_NUMBER;/g" ios/App/App.xcodeproj/project.pbxproj

# La plantilla usa un único icono universal de 1024 px.
cp www/icons/icon-1024.png ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png

# Pantalla de inicio con el icono de la app (sin el logo de Capacitor).
SPLASH_SRC="../../assets/$APP_ID/splash-2732x2732.png"
if [[ -f "$SPLASH_SRC" ]]; then
  for name in splash-2732x2732.png splash-2732x2732-1.png splash-2732x2732-2.png; do
    cp "$SPLASH_SRC" "ios/App/App/Assets.xcassets/Splash.imageset/$name"
  done
fi

echo "Compilando $APP_NAME ($BUNDLE_ID $VERSION/$BUILD_NUMBER)…"
xcodebuild \
  -project ios/App/App.xcodeproj \
  -scheme App \
  -configuration Release \
  -sdk iphoneos \
  -destination "generic/platform=iOS" \
  -derivedDataPath build \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  CODE_SIGN_ENTITLEMENTS="" \
  build

APP_PATH="build/Build/Products/Release-iphoneos/App.app"
if [[ ! -d "$APP_PATH" ]]; then
  echo "No se encontró $APP_PATH" >&2
  exit 1
fi

rm -rf Payload "$APP_ID-unsigned.ipa"
mkdir Payload
cp -R "$APP_PATH" Payload/
zip -qry "$APP_ID-unsigned.ipa" Payload
rm -rf Payload

echo "Listo: $BUILD_DIR/$APP_ID-unsigned.ipa"
