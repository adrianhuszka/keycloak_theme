import { useEffect, useState } from "react";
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
import { Alert, Box, Button, Divider, IconButton, Link, Menu, MenuItem, Stack, Tooltip, Typography } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ColorModeSelect from "../themes/ColorModeSelect";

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
            <Box
                component="header"
                sx={{
                    width: "100%",
                    display: "grid",
                    // Kis képernyőn a módválasztó külön sorban, hogy ne takarja a címet
                    gridTemplateColumns: { xs: "1fr", sm: "1fr auto 1fr" },
                    alignItems: "center",
                    rowGap: 2,
                    columnGap: 2
                }}
            >
                <ColorModeSelect size="small" sx={{ gridColumn: { xs: 1, sm: 3 }, gridRow: 1, justifySelf: "end" }} />
                <Typography
                    id="kc-header-wrapper"
                    component="div"
                    sx={{
                        gridColumn: { xs: 1, sm: 2 },
                        gridRow: { xs: 2, sm: 1 },
                        textAlign: "center",
                        color: "text.primary",
                        fontWeight: 500,
                        textTransform: "uppercase",
                        letterSpacing: { xs: "0.06em", sm: "0.12em" },
                        fontSize: { xs: "1.125rem", sm: "1.5rem", md: "1.875rem" },
                        lineHeight: 1.3,
                        "& img": { maxHeight: { xs: 40, sm: 56 }, verticalAlign: "middle" }
                    }}
                >
                    {msg("loginTitleHtml", realm.displayNameHtml)}
                </Typography>
            </Box>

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

function LocaleSwitch(props: { i18n: I18n }) {
    const { currentLanguage, enabledLanguages, msgStr } = props.i18n;
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    if (enabledLanguages.length <= 1) return null;

    const open = anchorEl !== null;

    return (
        <Box id="kc-locale" sx={{ flex: "none" }}>
            <Button
                size="small"
                variant="text"
                color="inherit"
                startIcon={<LanguageIcon fontSize="small" />}
                aria-label={msgStr("languages")}
                aria-haspopup="true"
                aria-expanded={open ? "true" : undefined}
                aria-controls={open ? "language-switch1" : undefined}
                onClick={event => setAnchorEl(event.currentTarget)}
                sx={{ color: "text.secondary", fontWeight: 500, minWidth: 0 }}
            >
                {currentLanguage.label}
            </Button>
            <Menu id="language-switch1" anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
                {enabledLanguages.map(({ languageTag, label, href }, i) => (
                    <MenuItem
                        key={languageTag}
                        component="a"
                        href={href}
                        id={`language-${i + 1}`}
                        selected={languageTag === currentLanguage.languageTag}
                    >
                        {label}
                    </MenuItem>
                ))}
            </Menu>
        </Box>
    );
}
