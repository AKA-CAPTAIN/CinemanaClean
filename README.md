# CinemanaClean

A lightweight desktop window for Cinemana (series, movies and anime) on Windows and Linux.

## Features

- Native window using the system webview (WebView2 on Windows, WebKitGTK on Linux)
- Restricted HTTPS navigation to shabakaty.com and its subdomains
- Local cleanup for ad containers and common analytics requests
- Memory-frugal webview flags and a size-optimized release build

## Build

Linux dependencies first (Arch shown):

```bash
sudo pacman -S --needed base-devel curl wget file openssl gtk3 webkit2gtk-4.1 librsvg
```

Then:

```bash
cargo tauri build
```

On Windows 10/11 install Rust (MSVC toolchain) and the C++ Build Tools, then run the same command in PowerShell. The NSIS installer in `target\release\bundle\nsis\` adds the Start menu shortcut.

On Linux, `scripts/build-and-install.sh` builds the app and adds it to your application menu in one step.

## Privacy and Trademark

CinemanaClean does not operate a separate tracking service. Cinemana may still collect data according to its policies and account settings.

Cinemana and Shabakaty are trademarks of their respective owners. CinemanaClean is independent and is not affiliated with or endorsed by them.

## License

Copyright (c) 2026 AKA-CAPTAIN

Licensed under the MIT License. See [LICENSE](LICENSE).
