# Keycloak QR login

Bejelentkezés QR-kóddal a Keycloak login oldalán. A kódot egy telefonon már bejelentkezett app
(MyPollak) olvassa be és hagyja jóvá, a böngésző pedig ugyanazzal a fiókkal lép be. Mivel ez a
Keycloak oldalán történik, **minden alkalmazás megkapja, amelyik a Keycloakkal jelentkeztet be**,
egyiket sem kell hozzá módosítani.

Keycloak 26.4.7-re készült (a `pom.xml`-ben a `keycloak.version` egyezzen a szerverével).

## Hogyan működik

```
Böngésző (bármelyik app login oldala)      Keycloak                         Telefon (MyPollak app)
───────────────────────────────────────    ─────────────────────────────    ──────────────────────
login oldal + QR-kód  ◄──────────────────  authenticator: QR-kérés
  (…/realms/R/qr-login/s/{id})              (5 percig érvényes)
kérdezget: GET qr-login/status?id   ──►    pending                          beolvassa a kódot
                                           scanned  ◄── GET  qr-login/info   (Bearer token, qr-login scope)
                                                         "Bejelentkezel ide: X? Chrome · Windows"
                                           approved ◄── POST qr-login/approve
beküldi a formot (qr_login=approved) ──►   authenticator: a felhasználó beállítva,
                                           a flow ugyanúgy folytatódik, mint jelszó után
◄── visszairányítás az apphoz (code) ──
```

- **Authenticator** (`Username Password Form + QR login`): a gyári „Username Password Form” helyére
  kerül. A jelszavas belépés (és a passkey) változatlanul működik, emellett a login oldal megkapja a
  `qrLogin` adatot (a témában `kcContext.qrLogin`). Ha a téma nem ismeri, egyszerűen nincs QR-kód.
- **REST végpont** (`/realms/{realm}/qr-login/…`): a login oldal ezt kérdezgeti, a telefon ezen
  keresztül hagy jóvá (`info`, `approve`, `deny`).
- **Téma**: a `code/` mappában lévő Keycloakify téma rajzolja ki (`src/components/QrLoginPanel.tsx`).
  Csak asztali méretben jelenik meg (telefonon a saját képernyőt nem lehet beolvasni).

### Biztonság

- A jóváhagyott kérést csak az a böngészős munkamenet használhatja fel, amelyik a kódot kapta
  (auth session + tab azonosító), és csak egyszer. Más böngésző hiába küldi be.
- Jóváhagyni csak olyan tokennel lehet, amelyben benne van a **`qr-login` scope**. Ezt a client scope-ot
  csak a MyPollak kliensnek adjuk meg, így egy másik app tokenjével nem lehet mások gépére belépni.
- A kódot beolvasó felhasználó „lefoglalja” a kérést: más fiók már nem hagyhatja jóvá.
- A telefon jóváhagyás előtt megmutatja, melyik alkalmazás és milyen böngésző kéri. Ez véd az ellen,
  hogy valaki egy saját bejelentkező oldal QR-kódját olvastassa be a felhasználóval.
- Letiltott vagy brute force miatt zárolt fiók QR-kóddal sem léphet be. Ha a flow-ban utána OTP vagy
  más lépés jön, az QR-kóddal is ugyanúgy kötelező.
- A sikeres belépés a Keycloak LOGIN eseményében `auth_method=qr-login` részlettel látszik.

## Build

```bash
cd qr-login-extension
mvn package                     # → target/keycloak-qr-login.jar

cd ../code
npm run build-keycloak-theme    # → dist_keycloak/keycloak-theme-for-kc-26.2-and-above.jar (Keycloak 26.2+)
```

A téma fióktémát (account) is tartalmaz, ezért a Keycloakify Keycloak-verziónként külön JAR-t készít;
Keycloak 26.4-hez a `keycloak-theme-for-kc-26.2-and-above.jar` kell.

## Telepítés

Mindkét JAR a Keycloak `providers` mappájába kerül, utána újraindítás.

**A téma JAR-t a szerveren már meglévő fájlnévvel töltsd fel** (felülírva a régit), akkor is, ha a
build más néven adta (a Keycloaknak mindegy a név). Ha egy korábban betöltött JAR-t törölsz és
más néven teszel be újat, a Keycloak a következő induláskor elakadhat (`NoSuchFileException` a régi
fájlnévre). Két téma JAR ugyanazzal a témanévvel pedig ütközik.

### Proxmox konténerben (LXC / CT), systemd szolgáltatásként

1. **Hol van a Keycloak, és hogyan indul?** A konténerben:

   ```bash
   systemctl cat keycloak        # az ExecStart sor: a kc.sh útvonala és a "start" / "start --optimized"
   ```

   A lenti példák `/opt/keycloak`-ot használnak. Ha nálatok máshol van, azt írd be helyette.

2. **A JAR-ok felmásolása.** Ha a konténerbe nem lehet SSH-val belépni, a Proxmox hostról is megy
   (a `<CTID>` a konténer száma, pl. `105`):

   ```bash
   # a Proxmox hoston, miután a két JAR-t oda felmásoltad (pl. /root alá)
   pct push <CTID> /root/keycloak-qr-login.jar /opt/keycloak/providers/keycloak-qr-login.jar
   # a téma: az új build (…-26.2-and-above.jar) a szerveren lévő régi néven, felülírva
   pct push <CTID> /root/keycloak-theme-for-kc-26.2-and-above.jar /opt/keycloak/providers/keycloak-theme-for-kc-all-other-versions.jar
   ```

3. **Jogosultság, build, újraindítás.** A konténerben:

   ```bash
   cp -a /opt/keycloak/providers /root/providers-backup-$(date +%F)   # mentés a visszaálláshoz
   ls -l /opt/keycloak/providers                                   # csak egy téma JAR legyen!
   chown keycloak:keycloak /opt/keycloak/providers/*.jar           # ha a szolgáltatás "keycloak" userként fut

   # CSAK ha az ExecStart-ban "start --optimized" van:
   sudo -u keycloak /opt/keycloak/bin/kc.sh build

   systemctl restart keycloak
   journalctl -u keycloak -f        # indulás figyelése
   ```

   Sima `start` esetén a Keycloak induláskor magától beépíti az új providereket, ezért ilyenkor
   az indulás kicsit tovább tart.

Visszaállítás: a mentett `providers` mappát vissza kell másolni, és újra kell indítani a Keycloakot
(`start --optimized` esetén előtte `kc.sh build` is kell).

### Dockerben

**Kötettel** (pl. docker-compose):

```yaml
services:
  keycloak:
    image: quay.io/keycloak/keycloak:26.4.7
    command: start
    volumes:
      - ./providers:/opt/keycloak/providers   # keycloak-qr-login.jar + a téma jar
```

`start` esetén a Keycloak induláskor magától beépíti a providereket. Ha `start --optimized`-ot
használtok (előre buildelt image), akkor saját image kell:

```dockerfile
FROM quay.io/keycloak/keycloak:26.4.7 AS builder
COPY keycloak-qr-login.jar keycloak-theme-for-kc-26.2-and-above.jar /opt/keycloak/providers/
RUN /opt/keycloak/bin/kc.sh build

FROM quay.io/keycloak/keycloak:26.4.7
COPY --from=builder /opt/keycloak/ /opt/keycloak/
ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]
```

Induláskor ez a két figyelmeztetés normális (minden saját authenticatornál megjelenik):
`KC-SERVICES0047: qr-login … is implementing the internal SPI …`

Ha reverse proxy mögött fut, a telefonon mutatott IP-cím csak akkor a böngészőé, ha a Keycloak
megbízik a proxy fejléceiben: `proxy-headers=xforwarded` a `conf/keycloak.conf`-ban, Dockerben
`KC_PROXY_HEADERS=xforwarded`.

## Beállítás a Keycloak admin felületén

1. **Client scope**: *Client scopes → Create client scope*
   - Name: `qr-login`, Type: *None*, Protocol: *OpenID Connect*
   - *Include in token scope*: **On**, *Display on consent screen*: Off
2. **A MyPollak kliens kapja meg**: *Clients → mypollak-client → Client scopes → Add client scope →
   `qr-login` → Default*. (A MyPollak appnak ki-be kell jelentkeznie, hogy az új tokenben benne legyen.)
3. **Browser flow**: *Authentication → browser → Duplicate* (pl. `browser-qr`), majd a másolatban:
   - a *forms* alatt a **Username Password Form** törlése (kuka ikon),
   - *Add step* → **Username Password Form + QR login**, Requirement: **Required**, a *forms* első lépése legyen,
   - jobb felül *Action → Bind flow → Browser flow*.
4. **Téma**: *Realm settings → Themes → Login theme*: `keycloakify-starter`.

Visszaállítás: *Authentication* alatt a gyári `browser` flow-t kötni újra Browser flow-nak.

> A browser flow a realm minden kliensére érvényes, a `master` realmben az admin konzolra is. Ha csak
> bizonyos appoknál kell QR-kód, a realm-szintű kötés helyett az adott kliensnél állítsd be:
> *Clients → (kliens) → Advanced → Authentication flow overrides → Browser Flow: `browser-qr`*.

Opcionális: a jóváhagyó scope neve átírható. A `conf/keycloak.conf`-ban:
`spi-realm-restapi-extension--qr-login--approver-scope=masik-scope`, környezeti változóként:
`KC_SPI_REALM_RESTAPI_EXTENSION__QR_LOGIN__APPROVER_SCOPE=masik-scope`.

## REST végpontok

| Végpont | Ki hívja | Válasz |
| --- | --- | --- |
| `GET /realms/{realm}/qr-login/status?id=` | login oldal | `{ status, expiresIn }`. A `status` értéke: `pending`, `scanned`, `approved`, `denied` vagy `expired` |
| `GET /realms/{realm}/qr-login/s/{id}` | sima kamera | HTML: „olvasd be az alkalmazással” |
| `GET /realms/{realm}/qr-login/info?id=` | app (Bearer) | `{ clientId, clientName, device, ipAddress, createdAt, expiresIn }`, a kérés innentől „scanned” |
| `POST /realms/{realm}/qr-login/approve` `{ id }` | app (Bearer) | `{ ok, status: "approved" }` |
| `POST /realms/{realm}/qr-login/deny` `{ id }` | app (Bearer) | `{ ok, status: "denied" }` |

Hibák: `401 UNAUTHORIZED` (nincs vagy érvénytelen token), `403 QR_LOGIN_NOT_ALLOWED` (hiányzik a
`qr-login` scope), `404 QR_LOGIN_NOT_FOUND` (lejárt, felhasznált vagy ismeretlen kód),
`409 QR_LOGIN_TAKEN` (más fiók már beolvasta).

A MyPollak app nem közvetlenül hívja ezeket: a beolvasott linket a MyPollak backendnek küldi
(`/api/qr-login/info`, `/approve`, `/deny`). A backend ellenőrzi, hogy a link a saját Keycloakunké, és
a felhasználó tokenjével továbbítja.
