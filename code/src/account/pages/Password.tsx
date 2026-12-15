import { useState } from "react";
import { Box, Button, Stack } from "@mui/material";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { PasswordField, StateChecker } from "../components/Field";

/**
 * Jelszó módosítása. Ha a fióknak még nincs jelszava (pl. csak Google-lel lépett be), a jelenlegi
 * jelszó mező nem jelenik meg: ilyenkor jelszót állít be.
 */
export default function Password(props: { kcContext: Extract<KcContext, { pageId: "password.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const { url, password, account, stateChecker } = kcContext;
    const { msg, msgStr } = i18n;

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
    const [newPasswordBlurred, setNewPasswordBlurred] = useState(false);
    const [confirmBlurred, setConfirmBlurred] = useState(false);

    // Ugyanazok az ellenőrzések, mint a gyári oldalon (a szerver is ellenőriz)
    const newPasswordError =
        newPasswordBlurred && password.passwordSet && newPassword !== "" && newPassword === currentPassword
            ? msgStr("newPasswordSameAsOld")
            : undefined;
    const confirmError =
        confirmBlurred && newPasswordConfirm !== "" && newPassword !== newPasswordConfirm ? msgStr("passwordConfirmNotMatch") : undefined;

    const toggleLabels = { show: msgStr("showPassword"), hide: msgStr("hidePassword") };

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            active="password"
            title={msg("changePasswordHtmlTitle")}
            subtitle={msg("allFieldsRequired")}
            message={newPasswordError || confirmError ? { type: "error", summary: (newPasswordError ?? confirmError)! } : undefined}
        >
            <Box component="form" action={url.passwordUrl} method="post" sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {/* A jelszókezelőknek: tudják, melyik fiókhoz tartozik az új jelszó */}
                <input
                    type="text"
                    id="username"
                    name="username"
                    value={account.username ?? ""}
                    autoComplete="username"
                    readOnly
                    style={{ display: "none" }}
                />
                <StateChecker value={stateChecker} />

                {password.passwordSet && (
                    <PasswordField
                        id="password"
                        name="password"
                        label={msg("password")}
                        autoFocus
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={event => setCurrentPassword(event.target.value)}
                        toggleLabels={toggleLabels}
                    />
                )}
                <PasswordField
                    id="password-new"
                    name="password-new"
                    label={msg("passwordNew")}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={event => setNewPassword(event.target.value)}
                    onBlur={() => setNewPasswordBlurred(true)}
                    error={newPasswordError}
                    toggleLabels={toggleLabels}
                />
                <PasswordField
                    id="password-confirm"
                    name="password-confirm"
                    label={msg("passwordConfirm")}
                    autoComplete="new-password"
                    value={newPasswordConfirm}
                    onChange={event => setNewPasswordConfirm(event.target.value)}
                    onBlur={() => setConfirmBlurred(true)}
                    error={confirmError}
                    toggleLabels={toggleLabels}
                />

                <Stack id="kc-form-buttons" direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
                    <Button type="submit" name="submitAction" value="Save" variant="contained" sx={{ width: { xs: "100%", sm: "auto" } }}>
                        {msg("doSave")}
                    </Button>
                </Stack>
            </Box>
        </Template>
    );
}
