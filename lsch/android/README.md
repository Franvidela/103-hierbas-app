# Señario 2.0 para Android (APK)

Envoltorio nativo mínimo de la app web: un `WebView` que sirve los archivos de
`lsch/` desde los assets internos del APK. Funciona sin conexión y sin permisos
(la app no declara `INTERNET`).

- **Paquete**: `cl.senario.lsch` (se actualiza encima de la versión 1.0)
- **Versión**: 2.0 (versionCode 2)
- **Android mínimo**: 5.0 (API 21) · objetivo: 34
- **Tamaño**: ~25 MB (incluye las 3.166 fotos y el alfabeto)
- **Contenido**: 30 lecciones, 6 etapas, 2.216 señas y 6 lecturas de cultura sorda

## Compilar

Requisitos: JDK (17+) y Android SDK con `build-tools` y `platforms;android-34`.
No usa Gradle: el script llama a `aapt2`, `javac`, `d8`, `zipalign` y `apksigner`.

```powershell
cd android
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

Genera `Senario.apk` en esta carpeta. El script:

1. copia la app a una carpeta temporal, sin `android/`, `scripts/`, `_v1/`, README,
   `senas.json` ni el validador `check_curso.js`;
2. compila recursos y manifiesto con `aapt2`;
3. compila `MainActivity.java` y lo convierte a `classes.dex` con `d8`;
4. añade los assets web y el dex al APK y lo alinea con `zipalign`;
5. firma con `senario.keystore` y verifica la firma.

> Nota: los assets se añaden con .NET en vez de `aapt2 link -A` porque en Windows
> aapt2 escribe los nombres con `\` (`assets/www\index.html`) y Android no los
> encuentra; con `/` funciona.

Si `javac` imprime una nota de obsolescencia, el APK puede generarse igualmente.
Comprueba el resultado con:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\build-tools\34.0.0\apksigner.bat" verify Senario.apk
& "$env:LOCALAPPDATA\Android\Sdk\build-tools\34.0.0\aapt2.exe" dump badging Senario.apk
```

Debe aparecer `versionCode='2' versionName='2.0'` y `package: name='cl.senario.lsch'`.

## Firmar y actualizar

`senario.keystore` (alias `senario`, contraseña `senario2026`) es la clave con la
que está firmado el APK. **Consérvala**: para publicar una actualización que se
instale encima de la anterior hay que firmar con la misma clave.

Si cambias el contenido web (`index.html`, `styles.css`, `js/`, `data/curso.js`,
`data/senas.js` o las imágenes), basta con volver a ejecutar `build.ps1` y subir
`versionCode`/`versionName` en `AndroidManifest.xml` antes de cada entrega.

La app guarda el progreso bajo la clave `senario.pasoapaso.v1` y migra
automáticamente los datos de la versión 1 (`senario.v1`), por lo que actualizar el
APK no borra lecciones, estrellas ni favoritos.

## Instalar en el teléfono

1. Copia `Senario-2.0.apk` al teléfono.
2. Al abrirlo, Android pedirá permitir «instalar apps desconocidas» para la app
   con la que lo abras (Archivos, Chrome, etc.). Actívalo solo para esa app.
3. Instalar. No requiere conexión.

Al ser una firma propia (no de Play Store), Play Protect puede mostrar un aviso
la primera vez; es normal en apps instaladas fuera de la tienda.

## Detalles de la implementación

- `MainActivity` intercepta `https://senario.local/…` y devuelve el archivo
  correspondiente de `assets/www/`. Usar un origen `https` (en vez de `file://`)
  hace que `localStorage` —donde se guarda el progreso— funcione igual que en el
  navegador.
- El botón Atrás navega por el historial de la app y, al llegar al inicio, sale.
- La rotación no recarga la página (`configChanges`), así no se pierde la sesión.
- Barra de estado y de navegación en el color papel de la app.
- Las rutas internas son `assets/www/index.html`, `assets/www/js/…`, `assets/www/data/…`
  e `assets/www/img/…`; no hay peticiones a internet.
