/* eslint-disable @typescript-eslint/no-unused-vars */
import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/** @see: https://docs.keycloakify.dev/features/i18n */
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        en: {
            qrLoginTitle: "Sign in with your phone",
            qrLoginLead:
                "Already signed in on your phone? Scan the code, no password needed.",
            qrLoginStep1: "Open the MyPollak app on your phone",
            qrLoginStep2: "Tap the QR icon in the header",
            qrLoginStep3: "Scan this code and approve",
            qrLoginWaiting: "Waiting for the code to be scanned…",
            qrLoginScanned: "Approve the sign-in on your phone",
            qrLoginApproved: "Signing in…",
            qrLoginDenied: "The sign-in was declined on the phone.",
            qrLoginExpired: "This QR code has expired.",
            qrLoginRefresh: "New QR code",
            qrLoginOr: "or"
        },
        hu: {
            qrLoginTitle: "Bejelentkezés telefonnal",
            qrLoginLead:
                "Ha a telefonodon már be vagy jelentkezve, olvasd be a kódot, és nem kell jelszó.",
            qrLoginStep1: "Nyisd meg a MyPollak appot a telefonodon",
            qrLoginStep2: "Koppints a QR ikonra a fejlécben",
            qrLoginStep3: "Olvasd be ezt a kódot, és hagyd jóvá",
            qrLoginWaiting: "Várakozás a QR-kód beolvasására…",
            qrLoginScanned: "Hagyd jóvá a bejelentkezést a telefonodon",
            qrLoginApproved: "Bejelentkezés…",
            qrLoginDenied: "A bejelentkezést elutasították a telefonon.",
            qrLoginExpired: "Ez a QR-kód lejárt.",
            qrLoginRefresh: "Új QR-kód",
            qrLoginOr: "vagy"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };
