import { Alert, Box, Button, Card, Chip, IconButton, Link, Stack, Tooltip, Typography } from "@mui/material";
import SmartphoneOutlinedIcon from "@mui/icons-material/SmartphoneOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { Field, StateChecker } from "../components/Field";
import { RequiredFieldsNote } from "../components/RequiredFieldsNote";

/**
 * Mobil hitelesítő (TOTP). Ha már be van állítva: a beállított eszközök listája törlés gombbal.
 * Ha még nincs: beállítás QR-kóddal (vagy kézzel beírható kulccsal) és az első kód megadásával.
 */
export default function Totp(props: { kcContext: Extract<KcContext, { pageId: "totp.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const { totp, mode, url, messagesPerField, stateChecker } = kcContext;
    const { msg, msgStr, advancedMsg } = i18n;

    const errorOf = (field: string) => (messagesPerField.existsError(field) ? messagesPerField.get(field) : undefined);

    if (totp.enabled) {
        return (
            <Template kcContext={kcContext} i18n={i18n} active="totp" title={msg("authenticatorTitle")}>
                {/* Közvetlenül a beállítás után a Keycloak üzenete ("beállítottuk") úgyis látszik */}
                {kcContext.message === undefined && (
                    <Alert severity="success" variant="outlined">
                        {msg("accountTotpConfigured")}
                    </Alert>
                )}

                <Typography variant="subtitle2" color="text.secondary">
                    {msg("configureAuthenticators")}
                </Typography>
                <Stack spacing={1}>
                    {totp.otpCredentials.map((credential, index) => (
                        <Card key={credential.id} variant="outlined" sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2, py: 1.5 }}>
                            <SmartphoneOutlinedIcon color="action" />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography sx={{ fontWeight: 600 }} noWrap>
                                    {credential.userLabel || msg("mobile")}
                                </Typography>
                                {credential.userLabel && (
                                    <Typography variant="caption" color="text.secondary">
                                        {msg("mobile")}
                                    </Typography>
                                )}
                            </Box>
                            <form action={url.totpUrl} method="post">
                                <StateChecker value={stateChecker} />
                                <input type="hidden" id="submitAction" name="submitAction" value="Delete" />
                                <input type="hidden" id="credentialId" name="credentialId" value={credential.id} />
                                <Tooltip title={msgStr("doRemove")}>
                                    <IconButton id={`remove-mobile-${index}`} type="submit" aria-label={msgStr("doRemove")} color="error">
                                        <DeleteOutlineIcon />
                                    </IconButton>
                                </Tooltip>
                            </form>
                        </Card>
                    ))}
                </Stack>
            </Template>
        );
    }

    const isManual = mode === "manual";

    return (
        <Template kcContext={kcContext} i18n={i18n} active="totp" title={msg("authenticatorTitle")} subtitle={<RequiredFieldsNote i18n={i18n} />}>
            <Stack component="ol" id="kc-totp-settings" spacing={2.5} sx={{ m: 0, pl: 2.5 }}>
                <li>
                    <Typography variant="body2">{msg("totpStep1")}</Typography>
                    <Stack id="kc-totp-supported-apps" direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
                        {totp.supportedApplications?.map(app => <Chip key={app} label={advancedMsg(app)} size="small" variant="outlined" />)}
                    </Stack>
                </li>

                {isManual ? (
                    <>
                        <li>
                            <Typography variant="body2">{msg("totpManualStep2")}</Typography>
                            <Box
                                id="kc-totp-secret-key"
                                sx={{
                                    mt: 1,
                                    p: 1.5,
                                    fontFamily: "ui-monospace, Consolas, monospace",
                                    letterSpacing: "0.08em",
                                    wordBreak: "break-all",
                                    border: 1,
                                    borderColor: "divider",
                                    borderRadius: 1
                                }}
                            >
                                {totp.totpSecretEncoded}
                            </Box>
                            <Link id="mode-barcode" href={totp.qrUrl} variant="body2" sx={{ display: "inline-block", mt: 1 }}>
                                {msg("totpScanBarcode")}
                            </Link>
                        </li>
                        <li>
                            <Typography variant="body2">{msg("totpManualStep3")}</Typography>
                            <Box component="ul" sx={{ mt: 1, mb: 0, pl: 2.5, color: "text.secondary", fontSize: "0.875rem" }}>
                                <li id="kc-totp-type">
                                    {msg("totpType")}: {msg(`totp.${totp.policy.type}`)}
                                </li>
                                <li id="kc-totp-algorithm">
                                    {msg("totpAlgorithm")}: {totp.policy.getAlgorithmKey()}
                                </li>
                                <li id="kc-totp-digits">
                                    {msg("totpDigits")}: {totp.policy.digits}
                                </li>
                                {totp.policy.type === "totp" ? (
                                    <li id="kc-totp-period">
                                        {msg("totpInterval")}: {totp.policy.period}
                                    </li>
                                ) : (
                                    <li id="kc-totp-counter">
                                        {msg("totpCounter")}: {totp.policy.initialCounter}
                                    </li>
                                )}
                            </Box>
                        </li>
                    </>
                ) : (
                    <li>
                        <Typography variant="body2">{msg("totpStep2")}</Typography>
                        <Box
                            component="img"
                            id="kc-totp-secret-qr-code"
                            src={`data:image/png;base64, ${totp.totpSecretQrCode}`}
                            alt="QR"
                            sx={{ display: "block", width: 176, height: 176, mt: 1.5, p: 1.5, bgcolor: "#fff", borderRadius: 3 }}
                        />
                        <Link id="mode-manual" href={totp.manualUrl} variant="body2" sx={{ display: "inline-block", mt: 1 }}>
                            {msg("totpUnableToScan")}
                        </Link>
                    </li>
                )}

                <li>
                    <Typography variant="body2">{msg("totpStep3")}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {msg("totpStep3DeviceName")}
                    </Typography>
                </li>
            </Stack>

            <Box
                component="form"
                id="kc-totp-settings-form"
                action={url.totpUrl}
                method="post"
                sx={{ display: "flex", flexDirection: "column", gap: 2 }}
            >
                <StateChecker value={stateChecker} />
                <input type="hidden" id="totpSecret" name="totpSecret" value={totp.totpSecret} />
                {mode && <input type="hidden" id="mode" value={mode} />}

                <Field
                    id="totp"
                    name="totp"
                    label={msg("authenticatorCode")}
                    required
                    autoComplete="one-time-code"
                    slotProps={{ htmlInput: { inputMode: "numeric" } }}
                    error={errorOf("totp")}
                />
                <Field
                    id="userLabel"
                    name="userLabel"
                    label={msg("totpDeviceName")}
                    required={totp.otpCredentials.length >= 1}
                    autoComplete="off"
                    error={errorOf("userLabel")}
                />

                <Stack id="kc-form-buttons" direction={{ xs: "column-reverse", sm: "row" }} justifyContent="flex-end" gap={1.5} sx={{ mt: 1 }}>
                    <Button type="submit" id="cancelTOTPBtn" name="submitAction" value="Cancel" variant="outlined">
                        {msg("doCancel")}
                    </Button>
                    <Button type="submit" id="saveTOTPBtn" variant="contained">
                        {msg("doSave")}
                    </Button>
                </Stack>
            </Box>
        </Template>
    );
}
