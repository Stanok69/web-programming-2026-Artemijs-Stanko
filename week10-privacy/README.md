# CampusFlow — 9. nedēļa: drošības audits

9. nedēļas versija balstās uz `week08-tests`. Lapa izskatās tāpat, bet apraksti atbalsta drošu formatējumu, `vite preview` atbild ar Content Security Policy, atkarības tiek auditētas gan lokāli, gan GitHub Actions, un ir izveidots `SECURITY.md`.

> Uzbrukuma izmēģinājumi veikti **tikai savā lapā uz sava datora**.

## Tehnoloģijas

- Vite, React 19, TypeScript (`strict`), Tailwind CSS 4, Oxlint
- React Router 8, Vitest 4 + jsdom 27, Testing Library
- CSP caur `preview.headers` (ne `<meta>`), `npm audit` lokāli un CI

## Palaišana

```bash
npm install
npm run dev          # izstrādes serveris (bez CSP)
npm run lint
npm run build
npm test
npm audit            # pilns atkarību audits
npm run preview      # gatavā lapa ar CSP galveni
```

## Struktūra

```text
week09-security/
├── SECURITY.md                # audita tabula, CSP, atkarības, tokens un CSRF
├── vite.config.ts             # preview.headers ar CSP; test.environment = "jsdom"
├── src/
│   ├── richText.tsx           # renderRichText: tikai **treknraksts** un jauna rinda
│   ├── richText.test.tsx      # 5 testi (HTML kā teksts, bold, <br>, tukšs, nepāra **)
│   ├── pages/ProjectDetailsPage.tsx  # izmanto renderRichText
│   └── pārējie 8. nedēļas faili
├── public/api/*.json
├── AI_USAGE.md
└── REFLECTION.md
```

Gala kodā nav `dangerouslySetInnerHTML`, `innerHTML`, `eval` vai `new Function`. CSP satur `script-src 'self'` un `style-src 'self'` — bez `'unsafe-inline'` un `'unsafe-eval'`.

## Drošs formatējums

`renderRichText(text)` sadala tekstu rindās un pēc tam pa `**`. Nepāra daļas kļūst par `<strong>`, pārējais paliek parasts teksts, kuru React ekranē:

```tsx
<span key={lineIndex}>
  {lineIndex > 0 && <br />}
  {line.split("**").map((part, partIndex) =>
    partIndex % 2 === 1 ? <strong key={partIndex}>{part}</strong> : part,
  )}
</span>
```

Tātad `<img src="x" onerror="alert(1)">` lapā ir redzams kā **teksts**, ne elements. Apraksta lauks jau ir `<textarea>`, tāpēc jaunas rindas ir iespējamas. Nepāra `**` (piem., `"a **b"`) padara pēdējo daļu treknu — tas ir dokumentēts testā un ir pieņemami, jo neparedz striktu markdown parseri.

## Content Security Policy

`preview.headers` pievieno dokumenta atbildei:

```text
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
connect-src 'self' https://api.open-meteo.com; object-src 'none'; base-uri 'self';
form-action 'self'; frame-ancestors 'none'
```

Katras direktīvas skaidrojums ir `SECURITY.md`. Pārbaudīts: `npm run preview` dokumenta atbildē ir galvene, visi maršruti un laikapstākļi strādā, konsolē nav CSP kļūdu.

## Atkarību audits

- `npm audit` pašreizējai pakotņu kopai: **0 ievainojamību**.
- Eksperiments ar `lodash@4.17.20`: **1 high** (*Command Injection*, *ReDoS*, koda injekcija un prototipa piesārņojums); labots versijā **4.18.1**. Pakotne pēc tam izņemta.
- GitHub Actions steps: `npm audit --audit-level=high` pēc `npm ci`, pirms lint/build/test.

## Izmēģinājumi (pēc veikšanas atjaunoti, nekommitēti)

1. Ar parastu React ekranēšanu `<img ... onerror>` lapā bija teksts, `alert` neparādījās, DOM nebija `<img>`.
2. Ar `dangerouslySetInnerHTML` tas pats apraksts izraisīja `alert('XSS')` arī pēc pārlādēšanas (apraksts glabājas `localStorage`). `<script>alert('script')</script>` neizpildījās (innerHTML to neizpilda), bet `<b>Bold</b>` kļuva īsts elements.
3. Ar ievainojamo kodu `alert(localStorage.getItem('campusflow.week09.localProjects'))` parādīja visu saglabāto projektu saturu — tāpēc tokenu tur neglabātu.
4. `renderRichText` īslaicīgi nomainīts uz `dangerouslySetInnerHTML`: pirmais tests kļuva sarkans (*expected `<img>` to be null*).
5. Ar CSP un ievainojamo `dangerouslySetInnerHTML` `alert` **netika parādīts** — konsolē ziņojums par `script-src 'self'` pārkāpumu.
6. Izņemot Open-Meteo no `connect-src`: laikapstākļu kartīte rādīja *Weather unavailable*, konsolē CSP pārkāpums.
7. `npm run dev` dokumenta atbildē CSP nav; `npm run preview` ir.

## Pārbaude

- `npm run lint`, `npm run build`, `npm test` — bez kļūdām; 40 testi 7 failos.
- 8. nedēļas pārbaudes joprojām iziet (testu faili, CI, filtrs, maršruti).
- Projekta apraksta XSS strings tiek rādīts kā teksts; `This is **important**` kļūst treknrakstā.
- Mapē `src` nav aizliegtu kodu; CSP galvene un atkarību solis ir GitHub Actions žurnālā.

## Kontrolpunktu vēsture

1. `Create week09-security from week08-tests`
2. `Add safe rich text for project descriptions`
3. `Test that user HTML is shown as text`
4. `Add Content Security Policy to preview`
5. `Audit dependencies locally and in CI`
6. `Write SECURITY.md`
7. Dokumentācija

## Autors

Artemijs Stanko
