/* eslint-disable @typescript-eslint/no-empty-object-type */
import type { ExtendKcContext } from "keycloakify/account";
import type { KcEnvName, ThemeName } from "../kc.gen";

export type KcContextExtension = {
    themeName: ThemeName;
    properties: Record<KcEnvName, string> & {};
    // A Keycloak ezeket is átadja, csak a Keycloakify típusából hiányoznak (a fejléchez kellenek)
    realm: {
        name?: string;
        displayName?: string;
        displayNameHtml?: string;
    };
    // A felhasználói profil mezői (pl. OM), szintén a Keycloak adja át
    account: {
        attributes?: Record<string, string | undefined>;
    };
};

export type KcContextExtensionPerPage = {};

export type KcContext = ExtendKcContext<KcContextExtension, KcContextExtensionPerPage>;
