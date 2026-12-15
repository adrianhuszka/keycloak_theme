import { useState } from "react";
import { Box, Button, Menu, MenuItem } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";

/** A login és a fiók i18n-je is ezt adja (keycloakify i18nBuilder) */
type I18nLike = {
    currentLanguage: { languageTag: string; label: string };
    enabledLanguages: { languageTag: string; label: string; href: string }[];
    msgStr: (key: "languages") => string;
};

/** Nyelvválasztó: csak akkor jelenik meg, ha a realmben egynél több nyelv van bekapcsolva */
export function LocaleSwitch(props: { i18n: I18nLike }) {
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
            <Menu
                id="language-switch1"
                anchorEl={anchorEl}
                open={open}
                onClose={() => setAnchorEl(null)}
            >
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
