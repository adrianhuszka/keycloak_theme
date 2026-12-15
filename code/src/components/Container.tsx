import Stack from "@mui/material/Stack";
import { styled } from "@mui/material/styles";

/** Az oldal háttere: sötét módban sötétkék, világos módban világos színátmenet */
export const Container = styled(Stack)(({ theme }) => ({
    minHeight: "100dvh",
    position: "relative",
    gap: theme.spacing(3),
    padding: theme.spacing(2),
    [theme.breakpoints.up("sm")]: {
        padding: theme.spacing(4)
    },
    backgroundColor: "hsl(220, 35%, 97%)",
    backgroundImage:
        "radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(220, 30%, 92%))",
    backgroundRepeat: "no-repeat",
    ...theme.applyStyles("dark", {
        backgroundColor: "hsl(220, 35%, 3%)",
        backgroundImage:
            "radial-gradient(ellipse at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))"
    })
}));
