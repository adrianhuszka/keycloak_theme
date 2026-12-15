import { useEffect, useRef, useState } from "react";
import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import type { QrLoginContext, QrLoginStatus } from "../login/KcContext";
import type { I18n } from "../login/i18n";

const FINISHED: QrLoginStatus[] = ["approved", "denied", "expired"];

/**
 * Bejelentkezés QR-kóddal (qr-login-extension): a telefonon bejelentkezett MyPollak app beolvassa
 * és jóváhagyja, a böngésző pedig ugyanazzal a fiókkal lép be – bármelyik alkalmazásba, ami a
 * Keycloakot használja.
 *
 *  - a kód állapotát a statusUrl-ről kérdezgetjük (pending → scanned → approved / denied / expired)
 *  - jóváhagyás után beküldjük a login formot qr_login=approved mezővel: a Keycloak itt lépteti be
 *  - lejárt vagy elutasított kódnál qr_login=refresh-sel újat kérünk (az oldal újratölt)
 */
export function QrLoginPanel(props: {
    qrLogin: QrLoginContext;
    loginAction: string;
    i18n: I18n;
}) {
    const { qrLogin, loginAction, i18n } = props;
    const { msgStr } = i18n;

    const [status, setStatus] = useState<QrLoginStatus>(qrLogin.status);
    const formRef = useRef<HTMLFormElement>(null);
    const [formValue, setFormValue] = useState<"approved" | "refresh" | null>(null);

    const finished = FINISHED.includes(status);

    // Állapot kérdezgetése, amíg el nem dől
    useEffect(() => {
        if (finished) return;

        let stopped = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const poll = async () => {
            try {
                const response = await fetch(qrLogin.statusUrl, {
                    credentials: "same-origin",
                    cache: "no-store"
                });
                if (response.ok) {
                    const body = (await response.json()) as { status: QrLoginStatus };
                    if (!stopped) setStatus(body.status);
                }
            } catch {
                // Hálózati hiba: a következő körben újra
            }
            if (!stopped) timer = setTimeout(poll, qrLogin.pollInterval * 1000);
        };
        timer = setTimeout(poll, qrLogin.pollInterval * 1000);

        // Ha közben semmi nem történik, a kód lejár: ne várjunk rá a szerverre
        const expiry = setTimeout(
            () => !stopped && setStatus("expired"),
            qrLogin.expiresIn * 1000
        );

        return () => {
            stopped = true;
            clearTimeout(timer);
            clearTimeout(expiry);
        };
    }, [finished, qrLogin.statusUrl, qrLogin.pollInterval, qrLogin.expiresIn]);

    // Jóváhagyás: beküldjük a formot (a Keycloak lépteti be a felhasználót)
    useEffect(() => {
        if (status === "approved") setFormValue("approved");
    }, [status]);

    useEffect(() => {
        if (formValue !== null) formRef.current?.submit();
    }, [formValue]);

    const refresh = () => setFormValue("refresh");

    return (
        <Stack
            alignItems="center"
            spacing={2}
            sx={{ width: "100%", maxWidth: 320, mx: "auto" }}
        >
            <Stack alignItems="center" spacing={0.5} sx={{ textAlign: "center" }}>
                <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                    {msgStr("qrLoginTitle")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {msgStr("qrLoginLead")}
                </Typography>
            </Stack>

            <Box
                sx={{
                    position: "relative",
                    width: 232,
                    height: 232,
                    p: 2,
                    borderRadius: 3,
                    // A QR-kód sötét témában is fehér alapon legyen, különben sok telefon nem olvassa be
                    backgroundColor: "#fff",
                    boxShadow: "0 0 40px hsla(190, 90%, 55%, 0.25)"
                }}
            >
                <Box
                    component="img"
                    src={qrLogin.qrImage}
                    alt={msgStr("qrLoginTitle")}
                    sx={{
                        width: "100%",
                        height: "100%",
                        display: "block",
                        imageRendering: "pixelated",
                        transition: "filter 200ms, opacity 200ms",
                        ...(status !== "pending" && {
                            filter: "blur(4px)",
                            opacity: 0.25
                        })
                    }}
                />
                {status !== "pending" && (
                    <Stack
                        alignItems="center"
                        justifyContent="center"
                        spacing={1.5}
                        sx={{
                            position: "absolute",
                            inset: 0,
                            p: 2,
                            textAlign: "center",
                            color: "#0B0F17"
                        }}
                    >
                        {status === "scanned" || status === "approved" ? (
                            <>
                                <CircularProgress size={32} sx={{ color: "#0B0F17" }} />
                                <Typography sx={{ fontWeight: 700, color: "#0B0F17" }}>
                                    {msgStr(
                                        status === "approved"
                                            ? "qrLoginApproved"
                                            : "qrLoginScanned"
                                    )}
                                </Typography>
                            </>
                        ) : (
                            <>
                                <Typography sx={{ fontWeight: 700, color: "#0B0F17" }}>
                                    {msgStr(
                                        status === "denied"
                                            ? "qrLoginDenied"
                                            : "qrLoginExpired"
                                    )}
                                </Typography>
                                <Button
                                    variant="contained"
                                    onClick={refresh}
                                    disabled={formValue !== null}
                                    startIcon={<QrCode2Icon />}
                                >
                                    {msgStr("qrLoginRefresh")}
                                </Button>
                            </>
                        )}
                    </Stack>
                )}
            </Box>

            <Typography
                variant="body2"
                color="text.secondary"
                aria-live="polite"
                sx={{ minHeight: "1.5em" }}
            >
                {status === "pending" && msgStr("qrLoginWaiting")}
            </Typography>

            <Stack
                component="ol"
                spacing={1}
                sx={{ alignSelf: "stretch", m: 0, p: 0, listStyle: "none" }}
            >
                {(["qrLoginStep1", "qrLoginStep2", "qrLoginStep3"] as const).map(
                    (key, i) => (
                        <Stack
                            key={key}
                            component="li"
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                        >
                            <Box
                                sx={{
                                    flex: "none",
                                    width: 24,
                                    height: 24,
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: "primary.main",
                                    border: 1,
                                    borderColor: "divider"
                                }}
                            >
                                {i + 1}
                            </Box>
                            <Typography variant="body2">{msgStr(key)}</Typography>
                        </Stack>
                    )
                )}
            </Stack>

            <form ref={formRef} action={loginAction} method="post" hidden>
                <input type="hidden" name={qrLogin.formParam} value={formValue ?? ""} />
            </form>
        </Stack>
    );
}
