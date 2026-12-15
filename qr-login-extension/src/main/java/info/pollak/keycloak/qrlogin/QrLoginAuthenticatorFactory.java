package info.pollak.keycloak.qrlogin;

import org.keycloak.authentication.Authenticator;
import org.keycloak.authentication.authenticators.browser.UsernamePasswordFormFactory;
import org.keycloak.models.KeycloakSession;

/**
 * A browser flow-ban a gyári "Username Password Form" helyére kerül (ugyanúgy REQUIRED).
 * Minden mást (kategória, passkey támogatás, beállítások) a gyáritól örököl.
 */
public class QrLoginAuthenticatorFactory extends UsernamePasswordFormFactory {

    public static final String PROVIDER_ID = "qr-login-username-password-form";

    @Override
    public String getId() {
        return PROVIDER_ID;
    }

    @Override
    public Authenticator create(KeycloakSession session) {
        return new QrLoginAuthenticator(session);
    }

    @Override
    public String getDisplayType() {
        return "Username Password Form + QR login";
    }

    @Override
    public String getHelpText() {
        return "Felhasználónév és jelszó, vagy QR-kód, amit egy bejelentkezett mobilapp hagy jóvá.";
    }
}
