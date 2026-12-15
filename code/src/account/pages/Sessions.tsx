import { Box, Button, Card, Chip, Stack, Typography } from "@mui/material";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { formatDate } from "../formatDate";
import { StateChecker } from "../components/Field";

/** Aktív munkamenetek, és kijelentkezés minden eszközről */
export default function Sessions(props: { kcContext: Extract<KcContext, { pageId: "sessions.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const { url, stateChecker, sessions } = kcContext;
    const { msg, currentLanguage } = i18n;
    const date = (value: string) => formatDate(value, currentLanguage.languageTag);

    return (
        <Template kcContext={kcContext} i18n={i18n} active="sessions" title={msg("sessionsHtmlTitle")} subtitle={msg("accountCurrentSession")}>
            {sessions.sessions.length === 0 ? (
                <Typography color="text.secondary">{msg("accountNoSessions")}</Typography>
            ) : (
                <Stack spacing={1.5}>
                    {sessions.sessions.map(session => (
                        <Card key={session.id} variant="outlined" sx={{ p: 2 }}>
                            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                                <DevicesOutlinedIcon color="action" />
                                <Typography sx={{ fontWeight: 600, fontFamily: "ui-monospace, Consolas, monospace" }}>{session.ipAddress}</Typography>
                            </Stack>
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                                    gap: 1.5,
                                    mb: session.clients.length > 0 ? 1.5 : 0
                                }}
                            >
                                <Detail label={msg("started")} value={date(session.started)} />
                                <Detail label={msg("lastAccess")} value={date(session.lastAccess)} />
                                <Detail label={msg("expires")} value={date(session.expires)} />
                            </Box>
                            {session.clients.length > 0 && (
                                <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
                                    <Typography variant="caption" color="text.secondary">
                                        {msg("clients")}:
                                    </Typography>
                                    {session.clients.map(client => (
                                        <Chip key={client} label={client} size="small" variant="outlined" />
                                    ))}
                                </Stack>
                            )}
                        </Card>
                    ))}
                </Stack>
            )}

            <form action={url.sessionsUrl} method="post">
                <StateChecker value={stateChecker} />
                <Button
                    id="logout-all-sessions"
                    type="submit"
                    variant="outlined"
                    color="error"
                    startIcon={<LogoutIcon />}
                    sx={{ width: { xs: "100%", sm: "auto" } }}
                >
                    {msg("doLogOutAllSessions")}
                </Button>
            </form>
        </Template>
    );
}

function Detail(props: { label: React.ReactNode; value: string }) {
    return (
        <Box>
            <Typography variant="caption" color="text.secondary" component="div">
                {props.label}
            </Typography>
            <Typography variant="body2">{props.value}</Typography>
        </Box>
    );
}
