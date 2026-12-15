import type { ExtendKcContext } from "keycloakify/login";
import type { KcEnvName, ThemeName } from "../kc.gen";

export type KcContextExtension = {
    themeName: ThemeName;
    properties: Record<KcEnvName, string> & {};
    // NOTE: Here you can declare more properties to extend the KcContext
    // See: https://docs.keycloakify.dev/faq-and-help/some-values-you-need-are-missing-from-in-kccontext
};

/**
 * QR-kódos bejelentkezés (qr-login-extension, "Username Password Form + QR login" authenticator).
 * Csak akkor van jelen, ha a browser flow-ban ez az authenticator fut, és a felhasználó még nem ismert.
 */
export type QrLoginContext = {
    id: string;
    /** A QR-kód tartalma (ezt olvassa be az app) */
    scanUrl: string;
    /** Ezt kérdezgeti az oldal: { status, expiresIn } */
    statusUrl: string;
    /** A QR-kód képe (SVG data URI) */
    qrImage: string;
    status: QrLoginStatus;
    expiresIn: number;
    pollInterval: number;
    /** Ezzel a mezővel kell beküldeni a login formot jóváhagyás után */
    formParam: string;
};

export type QrLoginStatus = "pending" | "scanned" | "approved" | "denied" | "expired";

export type KcContextExtensionPerPage = {
    "login.ftl": {
        qrLogin?: QrLoginContext;
    };
};

export type KcContext = ExtendKcContext<KcContextExtension, KcContextExtensionPerPage>;
