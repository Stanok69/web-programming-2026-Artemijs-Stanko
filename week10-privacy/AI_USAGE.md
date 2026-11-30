# Mākslīgā intelekta izmantošana

**Vārds, uzvārds:** Artemijs Stanko  
**Izmantotie MI rīki:** OpenCode (Big Pickle aģents) un ChatGPT

## Kam izmantoju MI

- `renderRichText` un tā testu struktūras plānošanai: kā sadalīt pēc jaunām rindām un `**`, lai viss pārējais paliktu React ekranēts teksts.
- CSP direktīvu saraksta un `preview.headers` iestatījuma pārbaudei, kā arī izmēģinājumu scenāriju (inline `onerror`, `connect-src`, `dev` bez galvenes) izveidei.
- `npm audit` izvades interpretācijai (lodash 4.17.20 → high, labots 4.18.1) un GitHub Actions audita soļa pievienošanai.
- `SECURITY.md` četru sadaļu un audita tabulas melnraksta sagatavošanai; CSRF un `SameSite` skaidrojumu pārbaudei pret OWASP/MDN.
- Dokumentācijas melnrakstiem un rezultātu apkopošanai.

## Kuru kodu būtiskā apjomā ģenerēja MI

- `src/richText.tsx` un `src/richText.test.tsx` (pilni faili).
- Izmaiņa `src/pages/ProjectDetailsPage.tsx` (`renderRichText`).
- `vite.config.ts` CSP bloks un `.github/workflows/week09-security.yml` audita solis.
- `SECURITY.md`, `README.md`, `AI_USAGE.md` un `REFLECTION.md` melnraksti.

## Ko pārbaudīju un pārveidoju pats

- DevTools pārbaudīju, ka parasts React neveido `<img>` no apraksta un ka nav `alert`; pēc tam ar īslaicīgu `dangerouslySetInnerHTML` redzēju pretējo.
- Pārliecinājos, ka gala kodā nav `dangerouslySetInnerHTML`, `innerHTML`, `eval` vai `new Function`, un ka CSP nav `'unsafe-inline'`/`'unsafe-eval'`.
- Ar salauztu `renderRichText` pārbaudīju, ka pirmais tests kļūst sarkans; pēc tam atjaunoju failu.
- Palaidu visas trīs komandas un `npm audit`; 40 testi zaļi, 0 ievainojamību pēc lodash izņemšanas.
- Pārbaudīju GitHub Actions žurnālu: audita solis ir klāt un palaidiens ir veiksmīgs.

## MI ieteikumi, kurus noraidīju

- MI piedāvāja formatējumam izmantot `dangerouslySetInnerHTML` vai "sanitizēt ar regex", izdzēšot `<script>`. Noraidīju: 3.2. izmēģinājumā uzbrukums strādāja caur `<img onerror>`, un `<script>` bija lieks. Tā vietā paši veidojam React elementus.
- MI ieteica CSP ievietot `<meta>` tagā, lai tā būtu arī `dev` režīmā. Noraidīju: Vite izstrādes serveris lieto inline skriptus un stilus, un uzdevums prasa pārbaudīt stingru CSP uz gatavās lapas.
- Neizmantoju `npm audit fix --force`, lai nejauši neuzliktu jaunu galveno versiju.

## Ko pārbaudīju pats, neuzticoties MI atbildei

Ar CSP ievainojamais inline `onerror` neizpildījās — konsolē bija konkrēts `script-src 'self'` pārkāpums. Kad no `connect-src` izņēmu Open-Meteo, laikapstākļu kartīte kļuva *Weather unavailable* un konsolē parādījās bloķēts pieprasījums. Savukārt `npm run dev` dokumentam CSP galvenes nebija. Šie trīs novērojumi apstiprināja, ka galvene darbojas tieši tad, kad gaidīts, nevis tikai "ir у config".
