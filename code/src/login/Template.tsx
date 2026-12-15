import { useEffect } from "react";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { TemplateProps } from "keycloakify/login/TemplateProps";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { useSetClassName } from "keycloakify/tools/useSetClassName";
import { useInitialize } from "keycloakify/login/Template.useInitialize";
import type { I18n } from "./i18n";
import type { KcContext } from "./KcContext";
import "../style.css";
import "./kc-pages.css";
import { Container } from "../components/Container";
import { CustomCard } from "../components/CustomCard";
import { CARD_PADDING } from "../components/cardPadding";
import { SiteHeader } from "../components/SiteHeader";
import { LocaleSwitch } from "../components/LocaleSwitch";
import { Alert, Box, Divider, IconButton, Link, Stack, Tooltip, Typography } from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

/**
 * Minden login oldal kerete: fejléc (realm neve), kártya címmel, nyelvválasztóval, üzenettel,
 * a lap tartalmával és lábléccel. A gyári Keycloakify oldalak (DefaultPage) is ezt kapják, a
 * mezőiket és gombjaikat a kc-pages.css igazítja ugyanehhez a kinézethez.
 */
export default function Template(props: TemplateProps<KcContext, I18n>) {
    const {
        displayInfo = false,
        displayMessage = true,
        displayRequiredFields = false,
        headerNode,
        socialProvidersNode = null,
        infoNode = null,
        documentTitle,
        bodyClassName,
        kcContext,
        i18n,
        doUseDefaultCss,
        classes,
        children
    } = props;

    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });

    const { msg, msgStr } = i18n;

    const { realm, auth, url, message, isAppInitiatedAction } = kcContext;

    useEffect(() => {
        document.title = documentTitle ?? msgStr("loginTitle", kcContext.realm.displayName);
    }, []);

    useSetClassName({ qualifiedName: "html", className: kcClsx("kcHtmlClass") });
    useSetClassName({ qualifiedName: "body", className: bodyClassName ?? kcClsx("kcBodyClass") });

    const { isReadyToRender } = useInitialize({ kcContext, doUseDefaultCss });

    if (!isReadyToRender) {
        return null;
    }

    // QR-kódos bejelentkezésnél asztalon a form mellett a QR-kód is elfér (lásd Login.tsx)
    const isWide = kcContext.pageId === "login.ftl" && kcContext.qrLogin !== undefined;

    const showUsername = auth !== undefined && auth.showUsername && !auth.showResetCredentials;

    return (
        <Container direction="column" alignItems="center">
            <SiteHeader title={msg("loginTitleHtml", realm.displayNameHtml)} />

            <CustomCard variant="outlined" sx={isWide ? { maxWidth: { md: "900px" } } : undefined}>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                    {showUsername ? (
                        <Stack id="kc-username" direction="row" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
                            <Typography component="h1" variant="h5" noWrap>
                                {auth.attemptedUsername}
                            </Typography>
                            <Tooltip title={msgStr("restartLoginTooltip")}>
                                <IconButton id="reset-login" href={url.loginRestartFlowUrl} aria-label={msgStr("restartLoginTooltip")} size="small">
                                    <RestartAltIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    ) : (
                        <Typography id="kc-page-title" component="h1" variant="h5" sx={{ fontWeight: 600 }}>
                            {headerNode}
                        </Typography>
                    )}
                    <LocaleSwitch i18n={i18n} />
                </Stack>

                {displayRequiredFields && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: -1 }}>
                        <Box component="span" sx={{ color: "error.main" }}>
                            *
                        </Box>{" "}
                        {msg("requiredFields")}
                    </Typography>
                )}

                {/* Az alkalmazásból indított műveleteknél nem kell figyelmeztetés a művelet befejezéséről */}
                {displayMessage && message !== undefined && (message.type !== "warning" || !isAppInitiatedAction) && (
                    <Alert severity={message.type} variant="outlined" className={kcClsx("kcAlertClass")}>
                        <span className={kcClsx("kcAlertTitleClass")} dangerouslySetInnerHTML={{ __html: kcSanitize(message.summary) }} />
                    </Alert>
                )}

                <Box id="kc-content">
                    <Box id="kc-content-wrapper">{children}</Box>
                </Box>

                {auth !== undefined && auth.showTryAnotherWayLink && (
                    <form id="kc-select-try-another-way-form" action={url.loginAction} method="post">
                        <input type="hidden" name="tryAnotherWay" value="on" />
                        <Link
                            component="button"
                            type="submit"
                            id="try-another-way"
                            variant="body2"
                            sx={{ background: "none", border: "none", p: 0, cursor: "pointer" }}
                        >
                            {msg("doTryAnotherWay")}
                        </Link>
                    </form>
                )}

                {socialProvidersNode}

                {displayInfo && (
                    <Box id="kc-info" sx={negativeMargins}>
                        <Divider />
                        <Box id="kc-info-wrapper" sx={{ px: { xs: CARD_PADDING.xs, sm: CARD_PADDING.sm }, py: 2.5, fontSize: "0.875rem" }}>
                            {infoNode}
                        </Box>
                    </Box>
                )}
            </CustomCard>
        </Container>
    );
}

/** A lábléc a kártya széléig ér: ugyanannyival lóg ki, amennyi a kártya belső margója */
const negativeMargins = {
    mx: { xs: CARD_PADDING.xs * -1, sm: CARD_PADDING.sm * -1 },
    mb: { xs: CARD_PADDING.xs * -1, sm: CARD_PADDING.sm * -1 }
};
