# CampusFlow — 7. nedēļa: React ielādē datus pats

7. nedēļas versija balstās uz `week06-router`. Lapa izskatās un strādā tāpat, bet datu
ielāde ir pārcelta no `main.tsx` uz React komponentēm. `main.tsx` vairs nezina ne par
kādu API — tas tikai vienreiz uzzīmē lietotni.

## Tehnoloģijas

- Vite, React 19, TypeScript (`strict`), Tailwind CSS 4, Oxlint
- React Router 8 (`react-router`, ne `react-router-dom`)
- Open-Meteo laikapstākļu API

Jaunas pakotnes šonedēļ nav vajadzīgas.

## Palaišana

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

## Struktūra

```text
week07-react-data/
├── public/api/projects.json       # 4 projekti; termiņi 2026.12–2027.01
├── public/api/deadlines.json      # 5 termiņi 2026.12.01–2026.12.23
├── src/
│   ├── main.tsx                   # tikai viens root.render
│   ├── App.tsx                    # useFetch(fetchProjects), useFetch(fetchDeadlines), Routes
│   ├── api.ts                     # getJson(url, signal), fetch* (signal)
│   ├── hooks/
│   │   ├── useFetch.ts            # useEffect + AbortController + attempt + retry
│   │   └── useLocalStorage.ts     # bez useEffect (kā 6. nedēļā)
│   ├── components/
│   │   ├── Layout.tsx             # useEffect ar pathname: scrollTo(..., "instant")
│   │   ├── WeatherCard.tsx        # useFetch(fetchWeather) pats
│   │   └── pārējie 6. nedēļas komponenti
│   ├── pages/                     # Dashboard, Projects, ProjectDetails, Deadlines, 404
│   ├── types.ts un guards.ts      # nemainīti no week06-router
│   └── format.ts, projectStyles.ts, validation.ts, weather.ts
├── AI_USAGE.md
└── REFLECTION.md
```

## Datu plūsma

1. `App` izsauc `useFetch(fetchProjects)` un `useFetch(fetchDeadlines)`. Hook tur
   `LoadState<T>` un `attempt`. Kad datos notiek izmaiņa, React pārzīmē komponentes pats —
   `root.render` vairs netiek saukts atkārtoti.
2. `WeatherCard` izsauc `useFetch(fetchWeather)` sevī. Tāpēc laikapstākļi ielādējas katru
   reizi, kad tiek atvērts Dashboard, un tiek atcelti, ja lietotājs aiziet, kamēr tie vēl
   ielādējas. Projekti un termiņi dzīvo `App`, tāpēc tie ielādējas tikai vienreiz.
3. `retry()` uzreiz ieliek `loading` un palielina `attempt`; efekts ar atkarību
   `[fetcher, attempt]` sākas no jauna. Tiek ielādēti tikai tie dati, kuriem lietotājs
   nospieda *Try again*.
4. `useLocalStorage<Project[]>("campusflow.week07.localProjects", [], isProjectList)` glabā
   pievienotos projektus; `withLocalProjects()` tos apvieno ar API projektiem.

## AbortSignal un tīrīšana

`api.ts` funkcēm ir viens arguments — `AbortSignal`:

```ts
const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(8000)]);
const response = await fetch(url, { signal: requestSignal });
```

Pieprasījums apstājas, ja komponente pazūd **vai** ja serveris neatbild 8 sekundēs.
`useFetch` tīrīšanā izsauc `controller.abort()`. Atcelts pieprasījums nav kļūda:
`if (!controller.signal.aborted)` neļauj parādīties *Could not load data* pēc aiziešanas
no lapas.

Dev režīmā `StrictMode` apzināti palaiž efektu divreiz: pirmais pieprasījums tiek atcelts
(*canceled*), otrs pabeidzas. `npm run preview` (ražošanas būvējums) dara vienu pieprasījumu.

## Ritinājums

`Layout` lieto `useLocation()` un efektu ar atkarību `pathname`:

```ts
window.scrollTo({ top: 0, left: 0, behavior: "instant" });
```

`behavior: "instant"` ir nepieciešams, jo `index.css` ir `scroll-behavior: smooth` — ar
`auto` lapa uz augšu "aizbrauktu". Enkurs `#resources` joprojām strādā, jo mainās tikai
`hash`, ne `pathname`.

## Izmēģinājumi (pēc veikšanas atjaunoti)

1. Ar `console.log` efektā dev režīmā redzams `effect start`, `cleanup`, `effect start`;
   divi `deadlines.json`, pirmais atcelts. Preview režīmā — viens pieprasījums.
2. Bez atkarību masīva lapa palika ielādes stāvoklī, *Network* saraksts pieauga ar desmitiem
   atkārtotu pieprasījumu sekundē; konsole klusēja, `npm run lint` brīdināja par neizmantotu
   `attempt`.
3. `useFetch((signal) => fetchProjects(signal))` komponentes iekšā dev jaunu funkciju katrā
   zīmēšanā — atkal atkārtoti `projects.json` pieprasījumi. `npm run build` un `npm run lint`
   to neatrada.
4. Ar `setTimeout(3000)` laikapstākļos, aizejot no Dashboard, pieprasījums tika atcelts;
   atgriežoties kartīte rādīja *Loading weather…* un pēc tam datus, bez kļūdas konsolē.

## Pārbaude

- `npm run build` un `npm run lint` — bez kļūdām un brīdinājumiem.
- Dev režīmā `/`: `projects.json`, `deadlines.json` un `forecast` katrs divreiz, pirmais
  atcelts; preview režīmā — katrs vienreiz.
- Navigācijā starp lapām projekti un termiņi vairs netiek ielādēti; `forecast` parādās
  katru reizi, kad atver Dashboard.
- *Try again* pēc bloķēta `deadlines.json`: *Loading deadlines…* → saraksts, atkārtoti ielādēts
  tikai `deadlines.json`.
- Ar `setTimeout` projektu ielādē `/projects/p-responsive-portfolio` vispirms rāda
  *Loading project…*, nekad *Project not found*.
- 390 px logā *See all* un *Open project* atver lapu no augšas (`scrollY = 0`); *Open
  resources* joprojām ritina līdz `#resources`.
- Saglabāti arī visi 6. nedēļas gadījumi: maršruti, filtrs, forma, 404, localStorage.

## Kontrolpunktu vēsture

1. `Create week07-react-data from week06-router`
2. `Pass an AbortSignal through the API layer`
3. `Add the useFetch hook`
4. `Load data in components and simplify main.tsx`
5. `Scroll to the top on route change`
6. Dokumentācija

## Autors

Artemijs Stanko
