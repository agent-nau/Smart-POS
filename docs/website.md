# Smart POS website

## Preview

Run `npm run dev` from the project folder and open the address shown in the terminal. The homepage shows the product website. Select **Open web POS** to open the existing POS in the browser.

The Electron and Capacitor apps open the POS directly. See [native builds](native-builds.md) for installer and APK instructions.

## Publish

Run `npm run build`. Upload the contents of `dist` to a static website host at the domain root. This creates the public website and browser POS entry point. Hosting and a domain must be set up separately.

## Installer downloads

The download cards show **Coming soon** until release files are available. Set the Windows and Android URLs in `src/website-downloads.ts`, then rebuild and publish again.

Place finished release files in `public/downloads/` and use paths such as `/downloads/smart-pos-v2.0.0-windows-x64.exe` and `/downloads/smart-pos-v2.0.0-arm64-v8a.apk`. Alternatively, use direct download URLs from a release hosting service. See [native builds](native-builds.md) for output locations. The default Android workflow produces a test APK, so prepare a release build before offering it to customers.

The dashboard on the homepage is an illustrative preview with sample data.
