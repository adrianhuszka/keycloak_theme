package info.pollak.keycloak.qrlogin;

import org.keycloak.Config;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;
import org.keycloak.services.resource.RealmResourceProvider;
import org.keycloak.services.resource.RealmResourceProviderFactory;

/**
 * /realms/{realm}/qr-login REST végpont.
 *
 * Beállítás (nem kötelező): a jóváhagyó scope neve, alapból "qr-login".
 *   KC_SPI_REALM_RESTAPI_EXTENSION__QR_LOGIN__APPROVER_SCOPE=valami-mas
 */
public class QrLoginResourceProviderFactory implements RealmResourceProviderFactory {

    public static final String PROVIDER_ID = "qr-login";
    static final String DEFAULT_APPROVER_SCOPE = "qr-login";

    private String approverScope = DEFAULT_APPROVER_SCOPE;

    @Override
    public RealmResourceProvider create(KeycloakSession session) {
        QrLoginResource resource = new QrLoginResource(session, approverScope);
        return new RealmResourceProvider() {
            @Override
            public Object getResource() {
                return resource;
            }

            @Override
            public void close() {
            }
        };
    }

    @Override
    public void init(Config.Scope config) {
        approverScope = config.get("approverScope", DEFAULT_APPROVER_SCOPE);
    }

    @Override
    public void postInit(KeycloakSessionFactory factory) {
    }

    @Override
    public void close() {
    }

    @Override
    public String getId() {
        return PROVIDER_ID;
    }
}
