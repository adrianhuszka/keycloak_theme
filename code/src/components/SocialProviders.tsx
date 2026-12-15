import { Button, Divider, Stack } from "@mui/material";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { ReactNode } from "react";
import { ProviderIcon } from "./ProviderIcon";
import { hasProviderIcon } from "./providerIcons";

type Provider = {
    alias: string;
    providerId: string;
    displayName: string;
    loginUrl: string;
};

/** Külső bejelentkezések (pl. Google) a többi gombhoz illő, körvonalas MUI gombokkal */
export function SocialProviders(props: { providers: Provider[]; label: ReactNode }) {
    const { providers, label } = props;

    return (
        <Stack id="kc-social-providers" spacing={2}>
            <Divider sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>{label}</Divider>
            <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
                {providers.map(p => (
                    <li key={p.alias}>
                        <Button
                            id={`social-${p.alias}`}
                            href={p.loginUrl}
                            variant="outlined"
                            fullWidth
                            startIcon={hasProviderIcon(p.providerId) ? <ProviderIcon providerId={p.providerId} /> : undefined}
                        >
                            <span dangerouslySetInnerHTML={{ __html: kcSanitize(p.displayName) }} />
                        </Button>
                    </li>
                ))}
            </Stack>
        </Stack>
    );
}
