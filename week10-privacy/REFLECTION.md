# Individuālā refleksija

## 1. Inventārs pirms jebkādām izmaiņām

Uzdevums lika vispirms saskaitīt, nevis uzreiz dzēst. DevTools `Local Storage` cilnē uz `localhost:5173` sākumā bija tukšs — izstrādes laikā nedēļas bija atvērtas uz dažādiem portiem. Tāpēc atvēru avota kodu un atradu atslēgas `campusflow.week05…week09.localProjects` un `campusflow.week09.weatherConsent`, pēc tam ievietoju tās pārlūkā, lai redzētu, kā tās parādīsies eksportā un sarakstā. Tas bija noderīgi: vairs nebija „kaut kādi veci dati”, bet konkrēts saraksts ar desmit nedēļu atslēgām un vienu ārēju pieprasījumu.

Network cilnē pārbaudīju arī laikapstākļu pieprasījumu. Uz `api.open-meteo.com` bez manas ziņas aizgāja `Referer` ar mana lapas adresi, `User-Agent` ar operētājsistēmu un pārlūku, `Accept-Language: ru`, kā arī IP adrese — pat ja tā nav atsevišķā galvenē. Koordinātas `56.95, 24.11` ir Rīgas centrs, nevis mana atrašanās vieta. 9. nedēļā es par to vispār nedomāju; atverot Dashboard, pieprasījums vienkārši notika.

## 2. Piekrišana mainīja nevis nosacījumu, bet komponenšu struktūru

Sākumā gribēju ielikt `if (!consent) return …` turpat, kur jau bija `useFetch(fetchWeather)`. Oxlint uzreiz pateica, ka hooks tiek izsaukts nosacīti: `React Hook "useFetch" is called conditionally`. Tas man atgādināja 7. nedēļas noteikumu — hooku secība ir fiksēta. Tāpēc sadalīju `WeatherCard` divās daļās: vecākie lasa piekrišanu un izlemj, kuru komponenti rādīt; `LiveWeather` parādās tikai tad, kad piekrišana ir, un tikai tur dzīvo `useFetch`. Tagad nav ne viena ceļa, kā pieprasījums var notikt pirms lietotāja klikšķa. Pārbaudīju gan ar testu ar `vi.spyOn(fetch)`, gan ar Network cilni tīrā pārlūkā.

Pats pievienoju arī negatīvo eksperimentu: nomainīju `if (!consent)` uz `if (false)`. Krita abi jaunie testi — nebija pogas **Show weather** un pieprasījums tika izsaukts uzreiz. Tas pierāda, ka testi sargā tieši piekrišanas vārtus, ne tikai pogas esamību.

## 3. Kāpēc dzēšana bija jāpārbauda divreiz

`deleteMyData` varēja būt vienkāršs cikls pāri `storage.length`, bet tad pēc `removeItem` indeksi nobīdās. Eksperiments to parādīja ļoti skaidri: krita tieši tests *deletes CampusFlow data and leaves other apps alone*, un atlikušā atslēga bija `campusflow.week05.localProjects`. Tāpēc vispirms savācam visas atslēgas masīvā un tikai tad dzēšam.

Otrais pārsteigums bija lielāks. Apmainīju vietām divas rindas `App.tsx`: vispirms dzēstu visu, pēc tam `setLocalProjects([])`. Lapā parādījās ziņa „deleted” un saraksts bija tukšs, bet `Application` cilnē atkal bija `campusflow.week10.localProjects` ar vērtību `[]` — pats `useLocalStorage` bija to ierakstījis no jauna. Secība ir daļa no funkcionalitātes, nevis stilistika. Pareizais ceļš: vispirms notīrīt stāvokli, pēc tam dzēst krātuvi.

## 4. Eksports kā pārbaudāms fails, nevis pogas efekts

Man nepietika ar to, ka poga parāda „Your file has been downloaded.”. Ar `URL.createObjectURL` starpspiežu izlasīju pašu Blob saturu: tur bija projekts ar `**bold**` aprakstu, visas veco nedēļu atslēgas, piekrišana un `exportedAt`, bet nebija `other-app.token`. Bojāts JSON (`"{oops"`) eksportā palika kā teksts un nemeta kļūdu — tas ir svarīgi, jo lietotājs nedrīkst zaudēt datus tikai tāpēc, ka kādā atslēgā ir kļūdaina vērtība.

Divsoļu dzēšana arī šķita „par daudz klikšķu”, līdz pārbaudīju, kas notiek pēc pirmā: nekas netiek dzēsts, parādās skaidrs brīdinājums un ir **Cancel**. Tas ir tieši tas, ko privātuma gadījumā vēlos — nejaušs klikšķis nedzēš visu.

## 5. VDAR nav tikai garš dokuments

`PRIVACY.md` rakstīju, katram principam piesaistot konkrētu vietu kodā. Datu minimizēšana (5. pants) ir fiksētās Rīgas koordinātas un geolokācijas trūkums. Aizsardzība pēc noklusējuma (25. pants) ir izslēgti laikapstākļi un divu komponenšu `WeatherCard`. Piekļuves tiesības (15. pants) ir atslēgu saraksts, dzēšanas tiesības (17. pants) ir divsoļu dzēšana, pārnesamība (20. pants) ir JSON eksports. Kad principi ir saistīti ar konkrētām rindām, paziņojums vairs nav vispārīgs teksts, kuru varētu kopēt jebkurai lietotnei.

## 6. Kas palika no iepriekšējām nedēļām

Visi 40 testi joprojām iziet, `renderRichText` rāda `<img onerror>` kā tekstu, CSP joprojām ir `preview.headers` bez `'unsafe-inline'`/`'unsafe-eval'`, un `npm audit` joprojām ir tīrs. Jaunā lapa arī pārbaudīta ar `npm run preview`: eksports, dzēšana un laikapstākļi strādāja, konsolē nebija CSP kļūdu. Galu galā `npm run lint`, `npm run build`, `npm test` (48 testi 9 failos) un `npm audit` bija tīri, un visas pagaidu izmaiņas bija atjaunotas.
