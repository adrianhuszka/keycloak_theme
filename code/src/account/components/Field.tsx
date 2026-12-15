import { useState, type ReactNode } from "react";
import {
    Box,
    FormControl,
    FormLabel,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
    type TextFieldProps
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { kcSanitize } from "keycloakify/lib/kcSanitize";

type FieldProps = Omit<TextFieldProps, "label" | "error" | "variant"> & {
    id: string;
    label: ReactNode;
    required?: boolean;
    /** A Keycloak hibaüzenete a mezőhöz (HTML lehet benne) */
    error?: string;
};

/** Felirat + mező + hibaüzenet, ugyanúgy, mint a login oldalakon */
export function Field(props: FieldProps) {
    const { id, label, required, error, ...textFieldProps } = props;

    return (
        <FormControl fullWidth>
            <FormLabel htmlFor={id}>
                {label}
                {required && (
                    <Box component="span" sx={{ color: "error.main", ml: 0.5 }}>
                        *
                    </Box>
                )}
            </FormLabel>
            <TextField
                id={id}
                fullWidth
                variant="outlined"
                error={!!error}
                aria-invalid={!!error}
                {...textFieldProps}
            />
            {error && (
                <Typography
                    component="span"
                    id={`input-error-${id}`}
                    variant="body2"
                    color="error"
                    aria-live="polite"
                    sx={{ mt: 0.75 }}
                    dangerouslySetInnerHTML={{ __html: kcSanitize(error) }}
                />
            )}
        </FormControl>
    );
}

/** Jelszó mező mutat / elrejt gombbal */
export function PasswordField(
    props: FieldProps & { toggleLabels: { show: string; hide: string } }
) {
    const { toggleLabels, ...fieldProps } = props;
    const [revealed, setRevealed] = useState(false);

    return (
        <Field
            {...fieldProps}
            type={revealed ? "text" : "password"}
            slotProps={{
                input: {
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                aria-label={
                                    revealed ? toggleLabels.hide : toggleLabels.show
                                }
                                aria-controls={fieldProps.id}
                                onClick={() => setRevealed(!revealed)}
                                edge="end"
                                sx={{
                                    border: "none",
                                    backgroundColor: "transparent !important"
                                }}
                            >
                                {revealed ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                        </InputAdornment>
                    )
                }
            }}
        />
    );
}

/** Rejtett mező a Keycloak CSRF védelméhez (minden fiók űrlapban kell) */
export function StateChecker(props: { value: string }) {
    return (
        <input type="hidden" id="stateChecker" name="stateChecker" value={props.value} />
    );
}
