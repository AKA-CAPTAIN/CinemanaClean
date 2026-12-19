#!/usr/bin/env bash
# One command: build CinemanaClean and add it to the application menu
# (the "Start menu" on your desktop).
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v cargo >/dev/null 2>&1; then
    echo "error: cargo is missing. Install Rust first: https://rustup.rs"
    exit 1
fi

if ! cargo tauri --version >/dev/null 2>&1; then
    echo "error: the Tauri CLI is missing. Install it with:"
    echo "  cargo install tauri-cli --version '^2'"
    exit 1
fi

if ! pkg-config --exists webkit2gtk-4.1 2>/dev/null; then
    echo "error: the webkit2gtk-4.1 development files are missing."
    echo "  Arch/CachyOS: sudo pacman -S --needed base-devel curl wget file openssl gtk3 webkit2gtk-4.1 librsvg"
    echo "  Debian/Ubuntu: sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev librsvg2-dev"
    echo "  Fedora: sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file librsvg2-devel"
    exit 1
fi

echo "== building (release) =="
cargo tauri build

BIN="target/release/cinemanaclean"
if [ ! -x "$BIN" ]; then
    echo "error: $BIN was not produced"
    exit 1
fi

echo "== installing for the current user =="
mkdir -p "$HOME/.local/bin"
mkdir -p "$HOME/.local/share/applications"
mkdir -p "$HOME/.local/share/icons/hicolor/256x256/apps"
install -m 755 "$BIN" "$HOME/.local/bin/cinemanaclean"
install -m 644 icons/icon.png "$HOME/.local/share/icons/hicolor/256x256/apps/cinemanaclean.png"

cat > "$HOME/.local/share/applications/cinemanaclean.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=CinemanaClean
Comment=A lightweight Cinemana desktop client
Exec=$HOME/.local/bin/cinemanaclean
Icon=cinemanaclean
Terminal=false
Categories=AudioVideo;Video;Player;
DESKTOP

update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true
gtk-update-icon-cache "$HOME/.local/share/icons" 2>/dev/null || true

echo ""
echo "done. CinemanaClean is in your application menu now."
echo "binary: $HOME/.local/bin/cinemanaclean"
