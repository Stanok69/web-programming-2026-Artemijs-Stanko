# CampusFlow — 10. nedēļa: privātums pēc dizaina

10. nedēļas versija balstās uz `week09-security`. Lapa izskatās tāpat, bet laikapstākļi vairs netiek ielādēti bez lietotāja piekrišanas, ir jauna lapa `/privacy` ar datu eksportu un dzēšanu, un izveidots `PRIVACY.md`.

## Tehnoloģijas

- Vite, React 19, TypeScript (`strict`), Tailwind CSS 4, Oxlint
- React Router 8, Vitest 4 + jsdom 27, Testing Library
- 9. nedēļas CSP joprojām darbojas `vite preview`; `npm audit` ir gan lokāli, gan CI

## Palaišana

```bash
npm install
npm run dev          # izstrādes serveris
npm run lint
npm run build
npm test
npm audit
npm run preview      # gatavā lapa ar CSP
```

## Struktūra

```text
week10-privacy/
├── PRIVACY.md                  # datu inventārs, ko nevācam, VDAR principi, vecās atslēgas
├── src/
│   ├── privacy.ts              # campusFlowKeys, listStoredData, exportMyData, deleteMyData, downloadJson
│   ├── privacy.test.ts         # 6 testi
│   ├── components/
│   │   ├── WeatherCard.tsx     # piekrišanas vārti + LiveWeather ar useFetch
│   │   ├── WeatherCard.test.tsx # 2 testi: bez piekrišanas nav fetch; pēc klikšķa ir
│   │   ├── StatCard.tsx        # papildus children (poga)
│   │   └── Footer.tsx          # saite uz /privacy
│   ├── pages/PrivacyPage.tsx   # paziņojums, atslēgu saraksts, eksports, divsoļu dzēšana
│   ├── guards.ts               # + isBoolean
│   └── pārējie 9. nedēļas faili
├── public/api/*.json
├── AI_USAGE.md
└── REFLECTION.md
```

## Privātums pēc noklusējuma

`WeatherCard` ir sadalīts divās komponentēs. Ārējā lasa piekrišanu ar `useLocalStorage<boolean>("campusflow.week10.weatherConsent", false, isBoolean)` un, ja tās nav, atgriež `StatCard` ar pogu **Show weather**. Iekšējā `LiveWeather` izsauc `useFetch(fetchWeather)` — tā parādās tikai pēc piekrišanas. Tādējādi `fetch` nav ne izsaukts pirms `return`, ne nosacījuma iekšā.

Pārbaudīts pārlūkā: ar tīru `localStorage` Network cilnē nav neviena pieprasījuma uz `open-meteo`; pēc **Show weather** parādās viens pieprasījums; pēc pārlādēšanas izvēle saglabājas; pēc **Turn off** un pārlādēšanas atkal nav pieprasījumu.

## Datu lapa `/privacy`

- Paziņojums cilvēku valodā: kas glabājas, kur, kāpēc, cik ilgi un kam tiek nosūtīts.
- Saraksts no `listStoredData(localStorage)`: visas `campusflow.` atslēgas, arī no vecajām nedēļām, un izmērs baitos. Ja nav nekas — *Nothing is stored.*
- **Export my data** → `campusflow-data.json`, kurā ir `app`, `exportedAt` un visu atslēgu saturs (bojāts JSON tiek atgriezts kā teksts).
- **Delete my data** → otrs klikšķis **Yes, delete everything**; pirms tā parādās brīdinājums un ir arī **Cancel**.
- Kājenē katrā lapā ir saite **Privacy**; lapas virsraksts ir `Your data · CampusFlow`.

Dzēšanas secība `App.tsx`: vispirms `setLocalProjects([])`, pēc tam `deleteMyData(localStorage)`. `deleteMyData` dzēš tikai atslēgas ar prefiksu `campusflow.` — citu lietotņu dati uz tās pašas adreses paliek.

## Testi

| Fails | Testu | Ko pārbauda |
|---|---:|---|
| `privacy.test.ts` | 6 | atslēgu atlase (arī vecās), dzēšana, eksports bez citu lietotņu datiem, `exportedAt`, bojāts JSON, UTF-8 baiti |
| `WeatherCard.test.tsx` | 2 | pirms piekrišanas `fetch` nav izsaukts; pēc **Show weather** ir izsaukts un piekrišana saglabāta |
| pārējie 7. testu faili | 40 | no 9. nedēļas |

Kopā **48 testi 9 failos**. Testos nav `any`, `@ts-ignore` vai tipu pārvērstu datu caur `as`.

## Izmēģinājumi (pēc veikšanas atjaunoti, nekommitēti)

1. `useFetch(fetchWeather)` pēc `if (!consent) { return … }`: `npm run lint` deva `react-hooks(rules-of-hooks): React Hook "useFetch" is called conditionally`.
2. `deleteMyData` dzēš cilpas laikā: krita tests *deletes CampusFlow data and leaves other apps alone* — palika `campusflow.week05.localProjects`, jo indeksi nobīdījās.
3. `if (!consent)` nomainīts uz `if (false)`: krita abi `WeatherCard` testi — nebija pogas **Show weather** un pieprasījums notika uzreiz.
4. Apmaiņa dzēšanas secībā: pēc *Delete my data* `localStorage` palika `campusflow.week10.localProjects` ar vērtību `[]`, lai gan lapā bija ziņa par izdzēšanu.
5. Ar `npm run preview` un 9. nedēļas CSP eksports, dzēšana un laikapstākļi strādā; konsolē nav CSP kļūdu; dokumenta atbildē ir CSP galvene.
6. Eksporta saturs pārbaudīts ar `URL.createObjectURL` starpspiežu: JSON satur Rīgas projektu, veco nedēļu atslēgas un piekrišanu, bet ne `other-app.token`.

## Pārbaude

- `npm run lint`, `npm run build`, `npm test` un `npm audit` — bez kļūdām; 48/48 testi zaļi, 0 ievainojamību.
- 9. nedēļas pārbaudes iziet: drošs `renderRichText`, CSP, Actions audita solis.
- Mapē `src` nav `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` vai `navigator.geolocation`. Lietotnes kodā `localStorage` tiek lietots tikai `useLocalStorage.ts` un `privacy.ts`; `localStorage.clear()` ir vienīgi testu sagatavošanā, lai katrs tests sāktu ar tīru vidi.

## Kontrolpunktu vēsture

1. `Create week10-privacy from week09-security`
2. `Load weather only after consent`
3. `Add privacy helpers with tests`
4. `Add privacy page with export and delete`
5. `Link privacy notice in the footer`
6. `Write PRIVACY.md`
7. Dokumentācija

## Autors

Artemijs Stanko
