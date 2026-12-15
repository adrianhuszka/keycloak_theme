/* eslint-disable @typescript-eslint/no-unused-vars */
import { i18nBuilder } from "keycloakify/account";
import type { ThemeName } from "../kc.gen";

/**
 * A fiókoldalak szövegei. A gyári (Keycloakify) fordítások közül néhány magyarul döcögős vagy hibás
 * ("Munkamentek", "Vissza a {0}-ba/be"), ezeket itt felülírjuk; a többi a gyári marad.
 * @see: https://docs.keycloakify.dev/features/i18n
 */
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        en: {
            languages: "Languages",
            accountOmLabel: "Student ID (OM)",
            showPassword: "Show password",
            hidePassword: "Hide password",
            accountManagementTitle: "Account management",
            account: "Personal info",
            editAccountHtmlTitle: "Personal info",
            password: "Password",
            changePasswordHtmlTitle: "Change password",
            passwordConfirm: "Confirm new password",
            authenticator: "Authenticator app",
            authenticatorTitle: "Authenticator app",
            configureAuthenticators: "Configured authenticators",
            sessions: "Sessions",
            sessionsHtmlTitle: "Sessions",
            doLogOutAllSessions: "Sign out everywhere",
            backToApplication: "« Back to application",
            backTo: "Back to {0}",
            federatedIdentity: "Linked accounts",
            federatedIdentitiesHtmlTitle: "Linked accounts",
            accountLinked: "Linked",
            accountNotLinked: "Not linked",
            accountNoSessions: "There are no active sessions.",
            accountNoApplications:
                "No applications have been used with this account yet.",
            accountNoEvents: "There are no events to show.",
            accountTotpConfigured:
                "The authenticator app is set up. You will be asked for a code from it when you sign in.",
            accountCurrentSession: "Sessions where you are signed in with this account.",
            accountSignedInAs: "Signed in as"
        },
        hu: {
            languages: "Nyelvek",
            accountOmLabel: "OM azonosító",
            showPassword: "Jelszó megjelenítése",
            hidePassword: "Jelszó elrejtése",
            accountManagementTitle: "Fiókkezelés",
            backTo: "Vissza: {0}",
            account: "Személyes adatok",
            editAccountHtmlTitle: "Személyes adatok",
            password: "Jelszó",
            changePasswordHtmlTitle: "Jelszó módosítása",
            passwordConfirm: "Új jelszó megerősítése",
            authenticator: "Mobil hitelesítő",
            authenticatorTitle: "Mobil hitelesítő",
            configureAuthenticators: "Beállított hitelesítők",
            federatedIdentity: "Összekapcsolt fiókok",
            federatedIdentitiesHtmlTitle: "Összekapcsolt fiókok",
            sessions: "Munkamenetek",
            sessionsHtmlTitle: "Munkamenetek",
            doLogOutAllSessions: "Kijelentkezés minden eszközről",
            backToApplication: "« Vissza az alkalmazáshoz",
            accountLinked: "Összekapcsolva",
            accountNotLinked: "Nincs összekapcsolva",
            accountNoSessions: "Nincs aktív munkamenet.",
            accountNoApplications: "Ezzel a fiókkal még nem használtál alkalmazást.",
            accountNoEvents: "Nincs megjeleníthető esemény.",
            accountTotpConfigured:
                "A mobil hitelesítő be van állítva: belépéskor kódot kérünk belőle.",
            accountCurrentSession: "Ahol most be vagy jelentkezve ezzel a fiókkal.",
            accountSignedInAs: "Bejelentkezve:"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };
