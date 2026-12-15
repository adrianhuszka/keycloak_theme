import { Box, Button, Card, Stack, Typography } from "@mui/material";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { StateChecker } from "../components/Field";
import { ProviderIcon } from "../../components/ProviderIcon";
import { hasProviderIcon } from "../../components/providerIcons";

/** Összekapcsolt külső fiókok (pl. Google): összekapcsolás és leválasztás */
export default function FederatedIdentity(props: { kcContext: Extract<KcContext, { pageId: "federatedIdentity.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const { url, federatedIdentity, stateChecker } = kcContext;
    const { msg } = i18n;

    return (
        <Template kcContext={kcContext} i18n={i18n} active="social" title={msg("federatedIdentitiesHtmlTitle")}>
            <Stack id="federated-identities" spacing={1.5}>
                {federatedIdentity.identities.map(identity => (
                    <Card
                        key={identity.providerId}
                        variant="outlined"
                        sx={{ display: "flex", alignItems: "center", gap: 2, px: 2, py: 1.5, flexWrap: "wrap" }}
                    >
                        <Box sx={{ width: 24, display: "flex", justifyContent: "center" }}>
                            {hasProviderIcon(identity.providerId) ? (
                                <ProviderIcon providerId={identity.providerId} />
                            ) : (
                                <LinkOutlinedIcon color="action" />
                            )}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 160 }}>
                            <Typography sx={{ fontWeight: 600 }}>{identity.displayName}</Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                                {identity.connected ? identity.userName || msg("accountLinked") : msg("accountNotLinked")}
                            </Typography>
                        </Box>

                        {/* Leválasztani csak akkor lehet, ha marad más belépési mód (pl. jelszó) */}
                        {(!identity.connected || federatedIdentity.removeLinkPossible) && (
                            <form action={url.socialUrl} method="post">
                                <StateChecker value={stateChecker} />
                                <input type="hidden" name="action" value={identity.connected ? "remove" : "add"} />
                                <input type="hidden" name="providerId" value={identity.providerId} />
                                <Button
                                    type="submit"
                                    id={`${identity.connected ? "remove" : "add"}-link-${identity.providerId}`}
                                    variant={identity.connected ? "outlined" : "contained"}
                                    color={identity.connected ? "error" : "primary"}
                                    size="small"
                                >
                                    {identity.connected ? msg("doRemove") : msg("doAdd")}
                                </Button>
                            </form>
                        )}
                    </Card>
                ))}
            </Stack>
        </Template>
    );
}
