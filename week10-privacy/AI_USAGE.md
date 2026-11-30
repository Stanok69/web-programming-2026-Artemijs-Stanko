# Mākslīgā intelekta izmantošana

**Vārds, uzvārds:** Artemijs Stanko  
**Izmantotie MI rīki:** OpenCode (Big Pickle aģents) un ChatGPT

## Kam izmantoju MI

- Datu inventāra plānošanai: kādas atslēgas meklēt avota kodā un kādas galvenes nosūta Open-Meteo pieprasījums (`Referer`, `User-Agent`, `Accept-Language`, IP).
- `WeatherCard` pārrakstīšanai divās komponentēs, lai `useFetch` neatrastos pēc `return` un pirms piekrišanas nebūtu neviens pieprasījums.
- `privacy.ts` funkcionalitātes un `privacy.test.ts` / `WeatherCard.test.tsx` testu plānošanai.
- `PrivacyPage` struktūrai un divsoļu dzēšanas loģikai, kā arī `PRIVACY.md` četru sadaļu un VDAR principu tabulas melnrakstam.
- Dokumentācijas melnrakstiem un izmēģinājumu rezultātu apkopošanai.

## Kuru kodu būtiskā apjomā ģenerēja MI

- `src/privacy.ts` un `src/privacy.test.ts` (pilni faili pēc uzdevuma parauga).
- `src/components/WeatherCard.tsx`, `src/components/WeatherCard.test.tsx`, `src/pages/PrivacyPage.tsx`.
- Izmaiņas `src/App.tsx`, `src/guards.ts`, `src/components/StatCard.tsx`, `src/components/Footer.tsx`, `src/components/Layout.tsx`.
- `PRIVACY.md`, `README.md`, `AI_USAGE.md` un `REFLECTION.md` melnraksti.

## Ko pārbaudīju un pārveidoju pats

- Pārlūkā ar tīru `localStorage` pārbaudīju Network cilni: pirms piekrišanas nav neviens `open-meteo` pieprasījums; pēc **Show weather** ir viens; pēc **Turn off** atkal nav.
- Starpspiedzot `URL.createObjectURL`, izlasīju lejupielādēto JSON un pārliecinājos, ka tur ir veco nedēļu atslēgas, projekts un piekrišana, bet nav `other-app.token`.
- Pēc divsoļu dzēšanas pārbaudīju `Object.keys(localStorage)` — palika tikai `other-app.token`.
- Salauzu trīs vietas pēc kārtas: hook pēc `return` (oxlint kļūda), dzēšana cilpas laikā (krita viens privacy tests), piekrišanas vārtu noņemšana (krita abi WeatherCard testi). Visas izmaiņas atjaunoju.
- Apmainīju dzēšanas secību un redzēju, ka atkal parādās `campusflow.week10.localProjects = []`; atjaunoju pareizo secību.
- Palaidu `npm run lint`, `npm run build`, `npm test` un `npm audit`; pārbaudīju arī `npm run preview` ar 9. nedēļas CSP — konsolē nav kļūdu.

## MI ieteikumi, kurus noraidīju

- **`localStorage.clear()` dzēšanai.** Tas izdzēstu arī `other-app.token` un jebkuras citas lietotnes datus uz tās pašas adreses. Izmantoju `deleteMyData` ar prefiksa filtru.
- **`navigator.geolocation` laikapstākļiem.** Rīgas koordinātas jau ir fiksētas; precīza atrašanās vieta būtu lieka un pretrunā datu minimizēšanai.
- **`useEffect`, lai sinhronizētu piekrišanu.** `useLocalStorage` jau saglabā vērtību; papildu efekts būtu lieks, un šonedēļ `useEffect` atļauts tikai `useFetch.ts` un `Layout.tsx`.
- **`window.confirm` apstiprinājumam.** Tā vietā izveidoju divus soļus ar `useState`, lai lapas izskats būtu vienāds un tests varētu atrast pogas pēc teksta.
- **Gatavs privātuma politikas teksts ar „e-pasta vākšanu” un „analītikas sīkfailiem”.** CampusFlow to nedara, tāpēc šāds teksts būtu nepatiess. Uzrakstīju paziņojumu par konkrēti šo lietotni.
- **CDN sīkfailu baneris.** Tas būtu trešās puses skripts, kuru CSP arī bloķētu.

## Ko pārbaudīju pats, neuzticoties MI atbildei

MI solīja, ka „pēc dzēšanas viss būs tukšs”. Praksē, apmainot divas rindas vietām, `useLocalStorage` atkal ierakstīja `[]` — tas bija redzams tikai `Application` cilnē, nevis lapā. Tāpat MI ieteica `fetch` turēt vienā komponentē ar `if`; oxlint uzreiz parādīja `rules-of-hooks`. Šie divi novērojumi mainīja gan kodu, gan to, kā es pārbaudu apgalvojumus: nepietiek ar zaļu ziņojumu uz ekrāna, jāskatās arī pati krātuve un lintera izvade.
