/** A Keycloak dátumai (ISO szöveg vagy időbélyeg) a felhasználó nyelvén; ha nem értelmezhető, változatlanul */
export function formatDate(date: string | number | Date, languageTag: string) {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
        ? String(date)
        : parsed.toLocaleString(languageTag);
}
