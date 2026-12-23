<div align="center">
  <img src="./public/smart-pos-icon.svg" alt="Smart POS logo" width="88" height="88" />

  # Smart POS

  **A local-first point of sale for everyday stores.**

  Built for sari-sari stores, carinderias, and small retail counters.

  [Downloads](https://github.com/agent-nau/Smart-POS/releases) · [Features](#features) · [License](#license)

  [![License: GPL v3+](https://img.shields.io/badge/License-GPLv3%2B-657453?style=flat-square)](LICENSE)
  ![Version](https://img.shields.io/badge/version-2.0.0-657453?style=flat-square)
</div>

---

## Overview

Smart POS brings checkout, inventory, customer credit, and sales reporting into one workspace. The interface is designed for quick counter service, with a responsive layout and an olive-themed light and dark appearance.

Sales and store records are kept locally on the device. Once the workspace is available, core POS operations can be used offline. Online account features require an internet connection.

## Features

| Area | What you can do |
| --- | --- |
| Register | Search products, hold orders, sell weighted items, apply Senior/PWD pricing, and print receipts. |
| Payments | Record cash, GCash, Maya, credit, and split cash and e-wallet payments. |
| Inventory | Manage products and stock counts, and spot low-stock items. |
| Customer credit | Track balances and record repayments. |
| Reports | Review daily sales and payment breakdowns. |
| Workspace | Switch between English and Filipino, choose a theme, and export or restore backups. |

## Platforms

| Platform | Format | Technology |
| --- | --- | --- |
| Web | Browser app and product website | React + Vite |
| Windows | x64 EXE installer | Electron |
| Android | ARM64 APK | Capacitor |

Browse [GitHub Releases](https://github.com/agent-nau/Smart-POS/releases) for published builds.

## Project structure

```text
src/             React workspace, website, and local data logic
public/          Website assets and downloadable files
desktop/         Electron desktop shell and packaging
mobile/          Capacitor Android configuration
docs/            Website and native build notes
```

## Technology

React, TypeScript, Vite, Tailwind CSS, Lucide, Electron, and Capacitor. The interface uses DM Sans and IBM Plex Mono.

See [DESIGN.md](DESIGN.md) for the visual system and [native build notes](docs/native-builds.md) for packaging details.

## License

Smart POS is licensed under the [GNU General Public License v3.0 or later](LICENSE) (`GPL-3.0-or-later`). See [NOTICE](NOTICE) for the project copyright and license notice.

### Third-party licenses

| Project | License | Notice |
| --- | --- | --- |
| [Lucide](https://lucide.dev/) | ISC, with MIT-licensed Feather portions | [Lucide notice](LUCIDE-LICENSE) |
| [ReUI](https://reui.io/) | MIT for the included open-source components | [ReUI notice](REUI-LICENSE) |
