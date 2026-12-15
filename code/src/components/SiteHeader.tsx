import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";
import ColorModeSelect from "../themes/ColorModeSelect";

/**
 * Az oldal teteje (login és fiók oldalak): középen a realm neve, jobbra a sötét / világos mód választó.
 * Kis képernyőn a választó külön sorba kerül, hogy ne takarja a címet.
 */
export function SiteHeader(props: { title: ReactNode }) {
    return (
        <Box
            component="header"
            sx={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr auto 1fr" },
                alignItems: "center",
                rowGap: 2,
                columnGap: 2
            }}
        >
            <ColorModeSelect
                size="small"
                sx={{ gridColumn: { xs: 1, sm: 3 }, gridRow: 1, justifySelf: "end" }}
            />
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
                {props.title}
            </Typography>
        </Box>
    );
}
