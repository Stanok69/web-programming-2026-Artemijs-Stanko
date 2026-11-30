# Mākslīgā intelekta izmantošana

**Vārds, uzvārds:** Artemijs Stanko  
**Izmantotie MI rīki:** OpenCode (Big Pickle aģents) un ChatGPT

## Kam izmantoju MI

- `useFetch` hook struktūras plānošanai: `LoadState<T>`, `attempt`, `AbortController`, tīrīšana
  un `retry`.
- `AbortSignal.any([...])` pievienošanai `api.ts` funkcēm, lai apvienotu komponentes atcelšanu
  un 8 sekunžu noildzi.
- `main.tsx` vienkāršošanai līdz vienam `root.render`, datu ielādes pārcelšanai uz `App` un
  `WeatherCard`.
- `Layout` ritinājuma efektam ar `pathname` atkarību un `behavior: "instant"`.
- Eksperimentu plānošanai un rezultātu interpretācijai, kā arī dokumentācijas melnrakstiem.

## Kuru kodu būtiskā apjomā ģenerēja MI

- `src/hooks/useFetch.ts` (pilns fails).
- Izmaiņas `src/api.ts` (tikai `signal` arguments un `AbortSignal.any`).
- Izmaiņas `src/App.tsx`, `src/main.tsx`, `src/components/WeatherCard.tsx`,
  `src/components/Layout.tsx`, `src/pages/DashboardPage.tsx`.
- `README.md`, `AI_USAGE.md` un `REFLECTION.md` melnraksti.

## Ko pārbaudīju un pārveidoju pats

- Pārliecinājos, ka `src/types.ts` un `src/guards.ts` nav mainīti un ka `api.ts` satur tikai
  4. sadaļā aprakstītās izmaiņas (visi pagaidu `setTimeout` un citi eksperimenti izņemti).
- Pārbaudīju, ka `useEffect` ir tikai `useFetch.ts` un `Layout.tsx`, bet `useLocalStorage`
  palika bez efekta.
- Pārbaudīju, ka `fetcher` ir tieši funkcija no `api.ts`, nevis iekšēja funkcija komponentē.
- Palaidu `npm run build` un `npm run lint` pēc katra kontrolpunkta un pārliecinājos, ka pēdējā
  reizē nav ne kļūdu, ne brīdinājumu.

## Viens MI ieteikums, kuru noraidīju

MI ieteica `useFetch` efektā pašā sākumā ielikt `setState({ status: "loading" })`, lai
"vienmēr būtu droši". Noraidīju, jo linteris brīdina par sinhronu `setState` efektā, un
uzdevumā noteikts ielādi uzrādīt `retry()` funkcijā. Tāpat neinstalēju TanStack Query/SWR —
šonedēļ mērķis ir izprast, kā ielāde darbojas iekšā.

## Ko pārbaudīju pats, neuzticoties MI atbildei

Dev režīmā ar konsoles logiem redzēju `effect start` → `cleanup` → `effect start` un divus
`deadlines.json`, no kuriem pirmais bija atcelts; preview režīmā bija tikai viens pieprasījums.
Bez atkarību masīva un ar iekšēju `fetcher` funcion *Network* sarakstā sākās atkārtoti
pieprasījumi, lai gan `npm run build` un `npm run lint` klusēja. Ar `setTimeout` pārbaudīju,
ka aiziešana no Dashboard atceļ laikapstākļu pieprasījumu un ka atgriešanās nerāda kļūdu.
