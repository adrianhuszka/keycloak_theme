package info.pollak.keycloak.qrlogin;

/**
 * Rövid leírás a böngészőről a User-Agent alapján, pl. "Chrome · Windows".
 * A telefonon a jóváhagyáskor mutatjuk, hogy a felhasználó lássa, milyen eszközre lép be.
 * Csak tájékoztató (a User-Agent hamisítható). Ugyanaz, mint a MyPollak backend user-agent.js-e.
 */
final class DeviceDescription {

    private DeviceDescription() {
    }

    static String of(String userAgent) {
        String ua = userAgent == null ? "" : userAgent;

        String browser = "Ismeretlen böngésző";
        if (ua.contains("Edg/")) browser = "Edge";
        else if (ua.contains("OPR/") || ua.contains("Opera")) browser = "Opera";
        else if (ua.contains("Firefox/")) browser = "Firefox";
        else if (ua.contains("Chrome/")) browser = "Chrome";
        else if (ua.contains("Safari/")) browser = "Safari";

        String os = null;
        if (ua.contains("Windows")) os = "Windows";
        else if (ua.contains("iPhone") || ua.contains("iPad") || ua.contains("iPod")) os = "iOS";
        else if (ua.contains("Mac OS X") || ua.contains("Macintosh")) os = "macOS";
        else if (ua.contains("Android")) os = "Android";
        else if (ua.contains("CrOS")) os = "ChromeOS";
        else if (ua.contains("Linux")) os = "Linux";

        return os != null ? browser + " · " + os : browser;
    }
}
