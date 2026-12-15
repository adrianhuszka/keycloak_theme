import { Box, Button, Divider, Stack } from "@mui/material";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { ReactNode } from "react";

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
            <Divider sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>
                {label}
            </Divider>
            <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
                {providers.map(p => (
                    <li key={p.alias}>
                        <Button
                            id={`social-${p.alias}`}
                            href={p.loginUrl}
                            variant="outlined"
                            fullWidth
                            startIcon={providerIcon(p.providerId)}
                        >
                            <span
                                dangerouslySetInnerHTML={{
                                    __html: kcSanitize(p.displayName)
                                }}
                            />
                        </Button>
                    </li>
                ))}
            </Stack>
        </Stack>
    );
}

function providerIcon(providerId: string) {
    if (providerId === "google") return <GoogleIcon />;
    return undefined;
}

function GoogleIcon() {
    return (
        <Box
            component="svg"
            viewBox="0 0 48 48"
            sx={{ width: 18, height: 18 }}
            aria-hidden="true"
        >
            <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5"
            />
            <path
                fill="#FF3D00"
                d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7"
            />
            <path
                fill="#4CAF50"
                d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44"
            />
            <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5"
            />
        </Box>
    );
}
