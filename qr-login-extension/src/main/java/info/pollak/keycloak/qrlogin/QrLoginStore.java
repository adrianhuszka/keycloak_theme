package info.pollak.keycloak.qrlogin;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

import org.keycloak.common.util.Time;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.SingleUseObjectProvider;

/**
 * A QR-kódos bejelentkezési kérések tárolója.
 *
 * A Keycloak beépített, lejáró kulcs-érték tárát használja (SingleUseObjectProvider, Infinispan),
 * így nem kell hozzá saját tábla, és több Keycloak példány esetén is működik.
 *
 * Egy kérés életútja: PENDING (a QR-kód kint van) → SCANNED (egy bejelentkezett telefon beolvasta)
 * → APPROVED (jóváhagyta) vagy DENIED (elutasította). Az APPROVED kérést a login oldal beküldi, és
 * az authenticator egyszer felhasználja (utána törli).
 */
final class QrLoginStore {

    static final String STATUS_PENDING = "pending";
    static final String STATUS_SCANNED = "scanned";
    static final String STATUS_APPROVED = "approved";
    static final String STATUS_DENIED = "denied";

    // A kérés mezői
    static final String REALM_ID = "realmId";
    static final String ROOT_SESSION_ID = "rootSessionId";
    static final String TAB_ID = "tabId";
    static final String CLIENT_ID = "clientId";
    static final String CLIENT_NAME = "clientName";
    static final String IP_ADDRESS = "ipAddress";
    static final String DEVICE = "device";
    static final String CREATED_AT = "createdAt";
    static final String EXPIRES_AT = "expiresAt";
    static final String STATUS = "status";
    static final String USER_ID = "userId"; // aki beolvasta / jóváhagyta
    static final String APPROVER_CLIENT_ID = "approverClientId"; // melyik appból hagyták jóvá

    /** Ennyi ideig érvényes egy QR-kód. Utána a login oldal újat kér. */
    static final int LIFESPAN_SECONDS = 5 * 60;

    private static final String KEY_PREFIX = "qr-login:";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final SingleUseObjectProvider store;

    QrLoginStore(KeycloakSession session) {
        this.store = session.singleUseObjects();
    }

    /** 256 bites, URL-ben is használható véletlen azonosító */
    static String newId() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /** Csak a saját formátumunknak megfelelő azonosítót fogadjuk el (ne lehessen más kulcsokat olvasni) */
    static boolean isValidId(String id) {
        return id != null && id.matches("[A-Za-z0-9_-]{43}");
    }

    String create(Map<String, String> fields) {
        String id = newId();
        Map<String, String> entry = new HashMap<>(fields);
        int now = Time.currentTime();
        entry.put(CREATED_AT, Integer.toString(now));
        entry.put(EXPIRES_AT, Integer.toString(now + LIFESPAN_SECONDS));
        entry.put(STATUS, STATUS_PENDING);
        store.put(KEY_PREFIX + id, LIFESPAN_SECONDS, entry);
        return id;
    }

    /** A kérés, vagy null, ha nincs ilyen / lejárt */
    Map<String, String> get(String id) {
        if (!isValidId(id)) return null;
        Map<String, String> entry = store.get(KEY_PREFIX + id);
        if (entry == null || secondsLeft(entry) <= 0) return null;
        return new HashMap<>(entry);
    }

    /**
     * Módosítás. Nem a store.replace()-t használjuk, mert az (Infinispanben) elveszíti a lejárati
     * időt: helyette újra betesszük a hátralévő idővel.
     */
    boolean update(String id, Map<String, String> entry) {
        int left = secondsLeft(entry);
        if (left <= 0) {
            remove(id);
            return false;
        }
        store.put(KEY_PREFIX + id, left, entry);
        return true;
    }

    void remove(String id) {
        if (isValidId(id)) store.remove(KEY_PREFIX + id);
    }

    static int secondsLeft(Map<String, String> entry) {
        try {
            return Integer.parseInt(entry.get(EXPIRES_AT)) - Time.currentTime();
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
