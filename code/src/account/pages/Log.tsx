import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import Template from "../Template";
import { formatDate } from "../formatDate";

/** A fiók eseménynaplója (csak ha a realmben be vannak kapcsolva a felhasználói események) */
export default function Log(props: { kcContext: Extract<KcContext, { pageId: "log.ftl" }>; i18n: I18n }) {
    const { kcContext, i18n } = props;
    const { log } = kcContext;
    const { msg, currentLanguage } = i18n;

    return (
        <Template kcContext={kcContext} i18n={i18n} active="log" title={msg("accountLogHtmlTitle")}>
            {log.events.length === 0 ? (
                <Typography color="text.secondary">{msg("accountNoEvents")}</Typography>
            ) : (
                <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 1 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>{msg("date")}</TableCell>
                                <TableCell>{msg("event")}</TableCell>
                                <TableCell>{msg("ip")}</TableCell>
                                <TableCell>{msg("client")}</TableCell>
                                <TableCell>{msg("details")}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {log.events.map((event, index) => (
                                <TableRow key={index}>
                                    <TableCell sx={{ whiteSpace: "nowrap" }}>{formatDate(event.date, currentLanguage.languageTag)}</TableCell>
                                    <TableCell>{event.event}</TableCell>
                                    <TableCell sx={{ fontFamily: "ui-monospace, Consolas, monospace" }}>{event.ipAddress}</TableCell>
                                    <TableCell>{event.client || ""}</TableCell>
                                    <TableCell sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>
                                        {event.details.map(detail => `${detail.key} = ${detail.value}`).join(", ")}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Template>
    );
}
