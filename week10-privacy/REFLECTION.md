# Individuālā refleksija

## 1. Ekranēšana, ko es vairs neuztveru kā pašsaprotamu

8. nedēļā React ekranēšana bija vienkārši "tā jau ir". Šonedēļ ierakstīju projekta aprakstā `<img src="x" onerror="alert('XSS')">` un pārliecinājos: `alert` neparādījās, DOM nebija `<img>`, bet `<p>` bija redzams kā `&lt;img …&gt;`. Pēc tam uz laiku nomainīju rindu uz `dangerouslySetInnerHTML` — tas pats apraksts uzreiz izraisīja `alert('XSS')`, un tas atkārtojās pēc pārlādēšanas, jo apraksts glabājas `localStorage` ar atslēgu `campusflow.week09.localProjects`. Tas bija pirmais brīdis, kad "datu saglabāšana" un "drošība" man savienojās vienā ķēdē: kļūdaini saglabāts teksts tiek atkal ielikts lapā pēc katras pārlādēšanas.

Vēl izmēģināju `<script>alert('script')</script>` — ar `dangerouslySetInnerHTML` tas **neizpildījās**, bet `<b>Bold</b>` kļuva par īstu elementu. Secinājums: "script netiek izpildīts" vēl nav drošības pierādījums; pietiek ar vienu `<img onerror>`, lai iegūtu JavaScript izpildi.

## 2. Kāpēc mans formāts ir tikai `**treknraksts**`

Pasūtītājs gribēja treknrakstu. Ātrais ceļš — atļaut HTML — izrādījās tieši tas caurums, kuru tikko biju demonstrējis. Tāpēc uzrakstīju `renderRichText`: sadalu tekstu ar `\n`, katru rindu ar `**`, nepāra daļas ieliku `<strong>`, pārējās paliku kā parasts React teksts. `<br>` rodas no mana elementa, ne no lietotāja HTML. Testā `shows HTML from the user as text, not as elements` pārbauda, ka `<img>` DOM vispār nav; kad īslaicīgi aizstāju funkciju ar `dangerouslySetInnerHTML`, krita 4 no 5 testiem. Tas mani pārliecināja, ka tests nav tikai "zaļš kvadrātiņš" — tas tieši sargā izvēlēto drošo pieeju.

Apzināti neveidoju pilnu markdown parseri. Nepāra `**` padara pēdējo daļu treknu (`"a **b"` → `b` treknrakstā); tas ir dokumentēts un pieņemami, jo mērķis bija tikai drošs minimāls formatējums, nevis visu markdown atbalsts. Jo mazāk noteikumu, jo mazāk vietu kļūdai.

## 3. CSP: divi izmēģinājumi, kas mainīja izpratni

Lai gan React nu jau ekranē, CSP ir otrā aizsardzības līnija. Galveni lieku `vite.config.ts` caur `preview.headers`, ne `<meta>`: izstrādes serveris ievieto inline skriptus un stilus, un stingra CSP tur salautu Vite darbu. Pārbaudīju Dokumenta atbildi `npm run preview` — tur galvene ir, visi maršruti strādā, konsolē nav kļūdu; savukārt `npm run dev` atbildē tās nav.

Pirmais izmēģinājums: ar pagaidu `dangerouslySetInnerHTML` un `<img onerror="alert('XSS')">` uz gatavās lapas `alert` **neizpildījās**. Konsolē bija skaidrs ziņojums, ka inline notikumu apstrādātājs pārkāpj `script-src 'self'`. Otrais izmēģinājums: izņēmu `https://api.open-meteo.com` no `connect-src` — kartīte kļuva *Weather unavailable*, konsolē parādījās bloķēts `fetch`, un tīkla cilnē pieprasījums vispār neaizgāja. Tātad CSP nav tikai "garš teksts konfigurācijā": tā tieši izslēdz gan inline kodu, gan neparedzētus savienojumus. Abas pagaidu izmaiņas atjaunoju un nekommitēju.

## 4. Atkarību audits

Pirms eksperimenta `npm audit` rādīja 0 ievainojamību. Instalēju `lodash@4.17.20` un auds uzreiz ziņoja **1 high**: četras dažādas problēmas — *Command Injection*, *ReDoS*, koda injekcija caur `_.template` un prototipa piesārņojums. `npm audit fix --dry-run` parādīja, ka labojums ir 4.18.1; pēc instalēšanas auds bija tīrs. Pēc tam pakotni izņēmu atpakaļ, un projekts palika bez lodash. Neizmantoju `--force`: tas var uzkraut jaunu galveno versiju un salauzt būvējumu. CI solim izvēlējos `--audit-level=high` — lai mazs padoms no kādas attālas `devDependencies` pakotnes nepadara katru push sarkanu, bet high joprojām aptur izlaidi.

## 5. Tokena un CSRF lēmums

Ar ievainojamo kodu izmēģināju `<img src="x" onerror="alert(localStorage.getItem('campusflow.week09.localProjects'))">`. `alert` parādīja visu saglabāto projektu masīvu. Ja tur glabātos pieteikšanās tokens, XSS to iegūtu bez jebkādas piekļuves serverim. Tāpēc savā lēmumā `SECURITY.md` izvēlējos sīkfailu ar `HttpOnly; Secure; SameSite=Lax`: JavaScript to neredz, pārlūks pats pievieno pieprasījumiem, un `Secure` liek izmantot HTTPS.

Tomēr sīkfails vien nav pietiekams — no citas vietnes var panākt, ka pārlūks nosūta pieprasījumu ar manu sīkfailu. Tā ir CSRF. `SameSite=Lax` aptur lielāko daļu šādu gadījumu, bet datus mainošiem pieprasījumiem es papildus prasītu CSRF tokenu un `Origin` pārbaudi. Ja CampusFlow vairs nebūtu jāatver no ārējām saitēm, izvēlētos `Strict`. Šis lēmums ir plāns nākotnei — šonedēļ pieteikšanās vēl nav, tāpēc to neieviešu kodā.

## 6. Kas mainījās manā darbā kopumā

8. nedēļā es pārbaudīju, ka tests pamanīs salauztu kodu. 9. nedēļā pārbaudīju, ka **uzbrukums netiek izpildīts** — ne caur React, ne caur CSP, ne caur atkarībām. Galvenā atšķirība: drošību nevar pierādīt ar vienu zaļu komandu. Jāredz gan `alert`, gan konsoles ziņojums, gan tīkla pieprasījums, gan audita izvade. Gala pārbaudē `npm run lint`, `npm run build`, `npm test` (40 testi 7 failos) un `npm audit` visi ir tīri; visi izmēģinājumi atjaunoti un `git status` ir tīrs.
