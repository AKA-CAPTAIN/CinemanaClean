#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod util;

use tauri::WebviewUrl;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let url = "https://cinemana.shabakaty.com/"
                .parse::<tauri::Url>()
                .expect("invalid Cinemana URL");

            // Hide ad containers and third-party trackers inside the page.
            let cleanup_script = r#"
(() => {
  const style = document.createElement('style');
  style.textContent = [
    '[class*="ad-"]', '[id*="ad-"]', '[class*="ads"]', '[id*="google_ads"]',
    'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]',
    'iframe[src*="yandex"]', '[class*="banner"]'
  ].join(',') + '{display:none!important}';
  (document.head || document.documentElement).appendChild(style);

  const block = (pattern) => {
    const original = window.fetch;
    if (original) {
      window.fetch = function (...args) {
        const target = String(args[0] && args[0].url ? args[0].url : args[0]);
        if (pattern.some((p) => target.includes(p))) {
          return Promise.resolve(new Response('', { status: 204 }));
        }
        return original.apply(this, args);
      };
    }
  };
  block(['mc.yandex', 'google-analytics', 'doubleclick', 'googlesyndication']);
})();
"#;

            let _window = tauri::WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("CinemanaClean")
                .inner_size(1400.0, 900.0)
                .min_inner_size(900.0, 560.0)
                .resizable(true)
                .decorations(true)
                .visible(true)
                .additional_browser_args(
                    // Keep the webview as light as possible: no background
                    // networking, small caches, a capped JS heap, no telemetry.
                    "--autoplay-policy=no-user-gesture-required \
                     --disable-background-networking --disable-component-update \
                     --disable-domain-reliability --disable-breakpad \
                     --disable-crash-reporter --disable-sync --no-first-run \
                     --disable-default-apps --disable-extensions \
                     --disable-features=Translate,MediaRouter,OptimizationHints,msSmartScreenProtection \
                     --disk-cache-size=33554432 --media-cache-size=16777216 \
                     --js-flags=--max-old-space-size=256",
                )
                .initialization_script(cleanup_script)
                .on_navigation(|url| {
                    url.scheme() == "https"
                        && url.host_str().map(util::is_allowed_host).unwrap_or(false)
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running CinemanaClean");
}
