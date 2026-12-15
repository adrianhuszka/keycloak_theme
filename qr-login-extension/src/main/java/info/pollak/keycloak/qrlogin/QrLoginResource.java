package info.pollak.keycloak.qrlogin;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import org.jboss.logging.Logger;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.RealmModel;
import org.keycloak.models.UserModel;
import org.keycloak.representations.AccessToken;
import org.keycloak.services.managers.AppAuthManager;
import org.keycloak.services.managers.AuthenticationManager.AuthResult;

/**
 * /realms/{realm}/qr-login/...
 *
 * A login oldalnak (bejelentkezés nélkül):
 *   GET  status?id=...   → { status, expiresIn }   (pending | scanned | approved | denied | expired)
 *   GET  s/{id}          → a QR-kód tartalma: ha sima kamerával olvassák be, egy "nyisd meg az appban" oldal
 *
 * A mobilappnak ("Authorization: Bearer <access token>", a tokenben a jóváhagyó scope-pal):
 *   GET  info?id=...     → mire szól a kód: { clientId, clientName, device, ipAddress, createdAt, expiresIn }
 *                          és ettől kezdve a login oldal "Hagyd jóvá a telefonodon"-t mutat
 *   POST approve { id }  → jóváhagyás: a böngésző a telefon felhasználójával lép be
 *   POST deny { id }     → elutasítás
 */
public class QrLoginResource {

    private static final Logger LOG = Logger.getLogger(QrLoginResource.class);

    private final KeycloakSession session;
    private final String approverScope;

    QrLoginResource(KeycloakSession session, String approverScope) {
        this.session = session;
        this.approverScope = approverScope;
    }

    // ------------------------------------------------------------------ login oldal

    @GET
    @Path("status")
    @Produces(MediaType.APPLICATION_JSON)
    public Response status(@QueryParam("id") String id) {
        Map<String, String> entry = currentRealmEntry(id);
        if (entry == null) {
            // Ismeretlen és lejárt kód ugyanaz: a login oldal újat kér
            return json(Response.Status.OK, Map.of("status", "expired", "expiresIn", 0));
        }
        return json(Response.Status.OK, Map.of(
                "status", entry.get(QrLoginStore.STATUS),
                "expiresIn", QrLoginStore.secondsLeft(entry)));
    }

    /** Ha a QR-kódot nem az appal, hanem sima kamerával olvassák be, ez nyílik meg a telefon böngészőjében. */
    @GET
    @Path("s/{id}")
    @Produces(MediaType.TEXT_HTML)
    public Response scanLanding(@PathParam("id") String id) {
        boolean valid = currentRealmEntry(id) != null;
        String title = valid ? "Olvasd be az alkalmazással" : "Lejárt QR-kód";
        String text = valid
                ? "Ez egy bejelentkezési QR-kód. Nyisd meg a MyPollak alkalmazást, koppints a QR ikonra, és onnan olvasd be a kódot."
                : "Ez a QR-kód már nem érvényes. Frissítsd a bejelentkező oldalt a számítógépen, és olvasd be újra az alkalmazással.";
        String html = """
                <!DOCTYPE html>
                <html lang="hu">
                <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>QR bejelentkezés</title>
                <style>
                  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
                         background: #0B0F18; color: #fff; font-family: system-ui, sans-serif; text-align: center; }
                  main { padding: 32px; max-width: 420px; }
                  h1 { font-size: 22px; margin: 0 0 12px; }
                  p { color: #8B98AF; margin: 0; line-height: 1.5; }
                </style>
                </head>
                <body><main><h1>%s</h1><p>%s</p></main></body>
                </html>
                """.formatted(title, text);
        return Response.ok(html, MediaType.TEXT_HTML_TYPE.withCharset("utf-8"))
                .header("Cache-Control", "no-store")
                .header("Referrer-Policy", "no-referrer")
                .build();
    }

    // ------------------------------------------------------------------ mobilapp

    @GET
    @Path("info")
    @Produces(MediaType.APPLICATION_JSON)
    public Response info(@QueryParam("id") String id) {
        AuthResult auth = authenticateApprover();
        if (auth == null) return error(Response.Status.UNAUTHORIZED, "UNAUTHORIZED", "Bejelentkezés szükséges.");
        if (!hasApproverScope(auth.getToken())) return forbiddenScope();

        QrLoginStore store = new QrLoginStore(session);
        Map<String, String> entry = currentRealmEntry(id);
        if (entry == null) return notFound();

        String status = entry.get(QrLoginStore.STATUS);
        String scannedBy = entry.get(QrLoginStore.USER_ID);
        if (scannedBy != null && !scannedBy.equals(auth.getUser().getId())) {
            return error(Response.Status.CONFLICT, "QR_LOGIN_TAKEN", "Ezt a QR-kódot már valaki más beolvasta.");
        }
        if (!QrLoginStore.STATUS_PENDING.equals(status) && !QrLoginStore.STATUS_SCANNED.equals(status)) {
            return notFound();
        }

        entry.put(QrLoginStore.STATUS, QrLoginStore.STATUS_SCANNED);
        entry.put(QrLoginStore.USER_ID, auth.getUser().getId());
        store.update(id, entry);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("clientId", entry.get(QrLoginStore.CLIENT_ID));
        body.put("clientName", entry.get(QrLoginStore.CLIENT_NAME));
        body.put("device", entry.get(QrLoginStore.DEVICE));
        body.put("ipAddress", entry.get(QrLoginStore.IP_ADDRESS));
        body.put("createdAt", Long.parseLong(entry.get(QrLoginStore.CREATED_AT)));
        body.put("expiresIn", QrLoginStore.secondsLeft(entry));
        return json(Response.Status.OK, body);
    }

    @POST
    @Path("approve")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response approve(Map<String, Object> body) {
        return decide(body, true);
    }

    @POST
    @Path("deny")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response deny(Map<String, Object> body) {
        return decide(body, false);
    }

    private Response decide(Map<String, Object> body, boolean approve) {
        AuthResult auth = authenticateApprover();
        if (auth == null) return error(Response.Status.UNAUTHORIZED, "UNAUTHORIZED", "Bejelentkezés szükséges.");
        if (!hasApproverScope(auth.getToken())) return forbiddenScope();

        UserModel user = auth.getUser();
        if (!user.isEnabled()) return error(Response.Status.FORBIDDEN, "USER_DISABLED", "A fiók le van tiltva.");

        String id = body != null && body.get("id") instanceof String s ? s : null;
        QrLoginStore store = new QrLoginStore(session);
        Map<String, String> entry = currentRealmEntry(id);
        if (entry == null) return notFound();

        String status = entry.get(QrLoginStore.STATUS);
        String scannedBy = entry.get(QrLoginStore.USER_ID);
        if (scannedBy != null && !scannedBy.equals(user.getId())) {
            return error(Response.Status.CONFLICT, "QR_LOGIN_TAKEN", "Ezt a QR-kódot már valaki más beolvasta.");
        }
        if (!QrLoginStore.STATUS_PENDING.equals(status) && !QrLoginStore.STATUS_SCANNED.equals(status)) {
            return notFound();
        }

        entry.put(QrLoginStore.USER_ID, user.getId());
        entry.put(QrLoginStore.APPROVER_CLIENT_ID, auth.getToken().getIssuedFor());
        entry.put(QrLoginStore.STATUS, approve ? QrLoginStore.STATUS_APPROVED : QrLoginStore.STATUS_DENIED);
        if (!store.update(id, entry)) return notFound();

        // A sikeres belépés a böngésző LOGIN eseményében látszik (auth_method=qr-login, lásd QrLoginAuthenticator)
        LOG.debugf("QR bejelentkezés %s: %s → %s", approve ? "jóváhagyva" : "elutasítva",
                user.getUsername(), entry.get(QrLoginStore.CLIENT_ID));

        return json(Response.Status.OK, Map.of("ok", true, "status", entry.get(QrLoginStore.STATUS)));
    }

    // ------------------------------------------------------------------ segédek

    /** A kérés, ha ebben a realmben jött létre és nem járt le */
    private Map<String, String> currentRealmEntry(String id) {
        Map<String, String> entry = new QrLoginStore(session).get(id);
        RealmModel realm = session.getContext().getRealm();
        if (entry == null || !realm.getId().equals(entry.get(QrLoginStore.REALM_ID))) return null;
        return entry;
    }

    private AuthResult authenticateApprover() {
        try {
            return new AppAuthManager.BearerTokenAuthenticator(session).authenticate();
        } catch (RuntimeException e) {
            LOG.debugf("Érvénytelen token a QR jóváhagyásnál: %s", e.getMessage());
            return null;
        }
    }

    /**
     * Csak az az app hagyhat jóvá, amelyiknek a tokenje tartalmazza a jóváhagyó scope-ot
     * (alapból "qr-login"; ezt a client scope-ot csak a MyPollak mobil kliensnek adjuk meg).
     * Így egy tetszőleges másik kliens tokenjével nem lehet mások gépére belépni.
     */
    private boolean hasApproverScope(AccessToken token) {
        String scope = token.getScope();
        return scope != null && Arrays.asList(scope.split(" ")).contains(approverScope);
    }

    private Response forbiddenScope() {
        return error(Response.Status.FORBIDDEN, "QR_LOGIN_NOT_ALLOWED",
                "Ez az alkalmazás nem hagyhat jóvá QR-kódos bejelentkezést.");
    }

    private Response notFound() {
        return error(Response.Status.NOT_FOUND, "QR_LOGIN_NOT_FOUND",
                "Ez a QR-kód lejárt vagy nem bejelentkezési kód. Frissítsd az oldalt, és olvasd be újra.");
    }

    private static Response error(Response.Status status, String code, String message) {
        return json(status, Map.of("error", code, "message", message));
    }

    private static Response json(Response.Status status, Object body) {
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON_TYPE)
                .header("Cache-Control", "no-store")
                .entity(body)
                .build();
    }
}
