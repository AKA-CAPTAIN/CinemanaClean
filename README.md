# CinemanaClean

Cinemana (series, movies, anime) as a desktop window, on Windows and Linux.

Same recipe as my other Clean apps, ported to both platforms: Tauri 2, the webview the system already has (WebView2 on Windows, WebKitGTK on Linux), navigation limited to shabakaty.com and its subdomains, plus a small script that hides ad containers and blocks the usual analytics calls. The release profile is tuned for size, and the webview runs with a capped JS heap and small caches because this laptop has no GPU to spare.

## Build

Linux needs the Tauri dependencies first (Arch shown):

```bash
sudo pacman -S --needed base-devel curl wget file openssl gtk3 webkit2gtk-4.1 librsvg
```

Then:

```bash
cargo tauri build
```

On Windows 10/11 install Rust with the MSVC toolchain and the C++ Build Tools, then run the same command in PowerShell. The NSIS installer it produces creates the Start menu shortcut.

On Linux, `scripts/build-and-install.sh` builds the app and adds it to your application menu in one step.

## Trademark

Cinemana and Shabakaty belong to their respective owners. This is an unofficial wrapper around their public website, not affiliated with or endorsed by them.

## License

MIT, copyright (c) 2026 AKA-CAPTAIN. See [LICENSE](LICENSE).
