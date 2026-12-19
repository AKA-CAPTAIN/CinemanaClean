/// Hosts the app is allowed to navigate to.
/// Cinemana serves everything from shabakaty.com and its subdomains.
pub fn is_allowed_host(host: &str) -> bool {
    host == "shabakaty.com" || host.ends_with(".shabakaty.com")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn allows_cinemana_and_friends() {
        assert!(is_allowed_host("cinemana.shabakaty.com"));
        assert!(is_allowed_host("shabakaty.com"));
        assert!(is_allowed_host("cdn.shabakaty.com"));
        assert!(is_allowed_host("a.b.shabakaty.com"));
    }

    #[test]
    fn blocks_everything_else() {
        assert!(!is_allowed_host("evilshabakaty.com"));
        assert!(!is_allowed_host("shabakaty.com.evil.com"));
        assert!(!is_allowed_host("google.com"));
        assert!(!is_allowed_host(""));
    }
}
