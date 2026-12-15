import { Box } from "@mui/material";
import type { I18n } from "../i18n";

/** "* Kötelezően kitöltendő mezők" a lap címe alatt */
export function RequiredFieldsNote(props: { i18n: I18n }) {
    return (
        <>
            <Box component="span" sx={{ color: "error.main" }}>
                *
            </Box>{" "}
            {props.i18n.msg("requiredFields")}
        </>
    );
}
