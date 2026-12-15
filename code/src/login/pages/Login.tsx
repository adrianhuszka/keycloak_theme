import { useState } from "react";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import { useIsPasswordRevealed } from "keycloakify/tools/useIsPasswordRevealed";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { getKcClsx, type KcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import {
    FormLabel,
    Button,
    FormControlLabel,
    TextField,
    FormControl,
    Typography,
    InputAdornment,
    IconButton,
    Link,
    Checkbox,
    Box,
    Divider,
    useMediaQuery,
    useTheme
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import type { ReactNode } from "react";
import { QrLoginPanel } from "../../components/QrLoginPanel";
import { SocialProviders } from "../../components/SocialProviders";

export default function Login(props: PageProps<Extract<KcContext, { pageId: "login.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;

    const { kcClsx } = getKcClsx({
        doUseDefaultCss,
        classes
    });

    const { social, realm, url, usernameHidden, login, auth, registrationDisabled, messagesPerField } = kcContext;

    const { msg, msgStr } = i18n;

    const [isLoginButtonDisabled, setIsLoginButtonDisabled] = useState(false);

    // QR-kódos bejelentkezés (qr-login-extension): csak asztalon, mert a telefonnal a saját képernyőjét nem lehet beolvasni
    const { qrLogin } = kcContext;
    const isDesktop = useMediaQuery(useTheme().breakpoints.up("md"));
    const showQrLogin = qrLogin !== undefined && isDesktop;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!messagesPerField.existsError("username", "password")}
            headerNode={msg("loginAccountTitle")}
            displayInfo={realm.password && realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <Box id="kc-registration-container">
                    <Typography id="kc-registration" component="span" variant="body2">
                        {msg("noAccount")}{" "}
                        <Link tabIndex={8} href={url.registrationUrl} variant="body2">
                            {msg("doRegister")}
                        </Link>
                    </Typography>
                </Box>
            }
            socialProvidersNode={
                realm.password &&
                social?.providers !== undefined &&
                social.providers.length !== 0 && <SocialProviders providers={social.providers} label={msg("identity-provider-login-label")} />
            }
        >
            <LoginLayout
                qrPanel={showQrLogin && qrLogin !== undefined ? <QrLoginPanel qrLogin={qrLogin} loginAction={url.loginAction} i18n={i18n} /> : null}
                orLabel={msgStr("qrLoginOr")}
            >
                {realm.password && (
                    <Box
                        component="form"
                        id="kc-form-login"
                        className={kcClsx("kcFormClass")}
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            width: "100%",
                            gap: 2
                        }}
                        onSubmit={() => {
                            setIsLoginButtonDisabled(true);
                            return true;
                        }}
                        action={url.loginAction}
                        method="post"
                    >
                        {!usernameHidden && (
                            <FormControl fullWidth>
                                <FormLabel htmlFor="username">
                                    {!realm.loginWithEmailAllowed
                                        ? msg("username")
                                        : !realm.registrationEmailAsUsername
                                          ? msg("usernameOrEmail")
                                          : msg("email")}
                                </FormLabel>
                                <TextField
                                    tabIndex={2}
                                    id="username"
                                    name="username"
                                    defaultValue={login.username ?? ""}
                                    type="text"
                                    autoFocus
                                    fullWidth
                                    autoComplete="username"
                                    aria-invalid={messagesPerField.existsError("username", "password")}
                                    variant="outlined"
                                    error={messagesPerField.existsError("username", "password")}
                                />
                                {messagesPerField.existsError("username", "password") && (
                                    <Typography
                                        component={"span"}
                                        id="input-error"
                                        variant="body2"
                                        sx={{ mt: 0.75 }}
                                        color="error"
                                        aria-live="polite"
                                    >
                                        {kcSanitize(messagesPerField.getFirstError("username", "password"))}
                                    </Typography>
                                )}
                            </FormControl>
                        )}

                        <FormControl fullWidth>
                            <FormLabel htmlFor="password">{msg("password")}</FormLabel>
                            <TextField
                                tabIndex={3}
                                id="password"
                                name="password"
                                type="password"
                                fullWidth
                                autoComplete="current-password"
                                error={messagesPerField.existsError("username", "password")}
                                slotProps={{
                                    input: {
                                        endAdornment: <PasswordToggle i18n={i18n} kcClsx={kcClsx} />
                                    }
                                }}
                            />
                            {usernameHidden && messagesPerField.existsError("username", "password") && (
                                <Typography component={"span"} id="input-error" variant="body2" sx={{ mt: 0.75 }} color="error" aria-live="polite">
                                    {kcSanitize(messagesPerField.getFirstError("username", "password"))}
                                </Typography>
                            )}
                        </FormControl>

                        <div>
                            <div>
                                {realm.rememberMe && !usernameHidden && (
                                    <div>
                                        <FormControlLabel
                                            control={<Checkbox defaultChecked={!!login.rememberMe} id="rememberMe" name="rememberMe" />}
                                            label={msg("rememberMe")}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className={kcClsx("kcFormOptionsWrapperClass")}>
                                {realm.resetPasswordAllowed && (
                                    <Link
                                        tabIndex={6}
                                        href={url.loginResetCredentialsUrl}
                                        variant="body2"
                                        sx={{ alignSelf: "center", ":hover": { textDecoration: "none", color: "inherit !important" } }}
                                    >
                                        {msg("doForgotPassword")}
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div id="kc-form-buttons" className={kcClsx("kcFormGroupClass")}>
                            <input type="hidden" id="id-hidden-input" name="credentialId" value={auth.selectedCredential} />
                            <Button
                                tabIndex={7}
                                disabled={isLoginButtonDisabled}
                                // className={kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                                name="login"
                                id="kc-login"
                                type="submit"
                                fullWidth
                                variant="contained"
                            >
                                {msgStr("doLogIn")}
                            </Button>
                        </div>
                    </Box>
                )}
            </LoginLayout>
        </Template>
    );
}

/** QR-kód nélkül csak a form; QR-kóddal két oszlop: form | "vagy" | QR-kód */
function LoginLayout(props: { qrPanel: ReactNode; orLabel: string; children: ReactNode }) {
    const { qrPanel, orLabel, children } = props;

    if (!qrPanel) return <>{children}</>;

    return (
        <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)", columnGap: 4, alignItems: "start" }}>
            <Box>{children}</Box>
            <Divider orientation="vertical" flexItem sx={{ color: "text.secondary", fontSize: 13 }}>
                {orLabel}
            </Divider>
            {qrPanel}
        </Box>
    );
}

function PasswordToggle(props: { i18n: I18n; kcClsx: KcClsx }) {
    const { isPasswordRevealed, toggleIsPasswordRevealed } = useIsPasswordRevealed({ passwordInputId: "password" });
    const { i18n } = props;
    const { msgStr } = i18n;

    return (
        <InputAdornment position="end">
            <IconButton
                aria-label={msgStr(isPasswordRevealed ? "hidePassword" : "showPassword")}
                onClick={toggleIsPasswordRevealed}
                edge="end"
                sx={{ border: "none", backgroundColor: "transparent !important" }}
            >
                {isPasswordRevealed ? <VisibilityOff /> : <Visibility />}
            </IconButton>
        </InputAdornment>
    );
}
