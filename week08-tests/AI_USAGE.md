# Mākslīgā intelekta izmantošana

**Vārds, uzvārds:** Artemijs Stanko  
**Izmantotie MI rīki:** OpenCode (Big Pickle aģents) un ChatGPT

## Kam izmantoju MI

- Vitest 4 un jsdom 27 instalēšanai ar precīzām versijām, kā arī `vite.config.ts` un `package.json` skriptu iestatīšanai.
- Tīras funkcijas `filterProjects` izveidei un tās testu melnrakstam.
- Datumu, validācijas un komponenšu testu plānošanai: kādu ievadu dot, ko sagaidīt, kur izmantot `vi.fn()` un `afterEach(cleanup)`.
- GitHub Actions faila pārbaudei un CI kļūdu (oxlint skenēja `node_modules`, trūka kopēto failu) interpretācijai.
- Eksperimentu rezultātu apkopošanai un dokumentācijas melnrakstiem.

## Kuru kodu būtiskā apjomā ģenerēja MI

- `src/projectFilter.ts` un `src/projectFilter.test.ts` (pilni faili).
- `src/format.test.ts`, `src/validation.test.ts`, `src/components/*.test.tsx` (pilni faili).
- Izmaiņas `src/format.ts` (`today` kā parametrs), `src/components/ProjectList.tsx` (`filterProjects`).
- `.eslintignore`, `README.md`, `AI_USAGE.md` un `REFLECTION.md` melnraksti.

## Ko pārbaudīju un pārveidoju pats

- Palaidu visus testus pēc katra kontrolpunkta: galu galā 35 testi 6 failos.
- Pārbaudīju, ka testu faili ir blakus pārbaudāmajiem failiem un ka nekur nav `any`, `@ts-ignore` vai `@ts-expect-error`.
- Salauzu kodu katrā attiecīgajā failā un pārliecinājos, ka tieši atbilstošais testu fails kļūst sarkans.
- Atjaunoju visas pagaidu izmaiņas (`< 2`, bez `cleanup`, bez `await`, bez tipa sašaurināšanas) un pārliecinājos, ka `git status` ir tīrs.
- Pārbaudīju GitHub Actions žurnālu: apzināti salauztais palaidiens krita solī *Run tests*, pēc labojuma palaidiens ir veiksmīgs.

## Viens MI ieteikums, kuru noraidīju

MI ieteica testā rakstīt `expect(result.project.progress).toBe(40)` bez tipa sašaurināšanas, jo "Vitest tomēr palaiž". `npm test` tiešām izgāja, bet `npm run build` deva TS2339. Atstāju `if (!result.ok) return;` — tieši tāpēc GitHub dara gan `npm run build`, gan `npm test`.

## Ko pārbaudīju pats, neuzticoties MI atbildei

Neņēmu MI piedāvātos Jest un `toBeInTheDocument()` — šonedēļ prasīts tikai Vitest un parastie `expect`. Neinstalēju jaunāko Vitest/jsdom, lai nerastos Node 20 saderības problēmas. Bez `afterEach(cleanup)` un bez `await` testi krita tieši tā, kā aprakstīts uzdevumā, lai gan statiskā analīze to neparādīja.
