# CampusFlow — 8. nedēļa: testi un CI

8. nedēļas versija balstās uz `week07-react-data`. Lapa izskatās un strādā tāpat; pievienoti automātiskie testi un GitHub Actions, kas pēc katra `git push` pārbauda lintu, būvējumu un testus.

## Tehnoloģijas

- Vite, React 19, TypeScript (`strict`), Tailwind CSS 4, Oxlint
- React Router 8 (`react-router`)
- Vitest 4 + jsdom 27, `@testing-library/react` 16, `@testing-library/user-event` 14
- GitHub Actions (`ubuntu-latest`, Node 22)

Versijas ir fiksētas: Vitest 4 un jsdom 27. Jaunākas versijas ar Node 20 nepalaiž testus (*Failed to start forks worker*).

## Palaišana

```bash
npm install
npm run dev          # lapa
npm run lint         # Oxlint
npm run build        # tsc -b && vite build (pārbauda arī testu tipus)
npm test             # visi testi vienreiz
npm run test:watch   # testi no jauna pēc katras saglabāšanas
npm run preview
```

## Struktūra

```text
week08-tests/
├── .eslintignore              # oxlint neievēro node_modules un dist (arī Linux CI)
├── .oxlintrc.json             # no 7. nedēļas
├── vite.config.ts             # defineConfig no "vitest/config", environment: "jsdom"
├── src/
│   ├── projectFilter.ts       # tīra funkcija filterProjects(projects, filter)
│   ├── projectFilter.test.ts  # 5 testi
│   ├── format.ts              # daysUntil(date, today = new Date())
│   ├── format.test.ts         # 10 testi (datumi + describeWeather)
│   ├── validation.test.ts     # 13 testi
│   ├── components/
│   │   ├── ProjectList.tsx    # izmanto filterProjects
│   │   ├── ProjectList.test.tsx
│   │   ├── ProjectFilters.test.tsx
│   │   └── ErrorBox.test.tsx
│   └── pārējie 7. nedēļas faili (bez izmaiņām)
├── public/api/*.json
├── AI_USAGE.md
└── REFLECTION.md
```

Vienīgā izmaiņa lietotnes kodā: filtra loģika pārcelta no `ProjectList.tsx` uz `src/projectFilter.ts`. `src/App.tsx` atslēga nomainīta uz `campusflow.week08.localProjects`. Testu faili atrodas blakus pārbaudāmajiem failiem.

## Testu pārskats

| Fails | Testu | Ko pārbauda |
|---|---:|---|
| `projectFilter.test.ts` | 5 | `all` kopējot sarakstu, `active`, `done`, tukšs rezultāts, tukšs saraksts |
| `format.test.ts` | 10 | šodiena, nākotne, pagātne, mēneša robeža, diennakts laiks, nepareizs datums, formēšana, laikapstākļu kodi |
| `validation.test.ts` | 13 | derīga forma, robežas (3 rakstzīmes, 200 rakstzīmes, 100 %), visi lauki, 5 progressa varianti |
| `ProjectFilters.test.tsx` | 2 | `aria-pressed`, `onChange` ar `vi.fn()` pēc klikšķa |
| `ErrorBox.test.tsx` | 2 | kļūdas teksts, `Try again` vienreiz izsauc `onRetry` |
| `ProjectList.test.tsx` | 2 | filtrs komponentē, ielādes stāvoklis |

Kopā **35 testi 6 failos**. Testos nav `any`, `@ts-ignore` vai `as` datu pārveidošanai; tips sašaurināts ar `if (!result.ok) return;`.

## GitHub Actions

Repozitorija saknē atrodas `.github/workflows/week08-tests.yml`:

1. `actions/checkout@v7`
2. `actions/setup-node@v7` ar Node 22
3. `npm ci` (tieši no `package-lock.json`)
4. `npm run lint`
5. `npm run build`
6. `npm test`

`working-directory: week08-tests` attiecas uz visām `run` komandām. Ja kāds solis krīt, nākamie nepalaižas. Vēsturē ir apzināti neveiksmīgs palaidiens (`Break validation on purpose`) un pēc tā veiksmīgs (`Restore validation after the CI experiment`).

## Izmēģinājumi (pēc veikšanas atjaunoti)

1. `title.length < 3` → `< 2`: krita tests *rejects a title shorter than three characters*: `Expected` bija `{ ok: false, errors: { title: … } }`, `Received` — `{ ok: true, project: { title: "ab" } }`. Tests ar `"abc"` neuzķēra izmaiņu, jo abās versijās 3 rakstzīmes ir derīgas.
2. Bez `afterEach(cleanup)`: otrais tests krita ar *Found multiple elements with the role "button" and name "Done"* — pirmais tests palika DOM.
3. Bez `await userEvent.click(...)`: tests ziņoja *expected "vi.fn()" to be called 1 times, but got 0 times*; `npm run lint` neko nebrīdināja.
4. Bez `if (!result.ok) return;`: `npm test` izgāja, bet `npm run build` deva TS2339 (*Property 'project' does not exist on type 'ValidationResult'*). Tāpēc CI dara abas komandas.
5. Ar salauztu validāciju GitHub palaidiens krita solī *Run tests*; pēc labojuma jaunākais palaidiens ir zaļš.
6. Katram testu failam salauzu attiecīgo kodu: krita tieši tā fails (`projectFilter.ts` → `projectFilter.test.ts`, `format.ts` → `format.test.ts`, `ProjectFilters.tsx` → `ProjectFilters.test.tsx`, `ErrorBox.tsx` → `ErrorBox.test.tsx`, filtrs → `ProjectList.test.tsx`).

## Pārbaude

- `npm run lint`, `npm run build`, `npm test` — bez kļūdām un brīdinājumiem; 35/35 testi zaļi.
- 7. nedēļas pārbaudes joprojām iziet: datu ielāde ar `useFetch`, atcelšana, ritinājums uz augšu, `#resources`, maršruti un forma.
- Pārlūkā filtrs *All / Active / Done* darbojas kā 7. nedēļā, tikai loģika tagad ir `filterProjects`.

## Kontrolpunktu vēsture

1. `Create week08-tests from week07-react-data`
2. `Add Vitest and test the project filter`
3. `Test dates and form validation`
4. `Add component tests`
5. `Run lint, build and tests in GitHub Actions`
6. `Add the week 8 project baseline` (trūkstošie kopētie faili CI labošanai)
7. `Ignore generated files in oxlint`
8. `Break validation on purpose` → `Restore validation after the CI experiment`
9. Dokumentācija

## Autors

Artemijs Stanko
