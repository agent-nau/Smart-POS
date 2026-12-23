// Files in public/downloads/ are served from /downloads/.
// Host the Windows installer via GitHub Releases (or LFS) to avoid GitHub's 100MB repo limit.
export const websiteDownloads: { windows: string | null; android: string | null } = {
  windows: 'https://github.com/agent-nau/Smart-POS/releases/latest/download/smart-pos-v2.0.0-windows-x64.exe',
  android: '/downloads/smart-pos-v2.0.0-arm64-v8a.apk',
}
