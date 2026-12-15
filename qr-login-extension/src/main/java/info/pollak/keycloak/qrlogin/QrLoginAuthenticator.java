package info.pollak.keycloak.qrlogin;

import java.util.HashMap;
import java.util.Map;

import jakarta.ws.rs.core.MultivaluedHashMap;
import jakarta.ws.rs.core.MultivaluedMap;
import jakarta.ws.rs.core.UriBuilder;

import org.jboss.logging.Logger;
import org.keycloak.authentication.AuthenticationFlowContext;
import org.keycloak.authentication.authenticators.browser.UsernamePasswordForm;
import org.keycloak.models.ClientModel;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.RealmModel;
import org.keycloak.models.UserModel;
import org.keycloak.services.messages.Messages;
import org.keycloak.sessions.AuthenticationSessionModel;

/**
 * A gyári "Username Password Form" kiegészítve QR-kódos bejelentkezéssel.
 *
 * A jelszavas (és passkey-es) bejelentkezés változatlanul működik. Emellett a login oldal kap egy
 * "qrLogin" attribútumot (a témában: kcContext.qrLogin), amiből a téma kirajzolja a QR-kódot:
 *  1. A téma a statusUrl-t kérdezgeti, amíg a MyPollak app beolvassa és jóváhagyja a kódot
 *     (QrLoginResource: /realms/{realm}/qr-login/...).
 *  2. Jóváhagyás után a téma beküldi a login formot "qr_login" mezővel
 *     (lejárt / elutasított kódnál "qr_login=refresh"-sel kér újat).
 *  3. Itt ellenőrizzük, hogy a kérés ehhez a böngészős bejelentkezéshez tartozik és jóvá van hagyva,
 *     majd beállítjuk a felhasználót: a Keycloak innen ugyanúgy folytatja, mint jelszó után
 *     (további lépések, pl. OTP, SSO munkamenet, visszairányítás az apphoz).
 *
 * Ha a téma nem ismeri a qrLogin-t, egyszerűen nem jelenik meg QR-kód: minden más ugyanúgy működik.
 */
public class QrLoginAuthenticator extends UsernamePasswordForm {

    private static final Logger LOG = Logger.getLogger(QrLoginAuthenticator.class);

    /** A böngészős bejelentkezéshez tartozó QR-kérés azonosítója (auth note) */
    static final String AUTH_NOTE_ID = "qr-login.id";
    /** Ezzel a mezővel küldi be a téma a formot, ha a telefonon jóváhagyták */
    static final String FORM_PARAM = "qr_login";
    /** qr_login=refresh: új QR-kód kérése */
    static final String REFRESH = "refresh";
    /** A login oldal attribútuma (kcContext.qrLogin) */
    static final String FORM_ATTRIBUTE = "qrLogin";

    /** Gyári üzenet, minden nyelvre le van fordítva ("Belépési időtúllépés, kérem, lépjen be újra.") */
    static final String MSG_EXPIRED = Messages.EXPIRED_CODE;

    /** Ha ennél kevesebb idő van hátra a kódból, újat adunk (ne járjon le, mire beolvassák) */
    private static final int MIN_SECONDS_LEFT = 90;
    private static final int POLL_INTERVAL_SECONDS = 2;

    private final KeycloakSession session;

    public QrLoginAuthenticator(KeycloakSession session) {
        super(session);
        this.session = session;
    }

    @Override
    public void authenticate(AuthenticationFlowContext context) {
        prepareQrLogin(context);
        super.authenticate(context);
    }

    @Override
    public void action(AuthenticationFlowContext context) {
        MultivaluedMap<String, String> formData = context.getHttpRequest().getDecodedFormParameters();
        if (REFRESH.equals(formData.getFirst(FORM_PARAM))) {
            // A téma új kódot kér (lejárt vagy elutasították): hibaüzenet nélkül újra a login oldal
            prepareQrLogin(context);
            context.challenge(challenge(context, new MultivaluedHashMap<>()));
            return;
        }
        if (formData.containsKey(FORM_PARAM)) {
            qrLoginAction(context);
            return;
        }
        // Rossz jelszó után újra megjelenik a form: a QR-kód is maradjon rajta.
        // (A LoginFormsProvider kérésenként egy példány, a super.action() ugyanerre teszi a hibaüzenetet.)
        prepareQrLogin(context);
        super.action(context);
    }

    /** A jóváhagyott QR-kéréssel érkező beküldés */
    private void qrLoginAction(AuthenticationFlowContext context) {
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        RealmModel realm = context.getRealm();
        QrLoginStore store = new QrLoginStore(session);

        // Az azonosítót NEM a formból vesszük: csak az ehhez a böngészős munkamenethez kiadott kérés számít
        String id = authSession.getAuthNote(AUTH_NOTE_ID);
        Map<String, String> entry = id == null ? null : store.get(id);

        boolean approved = entry != null
                && QrLoginStore.STATUS_APPROVED.equals(entry.get(QrLoginStore.STATUS))
                && realm.getId().equals(entry.get(QrLoginStore.REALM_ID))
                && authSession.getParentSession().getId().equals(entry.get(QrLoginStore.ROOT_SESSION_ID))
                && authSession.getTabId().equals(entry.get(QrLoginStore.TAB_ID));

        if (!approved || context.getUser() != null) {
            // Lejárt, elutasították, vagy még nincs jóváhagyva: új kód, és újra a login oldal
            if (entry != null && !QrLoginStore.STATUS_PENDING.equals(entry.get(QrLoginStore.STATUS))
                    && !QrLoginStore.STATUS_SCANNED.equals(entry.get(QrLoginStore.STATUS))) {
                store.remove(id);
            }
            prepareQrLogin(context);
            context.challenge(challenge(context, MSG_EXPIRED, null));
            return;
        }

        // Egyszer használható
        store.remove(id);
        authSession.removeAuthNote(AUTH_NOTE_ID);

        UserModel user = session.users().getUserById(realm, entry.get(QrLoginStore.USER_ID));
        if (user == null) {
            prepareQrLogin(context);
            context.challenge(challenge(context, MSG_EXPIRED, null));
            return;
        }
        // Letiltott / brute force miatt zárolt fiók: ugyanaz a kezelés, mint jelszónál
        if (!enabledUser(context, user)) return;

        context.getEvent()
                .user(user)
                .detail("auth_method", "qr-login")
                .detail("qr_login_approver_client", entry.get(QrLoginStore.APPROVER_CLIENT_ID));
        context.setUser(user);
        LOG.debugf("QR-kódos bejelentkezés: %s (%s)", user.getUsername(), entry.get(QrLoginStore.CLIENT_ID));
        context.success();
    }

    /**
     * Gondoskodik róla, hogy ehhez a böngészős bejelentkezéshez legyen érvényes QR-kérés, és
     * átadja a login oldalnak (kcContext.qrLogin).
     */
    private void prepareQrLogin(AuthenticationFlowContext context) {
        // Ha a felhasználó már ismert (pl. újra-hitelesítés), nem ajánlunk QR-kódot: ott a jelszó kell
        if (context.getUser() != null) return;

        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        QrLoginStore store = new QrLoginStore(session);

        String id = authSession.getAuthNote(AUTH_NOTE_ID);
        Map<String, String> entry = id == null ? null : store.get(id);

        boolean reusable = entry != null
                && !QrLoginStore.STATUS_DENIED.equals(entry.get(QrLoginStore.STATUS))
                // A jóváhagyott kérést megtartjuk akkor is, ha kevés idő van hátra (a téma most küldi be)
                && (QrLoginStore.STATUS_APPROVED.equals(entry.get(QrLoginStore.STATUS))
                    || QrLoginStore.secondsLeft(entry) >= MIN_SECONDS_LEFT);

        if (!reusable) {
            if (id != null) store.remove(id);
            id = store.create(newRequest(context));
            entry = store.get(id);
            authSession.setAuthNote(AUTH_NOTE_ID, id);
        }

        context.form().setAttribute(FORM_ATTRIBUTE, formAttribute(context, id, entry));
    }

    /** Amit a telefon a jóváhagyáskor lát: melyik app, milyen böngésző, honnan */
    private Map<String, String> newRequest(AuthenticationFlowContext context) {
        AuthenticationSessionModel authSession = context.getAuthenticationSession();
        ClientModel client = authSession.getClient();

        Map<String, String> fields = new HashMap<>();
        fields.put(QrLoginStore.REALM_ID, context.getRealm().getId());
        fields.put(QrLoginStore.ROOT_SESSION_ID, authSession.getParentSession().getId());
        fields.put(QrLoginStore.TAB_ID, authSession.getTabId());
        fields.put(QrLoginStore.CLIENT_ID, client.getClientId());
        fields.put(QrLoginStore.CLIENT_NAME, clientDisplayName(client));
        fields.put(QrLoginStore.IP_ADDRESS, context.getConnection().getRemoteAddr());
        fields.put(QrLoginStore.DEVICE,
                DeviceDescription.of(context.getHttpRequest().getHttpHeaders().getHeaderString("User-Agent")));
        return fields;
    }

    /** A kliens neve; a gyári klienseknél ez fordítási kulcs (pl. ${client_account-console}), akkor az azonosító */
    static String clientDisplayName(ClientModel client) {
        String name = client.getName();
        if (name == null || name.isBlank() || name.contains("${")) return client.getClientId();
        return name;
    }

    private Map<String, Object> formAttribute(AuthenticationFlowContext context, String id, Map<String, String> entry) {
        String realmName = context.getRealm().getName();
        String scanUrl = resourceUrl(context, realmName).path("s").path(id).build().toString();
        String statusUrl = resourceUrl(context, realmName).path("status").queryParam("id", id).build().toString();

        Map<String, Object> attribute = new HashMap<>();
        attribute.put("id", id);
        attribute.put("scanUrl", scanUrl);
        attribute.put("statusUrl", statusUrl);
        attribute.put("qrImage", QrCodes.svgDataUri(scanUrl));
        attribute.put("status", entry.get(QrLoginStore.STATUS));
        attribute.put("expiresIn", QrLoginStore.secondsLeft(entry));
        attribute.put("pollInterval", POLL_INTERVAL_SECONDS);
        attribute.put("formParam", FORM_PARAM);
        return attribute;
    }

    private static UriBuilder resourceUrl(AuthenticationFlowContext context, String realmName) {
        return context.getUriInfo().getBaseUriBuilder()
                .path("realms").path(realmName).path(QrLoginResourceProviderFactory.PROVIDER_ID);
    }
}
