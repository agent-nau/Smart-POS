# Smart POS

An offline-first point of sale for a sari-sari store or carinderia. The workspace includes a register, dashboard, inventory, customer credit, reports and settings.

## Start

```sh
npm install
npm run dev
```

Open the address printed by Vite. To create a production build, run `npm run build`. Use `npm run preview` to preview the build.

## Firebase email sign-in

Sign-in and sign-up use Firebase Authentication with Email/Password. Sales, inventory and customer credit still live in browser storage on this device; Firebase only tracks the signed-in user.

1. In [Firebase Console](https://console.firebase.google.com/), open your project and enable **Authentication → Sign-in method → Email/Password**.
2. Under **Project settings → Your apps**, register a Web app (or open the existing one) and copy the config values.
3. Copy `.env.example` to `.env` (already present in the workspace) and fill in the `VITE_FIREBASE_*` values:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

4. Restart the Vite dev server after editing `.env`.

`.env` is gitignored. Never commit real Firebase keys. Until the config is filled in, the sign-in screen shows a setup notice instead of submitting. Once signed in, Firebase keeps the session across reloads so the POS remains usable offline on that device.

## Using the register

- Search the catalog or select a category. Press `/` to focus search and `F9` to open payment.
- Add items, enter weights for kilogram items, apply Senior/PWD pricing, or hold an order for later.
- Record cash, GCash, Maya, credit or split cash and e-wallet payments. Print a receipt after payment.
- Manage products and stock in Inventory. Track customer balances and repayments in Customer credit.
- View the current trading day's totals in Dashboard and Reports. Past sales remain in local data.
- Choose light, dark or system appearance and English or Filipino in Settings. Edit receipt details and export or restore a backup there.

## Storage

Store data is saved locally on this device — in the browser for the website, or in the installed app's own local storage for the Windows installer and Android APK. The app reads the existing Tindahan v2 data and can import v1 data. Keep a backup before clearing app/browser data, uninstalling, or moving devices. Accounts are managed by Firebase; deleting a store in Settings clears local records, permanently deletes the Firebase account, and signs you out.

## Installer and APK

Windows is distributed as an NSIS `.exe` installer and Android as an `.apk`. You can build both in the cloud with GitHub Actions (no local Rust or Android SDK needed) using [.github/workflows/build-native.yml](.github/workflows/build-native.yml). See [docs/native-builds.md](docs/native-builds.md) for setup and local build commands (`npm run native:windows-installer` and `npm run native:android-apk`).

## Interface

The interface uses ReUI and shadcn components, Lucide icons, Tailwind CSS, DM Sans and IBM Plex Mono. Fonts are bundled with the app. ReUI attribution is in `REUI-LICENSE.txt`.
