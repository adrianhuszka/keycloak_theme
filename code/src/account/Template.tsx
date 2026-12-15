import { useEffect, type ReactNode } from "react";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import { useInitialize } from "keycloakify/account/Template.useInitialize";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    Divider,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Stack,
    Tab,
    Tabs,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PhonelinkLockOutlinedIcon from "@mui/icons-material/PhonelinkLockOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import FolderSharedOutlinedIcon from "@mui/icons-material/FolderSharedOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import type { KcContext } from "./KcContext";
import type { I18n } from "./i18n";
import "../style.css";
import { Container } from "../components/Container";
import { SiteHeader } from "../components/SiteHeader";
import { LocaleSwitch } from "../components/LocaleSwitch";

export type AccountSection = "account" | "password" | "totp" | "social" | "sessions" | "applications" | "log" | "authorization";

/** Üzenet a lap tetején: alapból a Keycloaké, de egy oldal felülírhatja (pl. jelszó ellenőrzés) */
type Message = { type: "success" | "warning" | "error" | "info"; summary: string };

/**
 * A fiókoldalak kerete: ugyanaz a fejléc és háttér, mint a login oldalakon, bal oldalt menü
 * (mobilon vízszintes fülek), jobbra a lap kártyája.
 */
export default function Template(props: {
    kcContext: KcContext;
    i18n: I18n;
    active: AccountSection;
    title: ReactNode;
    subtitle?: ReactNode;
    message?: Message;
    children: ReactNode;
}) {
    const { kcContext, i18n, active, title, subtitle, children } = props;
    const { url, features, realm, referrer, account } = kcContext;
    const { msg, msgStr, currentLanguage } = i18n;
    const message = props.message ?? kcContext.message;

    const isDesktop = useMediaQuery(useTheme().breakpoints.up("md"));

    useEffect(() => {
        document.title = msgStr("accountManagementTitle");
    }, []);

    const { isReadyToRender } = useInitialize({ kcContext, doUseDefaultCss: false });
    if (!isReadyToRender) return null;

    const sections = [
        { key: "account", href: url.accountUrl, label: msg("account"), icon: <PersonOutlineIcon /> },
        features.passwordUpdateSupported && { key: "password", href: url.passwordUrl, label: msg("password"), icon: <LockOutlinedIcon /> },
        { key: "totp", href: url.totpUrl, label: msg("authenticator"), icon: <PhonelinkLockOutlinedIcon /> },
        features.identityFederation && { key: "social", href: url.socialUrl, label: msg("federatedIdentity"), icon: <LinkOutlinedIcon /> },
        { key: "sessions", href: url.sessionsUrl, label: msg("sessions"), icon: <DevicesOutlinedIcon /> },
        { key: "applications", href: url.applicationsUrl, label: msg("applications"), icon: <AppsOutlinedIcon /> },
        features.log && { key: "log", href: url.logUrl, label: msg("log"), icon: <HistoryOutlinedIcon /> },
        realm.userManagedAccessAllowed &&
            features.authorization && { key: "authorization", href: url.resourceUrl, label: msg("myResources"), icon: <FolderSharedOutlinedIcon /> }
    ].filter(section => section !== false) as { key: AccountSection; href: string; label: ReactNode; icon: JSX.Element }[];

    // Magyarul a vezetéknév áll elöl
    const fullName = (currentLanguage.languageTag === "hu" ? [account.lastName, account.firstName] : [account.firstName, account.lastName])
        .filter(Boolean)
        .join(" ");
    const displayName = fullName || account.username || account.email || "";
    const initials = displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0]!.toUpperCase())
        .join("");

    const realmTitle = realm.displayNameHtml ?? realm.displayName ?? realm.name ?? "";

    return (
        <Container direction="column" alignItems="center">
            <SiteHeader title={<span dangerouslySetInnerHTML={{ __html: kcSanitize(realmTitle) }} />} />

            <Box
                sx={{
                    width: "100%",
                    maxWidth: 1040,
                    display: "grid",
                    gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "260px minmax(0, 1fr)" },
                    gap: 3,
                    alignItems: "start"
                }}
            >
                <Card variant="outlined" component="nav" sx={{ p: 1.5, position: { md: "sticky" }, top: { md: 24 } }}>
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 1, pb: 1.5 }}>
                        <Avatar sx={{ width: 40, height: 40, fontSize: 16, bgcolor: "primary.main", color: "primary.contrastText" }}>
                            {initials}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="caption" color="text.secondary" component="div">
                                {msg("accountSignedInAs")}
                            </Typography>
                            <Typography sx={{ fontWeight: 600 }} noWrap>
                                {displayName}
                            </Typography>
                            {account.email && displayName !== account.email && (
                                <Typography variant="caption" color="text.secondary" noWrap component="div">
                                    {account.email}
                                </Typography>
                            )}
                        </Box>
                    </Stack>
                    <Divider sx={{ mb: 1 }} />

                    {isDesktop ? (
                        <List dense disablePadding>
                            {sections.map(section => (
                                <ListItemButton
                                    key={section.key}
                                    component="a"
                                    href={section.href}
                                    selected={section.key === active}
                                    sx={{ borderRadius: 1, mb: 0.5 }}
                                >
                                    <ListItemIcon sx={{ minWidth: 36 }}>{section.icon}</ListItemIcon>
                                    <ListItemText
                                        primary={section.label}
                                        primaryTypographyProps={{ fontWeight: section.key === active ? 600 : 400 }}
                                    />
                                </ListItemButton>
                            ))}
                        </List>
                    ) : (
                        <Tabs value={active} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile sx={{ minHeight: 40 }}>
                            {sections.map(section => (
                                <Tab
                                    key={section.key}
                                    value={section.key}
                                    component="a"
                                    href={section.href}
                                    icon={section.icon}
                                    iconPosition="start"
                                    label={section.label}
                                    sx={{ minHeight: 40, textTransform: "none" }}
                                />
                            ))}
                        </Tabs>
                    )}

                    <Divider sx={{ my: 1 }} />
                    <Stack spacing={1} sx={{ p: 0.5 }}>
                        {referrer?.url && (
                            <Button id="referrer" href={referrer.url} variant="outlined" startIcon={<ArrowBackIcon />} fullWidth>
                                {msg("backTo", referrer.name)}
                            </Button>
                        )}
                        <Button href={url.getLogoutUrl()} variant="text" color="inherit" startIcon={<LogoutIcon />} fullWidth>
                            {msg("doSignOut")}
                        </Button>
                    </Stack>
                </Card>

                <Card variant="outlined" component="main" sx={{ p: { xs: 3, sm: 4 }, display: "flex", flexDirection: "column", gap: 2.5 }}>
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                        <Box>
                            <Typography component="h1" variant="h5" sx={{ fontWeight: 600 }}>
                                {title}
                            </Typography>
                            {subtitle && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                        <LocaleSwitch i18n={i18n} />
                    </Stack>

                    {message !== undefined && (
                        <Alert severity={message.type} variant="outlined">
                            <span dangerouslySetInnerHTML={{ __html: kcSanitize(message.summary) }} />
                        </Alert>
                    )}

                    {children}
                </Card>
            </Box>
        </Container>
    );
}
