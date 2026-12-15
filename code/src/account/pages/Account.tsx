import { Box, Button, Link, Stack } from "@mui/material";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { Field, StateChecker } from "../components/Field";
import { RequiredFieldsNote } from "../components/RequiredFieldsNote";

/** Személyes adatok: felhasználónév, e-mail, név */
export default function Account(props: { kcContext: Extract<KcContext, { pageId: "account.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const { url, realm, messagesPerField, stateChecker, account, referrer } = kcContext;
    const { msg, currentLanguage } = i18n;

    const errorOf = (field: string) => (messagesPerField.existsError(field) ? messagesPerField.get(field) : undefined);

    const firstName = (
        <Field
            key="firstName"
            id="firstName"
            name="firstName"
            label={msg("firstName")}
            required
            defaultValue={account.firstName ?? ""}
            error={errorOf("firstName")}
            autoComplete="given-name"
        />
    );
    const lastName = (
        <Field
            key="lastName"
            id="lastName"
            name="lastName"
            label={msg("lastName")}
            required
            defaultValue={account.lastName ?? ""}
            error={errorOf("lastName")}
            autoComplete="family-name"
        />
    );

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            active="account"
            title={msg("editAccountHtmlTitle")}
            subtitle={<RequiredFieldsNote i18n={i18n} />}
        >
            <Box component="form" action={url.accountUrl} method="post" sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <StateChecker value={stateChecker} />

                {!realm.registrationEmailAsUsername && (
                    <Field
                        id="username"
                        name="username"
                        label={msg("username")}
                        required={realm.editUsernameAllowed}
                        disabled={!realm.editUsernameAllowed}
                        defaultValue={account.username ?? ""}
                        error={errorOf("username")}
                        autoComplete="username"
                    />
                )}
                <Field
                    id="email"
                    name="email"
                    type="email"
                    label={msg("email")}
                    required
                    defaultValue={account.email ?? ""}
                    error={errorOf("email")}
                    autoComplete="email"
                />

                {/* Magyarul a vezetéknév áll elöl */}
                {currentLanguage.languageTag === "hu" ? [lastName, firstName] : [firstName, lastName]}

                <Stack id="kc-form-buttons" direction={{ xs: "column-reverse", sm: "row" }} alignItems={{ sm: "center" }} gap={1.5} sx={{ mt: 1 }}>
                    {referrer?.url && (
                        <Link href={referrer.url} variant="body2" sx={{ mr: "auto" }}>
                            {msg("backToApplication")}
                        </Link>
                    )}
                    <Box sx={{ flex: 1, display: { xs: "none", sm: "block" } }} />
                    <Button type="submit" name="submitAction" value="Cancel" variant="outlined">
                        {msg("doCancel")}
                    </Button>
                    <Button type="submit" name="submitAction" value="Save" variant="contained">
                        {msg("doSave")}
                    </Button>
                </Stack>
            </Box>
        </Template>
    );
}
