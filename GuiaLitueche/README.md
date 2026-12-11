# Árboles de Litueche · app de campo

Aplicación Android (APK) que reproduce la *Guía de campo: Árboles nativos del secano costero de Litueche* (edición de divulgación técnica, noviembre 2026), con las 15 fichas de especies, los cuatro ambientes del territorio, las siete fuentes técnicas y los códigos QR de la guía original.

## Contenido

- **15 fichas** con lámina, nombre común y científico, hábito, hábitat y clave de identificación.
- **QR originales** ampliables a pantalla completa y enlaces a la ficha botánica y a la foto de referencia.
- **Lectura del territorio**: espinal, bosque esclerófilo costero, quebradas y especies de interés especial.
- **Registro en terreno**: marca las especies observadas; el avance se guarda en el teléfono.
- **Funciona sin conexión**. Solo los enlaces externos y los QR requieren internet.

## Estructura

```
app/src/main/assets/www/   Contenido de la guía (HTML, CSS, JS, láminas y QR)
app/src/main/java/...      Contenedor WebView + puente de almacenamiento nativo
app/src/main/res/          Iconos e identidad visual
keystore/litueche.jks      Firma de la compilación release
```

## Compilar

Con Android SDK (platform 34) y JDK 17+:

```powershell
$env:JAVA_HOME="C:\Users\franv\.jdks\openjdk-18"
& "C:\Users\franv\.gradle\wrapper\dists\gradle-8.7-bin\bhs2wmbdwecv87pi65oeuq5iu\gradle-8.7\bin\gradle.bat" assembleRelease
```

El APK firmado queda en `app/build/outputs/apk/release/app-release.apk`.

## Firma

- Alias: `litueche`
- Contraseña del almacén y de la clave: `litueche2026`
- Certificado válido por 10.000 días (hasta 2053)

Para publicar en Google Play se recomienda generar un almacén de claves propio y no versionar las contraseñas.

## Nota sobre las imágenes

Las láminas provienen de la guía original y son ilustraciones digitales orientativas; no son fotografías ni láminas taxonómicas certificadas. Para identificación definitiva, contrastar con las fuentes enlazadas.
