# cinemanaclean

cinemana (series, movies, anime) in its own window. windows and linux.

## run (this)

windows:

```powershell
cargo tauri build
```

linux (arch shown):

```bash
sudo pacman -S --needed base-devel curl wget file openssl gtk3 webkit2gtk-4.1 librsvg
cargo tauri build
```

on windows this needs rust with the msvc toolchain and the c++ build tools. the installer ends up in `target\release\bundle\nsis\` and creates a start menu shortcut.
on linux the first line installs the system libraries the webview needs. the build then makes an appimage and a deb in `target/release/bundle/`.
`scripts/build-and-install.sh` does the linux build and adds the app to your menu in one step.

## what it does

- opens cinemana.shabakaty.com in a native window
- keeps navigation on shabakaty.com only
- hides ad containers and blocks common analytics with a small script
- runs the webview with small caches to stay light

## trademark

cinemana and shabakaty belong to their owners. this is an unofficial app, not connected to them.

## license

mit, copyright (c) 2026 aka-captain
