import { Box, Button, Card, Chip, Link, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { StateChecker } from "../components/Field";

/** Alkalmazások, amelyeket a fiók használt: szerepkörök, engedélyek, engedély visszavonása */
export default function Applications(props: { kcContext: Extract<KcContext, { pageId: "applications.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const {
        url,
        applications: { applications },
        stateChecker
    } = kcContext;
    const { msg, advancedMsg } = i18n;

    return (
        <Template kcContext={kcContext} i18n={i18n} active="applications" title={msg("applicationsHtmlTitle")}>
            {applications.length === 0 ? (
                <Typography color="text.secondary">{msg("accountNoApplications")}</Typography>
            ) : (
                <Box component="form" action={url.applicationsUrl} method="post">
                    <StateChecker value={stateChecker} />
                    {/* A gyári oldal is a stateCheckert küldi referrerként */}
                    <input type="hidden" id="referrer" name="referrer" value={stateChecker} />

                    <Stack spacing={1.5}>
                        {applications.map(application => {
                            const name = (application.client.name && advancedMsg(application.client.name)) || application.client.clientId;

                            const roles = [
                                ...(isArrayWithEmptyObject(application.realmRolesAvailable)
                                    ? []
                                    : application.realmRolesAvailable.map(role => ({
                                          key: `realm-${role.name}`,
                                          label: role.description ? advancedMsg(role.description) : advancedMsg(role.name)
                                      }))),
                                ...Object.values(application.resourceRolesAvailable ?? {}).flatMap(clientRoles =>
                                    clientRoles.map(clientRole => ({
                                        key: `${clientRole.clientId}-${clientRole.roleName}`,
                                        label: (
                                            <>
                                                {clientRole.roleDescription
                                                    ? advancedMsg(clientRole.roleDescription)
                                                    : advancedMsg(clientRole.roleName)}{" "}
                                                {msg("inResource")}{" "}
                                                <strong>{clientRole.clientName ? advancedMsg(clientRole.clientName) : clientRole.clientId}</strong>
                                            </>
                                        )
                                    }))
                                )
                            ];

                            const canRevoke =
                                (application.client.consentRequired && application.clientScopesGranted.length > 0) ||
                                application.additionalGrants.length > 0;

                            return (
                                <Card key={application.client.clientId} variant="outlined" sx={{ p: 2 }}>
                                    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 1.5 }}>
                                        <Typography sx={{ fontWeight: 600 }}>
                                            {application.effectiveUrl ? <Link href={application.effectiveUrl}>{name}</Link> : name}
                                        </Typography>
                                        {canRevoke && (
                                            <Button
                                                type="submit"
                                                id={`revoke-${application.client.clientId}`}
                                                name="clientId"
                                                value={application.client.id}
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                            >
                                                {msg("revoke")}
                                            </Button>
                                        )}
                                    </Stack>

                                    <Stack spacing={1.25}>
                                        {roles.length > 0 && (
                                            <Row label={msg("availableRoles")}>
                                                {roles.map(role => (
                                                    <Chip key={role.key} label={role.label} size="small" variant="outlined" />
                                                ))}
                                            </Row>
                                        )}
                                        <Row label={msg("grantedPermissions")}>
                                            {application.client.consentRequired ? (
                                                application.clientScopesGranted.map(claim => (
                                                    <Chip key={claim} label={advancedMsg(claim)} size="small" variant="outlined" />
                                                ))
                                            ) : (
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {msg("fullAccess")}
                                                </Typography>
                                            )}
                                        </Row>
                                        {application.additionalGrants.length > 0 && (
                                            <Row label={msg("additionalGrants")}>
                                                {application.additionalGrants.map(grant => (
                                                    <Chip key={grant} label={advancedMsg(grant)} size="small" variant="outlined" />
                                                ))}
                                            </Row>
                                        )}
                                    </Stack>
                                </Card>
                            );
                        })}
                    </Stack>
                </Box>
            )}
        </Template>
    );
}

function Row(props: { label: ReactNode; children: ReactNode }) {
    return (
        <Box>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
                {props.label}
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                {props.children}
            </Stack>
        </Box>
    );
}

/** A Keycloak üres listát néha [{}] formában ad át */
function isArrayWithEmptyObject(value: unknown) {
    return Array.isArray(value) && value.length === 1 && typeof value[0] === "object" && Object.keys(value[0]).length === 0;
}
