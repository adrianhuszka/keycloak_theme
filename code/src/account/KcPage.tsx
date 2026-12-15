import { Suspense, lazy } from "react";
import type { ClassKey } from "keycloakify/account";
import type { KcContext } from "./KcContext";
import { useI18n } from "./i18n";
import DefaultPage from "keycloakify/account/DefaultPage";
import DefaultTemplate from "keycloakify/account/Template";

// A fiókoldalak a login oldalakkal egyező MUI kinézettel (Template.tsx)
const Account = lazy(() => import("./pages/Account"));
const Password = lazy(() => import("./pages/Password"));
const Totp = lazy(() => import("./pages/Totp"));
const FederatedIdentity = lazy(() => import("./pages/FederatedIdentity"));
const Sessions = lazy(() => import("./pages/Sessions"));
const Applications = lazy(() => import("./pages/Applications"));
const Log = lazy(() => import("./pages/Log"));

export default function KcPage(props: { kcContext: KcContext }) {
    const { kcContext } = props;

    const { i18n } = useI18n({ kcContext });

    return (
        <Suspense>
            {(() => {
                switch (kcContext.pageId) {
                    case "account.ftl":
                        return <Account kcContext={kcContext} i18n={i18n} />;
                    case "password.ftl":
                        return <Password kcContext={kcContext} i18n={i18n} />;
                    case "totp.ftl":
                        return <Totp kcContext={kcContext} i18n={i18n} />;
                    case "federatedIdentity.ftl":
                        return <FederatedIdentity kcContext={kcContext} i18n={i18n} />;
                    case "sessions.ftl":
                        return <Sessions kcContext={kcContext} i18n={i18n} />;
                    case "applications.ftl":
                        return <Applications kcContext={kcContext} i18n={i18n} />;
                    case "log.ftl":
                        return <Log kcContext={kcContext} i18n={i18n} />;
                    default:
                        // Ritka oldalak (pl. "Erőforrásaim"): a gyári kinézettel
                        return (
                            <DefaultPage
                                kcContext={kcContext}
                                i18n={i18n}
                                classes={classes}
                                Template={DefaultTemplate}
                                doUseDefaultCss={true}
                            />
                        );
                }
            })()}
        </Suspense>
    );
}

const classes = {} satisfies { [key in ClassKey]?: string };
