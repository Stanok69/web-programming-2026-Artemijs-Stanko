# CampusFlow — drošības audits (9. nedēļa)

## 1. Audita tabula

| Apdraudējums | Kur CampusFlow | Kas to aptur | Pārbaudīts ar |
|---|---|---|---|
| XSS caur projekta aprakstu | `ProjectDetailsPage.tsx`, `localStorage` (atslēga `campusflow.week09.localProjects`) | React ekranēšana, `renderRichText`, CSP | `src/richText.test.tsx`, 3.1. un 4.2.1. izmēģinājums |
| Formatējums ar `dangerouslySetInnerHTML` | turpat | gala kodā aizliegts; atļauts tikai `**treknraksts**` un jauna rinda | avota meklēšana mapē `src`, 3.2. un 4.2.1. izmēģinājums |
| Sveša skripta vai stila ielāde | `index.html`, visi maršruti | CSP `script-src 'self'`, `style-src 'self'`, `default-src 'self'` | CSP galvene `npm run preview`, konsoles pārbaude |
| Datu nosūtīšana uz svešu serveri | `src/api.ts`, laikapstākļu pieprasījums | CSP `connect-src 'self' https://api.open-meteo.com` | 4.2.2. izmēģinājums: pieprasījums bloķēts |
| Ievainojamas atkarības | `node_modules`, `package-lock.json` | `npm audit` lokāli un GitHub Actions solis *Audit dependencies* | audita izvade, Actions žurnāls |
| Clickjacking (ielikšana svešā `<iframe>`) | visa lapa | CSP `frame-ancestors 'none'` | CSP galvene |
| Pieteikšanās tokena nozagšana (nākotnē) | plānots pieteikšanās mehānisms | `HttpOnly; Secure; SameSite` sīkfails, ne `localStorage`; CSP kā XSS aizsardzība | 3.2. izmēģinājums ar `alert(localStorage...)` |
| CSRF (nākotnē) | plānotie pieprasījumi, kas maina datus | `SameSite` + CSRF tokens + `Origin` pārbaude | OWASP CSRF Cheat Sheet, 6. sadaļas lēmums |

## 2. Content Security Policy

CSP tiek pievienota kā **servera atbildes galvene** tikai `vite preview` (`preview.headers`). Tā nav `<meta>` tagā un nav izstrādes serverim — `npm run dev` Vite ievieto savus iebūvētos skriptus, tāpēc stingra CSP tur traucētu darbu.

| Direktīva | Nozīme |
|---|---|
| `default-src 'self'` | Visiem resursu veidiem, kam nav savas direktīvas, atļauts tikai tas pats avots. |
| `script-src 'self'` | Tikai paša lapas skripti. Nav `'unsafe-inline'` un `'unsafe-eval'`, tāpēc inline notikumu apstrādātāji (`onerror`) neizpildās. |
| `style-src 'self'` | Tikai savas stils (būvējuma CSS). Nav ārējo stilu vai inline `style`. |
| `img-src 'self' data:` | Attēli no paša avota un `data:` URI; attāli attēli tiek bloķēti. |
| `connect-src 'self' https://api.open-meteo.com` | `fetch` drīkst iet tikai uz paša avota JSON un Open-Meteo API. |
| `object-src 'none'` | Neļaut `<object>`, `<embed>` un `<applet>` (novecojuši spraudņu vektori). |
| `base-uri 'self'` | Neļaut ievietot svešu `<base>`, kas mainītu visu relatīvo adrešu bāzi. |
| `form-action 'self'` | Formas drīkst nosūtīt tikai uz paša avotu. |
| `frame-ancestors 'none'` | Lapa nedrīkst tikt ievietota nevienā `<iframe>` (aizsardzība pret clickjacking). |

Pārbaudīts: dokumenta atbildē ir šī galvene, visas lapas (Dashboard, Projects, projekta lapa, Deadlines, 404) strādā, laikapstākļi ielādējas, konsolē nav CSP kļūdu.

Izmēģinājumi, kas pierāda aizsardzību:

- ar `dangerouslySetInnerHTML` un `<img onerror="alert('XSS')">` `alert` **neizpildījās**; konsolē bija ziņojums, ka inline event handler pārkāpj `script-src 'self'`;
- izņemot `https://api.open-meteo.com` no `connect-src`, kartīte rādīja *Weather unavailable*, pieprasījums tika bloķēts un konsolē bija CSP pārkāpums;
- `npm run dev` dokumenta atbildē CSP **nav**.

## 3. Atkarības

- Pirms izmēģinājuma: `npm audit` → **0 ievainojamību** pašreizējās `dependencies` un `devDependencies`.
- `npm install lodash@4.17.20` + `npm audit` → **1 high**: *Command Injection*, *ReDoS*, koda injekcija caur `_.template` un prototipa piesārņojums (`_.unset`, `_.omit`, `_.pullAt`). Audit ieteica jaunāku versiju; pārbaudīju, ka `lodash@4.18.1` dod 0 ievainojamību. Pēc tam `npm uninstall lodash` un atkal `npm audit` → 0.
- Neizmantoju `npm audit fix --force`: tas var uzinstalēt jaunu galveno versiju un salauzt lapu. Ja kādreiz būtu jālabo, pēc tam obligāti jādara `npm run lint`, `npm run build` un `npm test`.
- GitHub Actions solis: `npm audit --audit-level=high`. Tas krīt tikai pie **high** vai **critical**. Ar `--audit-level=low` katrs mazs padoms no attālās `devDependencies` pakotnes padarītu CI sarkanu un aizkavētu darbu, lai gan tas neietekmē lapu lietotāja pārlūkā. Pilnu auditu lokāli tomēr palaidu bez filtra.

## 4. Tokens un CSRF

**Kas ir CSRF?** Cross-Site Request Forgery: uzbrucēja lapa liek mana pārlūka nosūtīt pieprasījumu uz CampusFlow ar mana lietotāja sīkfailu. Piemēram, svešā lapā `<img src="https://campusflow.example/api/projects/delete?id=1">` — pārlūks pievieno sīkfailu un, ja lapai nav aizsardzības, projekts tiek dzēsts, lai gan es to negribēju. Riskā ir tie pieprasījumi, kas **maina** datus.

**`SameSite`:**

- `Lax`: sīkfails tiek sūtīts uz pašu vietni un vēl ar drošu augšlīmeņa pāreju no citas vietnes (piem., lietotājs noklikšķina uz saites ar GET). To pašu vietni šķērsojošs POST no svešas lapas, `<iframe>` vai `fetch` sīkfailu nesaņem.
- `Strict`: sīkfails tiek sūtīts **tikai** tajā pašā vietnē. Pārejot no ārējas saites, lietotājs var šķist nepieteicies. Drošāk, bet var pārtraukt parastu atgriešanos pa saitei.

**Mans lēmums CampusFlow:** kad būs pieteikšanās, glabātu tokenu **sīkfailā ar `HttpOnly; Secure; SameSite=Lax`**, ne `localStorage`. 3.2. izmēģinājumā ar ievainojamo kodu `alert(localStorage.getItem('campusflow.week09.localProjects'))` parādīja visu saturu — ja tur būtu tokens, XSS to nozagtu. `HttpOnly` nozīmē, ka JavaScript to nevar nolasīt ne caur `document.cookie`, ne caur XSS; pārlūks pats pievieno sīkfailu pieprasījumiem. `Secure` liek to sūtīt tikai caur HTTPS.

Papildus pieliktu **CSRF tokenu** katram datus mainošam pieprasījumam (serveris pārbauda, ka pieprasījumā ir gan sīkfails, gan atsevišķs tokens) un pārbaudītu `Origin`/`Referer` galvenes. Ja CampusFlow vairs nebūtu jāatver no ārējām saitēm, izvēlētos `SameSite=Strict`. CSP (`script-src 'self'`) šeit ir otrā aizsardzība pret pašu XSS, kas mēģinātu nozagto tokenu izmantot.
