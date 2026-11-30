# CampusFlow — privātuma inventārs (10. nedēļa)

CampusFlow nav servera ar lietotāju kontiem. Dati paliek lietotāja pārlūkā, un vienīgais ārējais pieprasījums ir laikapstākļi — tagad tikai pēc piekrišanas.

> Piezīme par pārbaudi: izstrādes laikā dažādas nedēļas tika atvērtas uz dažādiem portiem, tāpēc `localhost:5173` sākotnēji bija tukšs. Atslēgas no 5.–9. nedēļas tika atrastas avota kodā (`campusflow.week05…week09.*`) un ievietotas pārlūkā, lai pārbaudītu eksportu un dzēšanu. Šis inventārs apraksta gan tās, gan šīs nedēļas atslēgas.

## 1. Datu inventārs

| Dati | Kur | Kāpēc vajag | Cik ilgi | Kas vēl redz |
|---|---|---|---|---|
| Pievienotie projekti | `localStorage` `campusflow.week10.localProjects` | lietotājs tos izveidoja forma ar `useLocalStorage` | līdz *Delete my data* | neviens — dati neatstāj pārlūku |
| Piekrišana laikapstākļiem | `localStorage` `campusflow.week10.weatherConsent` (`true`/`false`, pārbauda `isBoolean`) | atcerēties izvēli pēc pārlādēšanas | līdz *Turn off* vai *Delete my data* | neviens |
| Projekti no 5., 6., 7., 8. nedēļas | `campusflow.week05.localProjects` … `campusflow.week08.localProjects` | veco versiju atstāti ieraksti; šī nedēļa tos vairs nelieto | līdz *Delete my data* | neviens |
| Piekrišanas ieraksts no 9. nedēļas | `campusflow.week09.weatherConsent` | vecās versijas iestatījums; vairs netiek lasīts | līdz *Delete my data* | neviens |
| Laikapstākļu pieprasījums | HTTPS GET uz `https://api.open-meteo.com/v1/forecast?latitude=56.95&longitude=24.11&…` | parādīt temperatūru Rīgai | tikai pēc *Show weather* līdz *Turn off* | Open-Meteo redz pieprasījumu |
| IP adrese | tiek nosūtīta katra HTTP pieprasījuma laikā automātiski | bez tās serveris nevar atbildēt | pieprasījuma laikā | Open-Meteo un tā tīkla starpnieki |
| `Referer` (`http://localhost:5173/`), `Origin`, `User-Agent`, `Accept-Language` (`ru`), `Sec-CH-UA` | Open-Meteo pieprasījuma galvenes | pārlūks tās pievieno pats | pieprasījuma laikā | Open-Meteo |

Pirms šīs nedēļas Dashboard atvēršana uzreiz izsauca Open-Meteo — lietotājs neko neapstiprināja, un par IP adresi netika paziņots. Tagad pirms piekrišanas Network cilnē nav neviena pieprasījuma uz `open-meteo`; pēc *Show weather* parādās viens pieprasījums, pēc pārlādēšanas izvēle saglabājas, pēc *Turn off* atkal nav neviena.

## 2. Ko mēs nevācam un kāpēc

- **Precīzu atrašanās vietu (`navigator.geolocation`).** Adresē jau ir fiksētas Rīgas centra koordinātas `56.95, 24.11` — lietotāja atrašanās vieta nav vajadzīga, lai parādītu Rīgas laikapstākļus. VDAR 5. panta datu minimizēšana: vācam tikai to, kas nepieciešams.
- **E-pastu, vārdu, kontus un analītiku.** CampusFlow nav reģistrācijas, tāpēc šādu datu nav vispār. Nav arī trešo pušu analītikas skriptu, reklāmu, fontu vai ikonu no CDN — ārējs skripts būtu gan privātuma, gan CSP risks.
- **Datus „vēlāk”.** Nav servera žurnāla ar projekta saturu; viss paliek lokāli, līdz lietotājs izdzēš.

## 3. VDAR principi CampusFlow

| Princips | Kur izpilda |
|---|---|
| Datu minimizēšana (5. pants) | Nav `navigator.geolocation`, nav kontu un analītikas; laikapstākļiem izmanto fiksētas Rīgas koordinātas. |
| Glabāšanas ierobežošana (5. pants) | Projekti un piekrišana glabājas tikai pārlūkā un tikai līdz lietotājs tos dzēš; nav servera kopiju. |
| Integrētā datu aizsardzība un aizsardzība pēc noklusējuma (25. pants) | Laikapstākļi pēc noklusējuma ir izslēgti; `WeatherCard` ir divas komponentes, un `useFetch` neeksistē, kamēr nav piekrišanas. 9. nedēļas CSP joprojām ir ieslēgta. |
| Piekļuves tiesības (15. pants) | `/privacy` saraksts rāda katru `campusflow.` atslēgu un tās izmēru baitos. |
| Tiesības uz dzēšanu (17. pants) | *Delete my data* ar apstiprinājuma otro klikšķi; `deleteMyData` dzēš tikai CampusFlow atslēgas. |
| Tiesības uz datu pārnesamību (20. pants) | *Export my data* lejupielādē `campusflow-data.json` ar visām atslēgām un to saturu. |

Paziņojums cilvēku valodā atrodas lapā `/privacy`, un saite uz to ir kājenē katrā lapā.

## 4. Vecās atslēgas un dzēšana

Avota kodā atrastās vecās atslēgas: `campusflow.week05.localProjects`, `campusflow.week06.localProjects`, `campusflow.week07.localProjects`, `campusflow.week08.localProjects`, `campusflow.week09.weatherConsent`. Ne viena no tām šīs nedēļas lietotnei vairs nav vajadzīga, taču tās joprojām aizņem vietu un var saturēt lietotāja datus.

Pēc *Delete my data* → *Yes, delete everything* pārlūkā nepalika neviena `campusflow.` atslēga — ne vecā, ne jaunā, ne piekrišanas. Citu lietotņu ieraksts `other-app.token` palika neskarts, jo `deleteMyData` filtrē pēc prefiksa `campusflow.` un neizmanto `localStorage.clear()`.

Izmēģinājums apstiprināja secības nozīmi: ja vispirms izdzēš un tikai tad izsauc `setLocalProjects([])`, hook atkal ieraksta `campusflow.week10.localProjects` ar vērtību `[]` — lapā rādās „deleted”, bet atslēga paliek. Tāpēc `App.tsx` vispirms notīra stāvokli un pēc tam dzēš visu.
