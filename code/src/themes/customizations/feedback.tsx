import { Theme, alpha, Components } from "@mui/material/styles";
import { brand, gray, green, orange, red } from "../../themeprimitives";

// Az üzenet színe a típusától függ (eddig minden narancs volt, a sikeres mentés is)
const alertRamps = { success: green, info: brand, warning: orange, error: red } as const;

export const feedbackCustomizations: Components<Theme> = {
  MuiAlert: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 10,
        color: theme.palette.text.primary,
        variants: Object.entries(alertRamps).map(([severity, ramp]) => ({
          props: { severity: severity as keyof typeof alertRamps },
          style: {
            backgroundColor: ramp[100],
            border: `1px solid ${alpha(ramp[300], 0.5)}`,
            "& .MuiAlert-icon": {
              color: ramp[500],
            },
            ...theme.applyStyles("dark", {
              backgroundColor: `${alpha(ramp[900], 0.5)}`,
              border: `1px solid ${alpha(ramp[800], 0.5)}`,
              "& .MuiAlert-icon": {
                color: ramp[300],
              },
            }),
          },
        })),
      }),
    },
  },
  MuiDialog: {
    styleOverrides: {
      root: ({ theme }) => ({
        "& .MuiDialog-paper": {
          borderRadius: "10px",
          border: "1px solid",
          borderColor: theme.palette.divider,
        },
      }),
    },
  },
  MuiLinearProgress: {
    styleOverrides: {
      root: ({ theme }) => ({
        height: 8,
        borderRadius: 8,
        backgroundColor: gray[200],
        ...theme.applyStyles("dark", {
          backgroundColor: gray[800],
        }),
      }),
    },
  },
};
