# Individuālā refleksija

## 1. Kāpēc filtrs tika izcelts

Filtrs agrāk bija paslēpts `ProjectList.tsx` iekšā. Testēt komponenti ir grūtāk: jāuzzīmē React, jāatrod pogas pēc teksta. Tāpēc iznesu `filterProjects(projects, filter`) uz atsevišķu failu. Pēkšņi filtrs kļuva par parastu funkciju: ievads — izvads, bez React un bez DOM. Pirmais tests ar `all`, `active` un `done` uzrakstījās vienkārši. Pats pievienoju vēl divus gadījumus: nekas neatbilst un tukšs saraksts.

## 2. Zaļš tests vēl nav pierādījums

Salauzu `src/validation.ts`: nomainīju `title.length < 3` uz `< 2`. Krita tieši tests *rejects a title shorter than three characters*. `*Expected*` rādīja kļūdas objektu ar `title: "Title must be at least 3 characters."`, bet `*Received*` — veiksmīgu projektu ar virsrakstu `"ab"`. Savukārt tests ar `"abc"` palika zaļš: trīs rakstzīmes abos variantos ir pieņemamas. Tas mani piespieda domāt nevis "vai visi testi ir zaļi", bet "vai mani testi vispār spēj pamanīt kļūdu". Tāpēc pārbaudīju katru testu failu atsevišķi: salauzu attiecīgo kodu un skatīju, kurš fails kļūst sarkans.

## 3. Divas lietas, ko neatrada ne linteris, ne Vitest

Bez `afterEach(cleanup)` otrais tests krita ar *Found multiple elements with the role "button" and name "Done"*. Pirmais tests bija izdzēsis savu komponenti tikai tad, kad tai vairs nebija jābūt redzamai; otrais redzēja abas pogu kopas. Bez `await userEvent.click(...)` tests ziņoja, ka `vi.fn()` izsaukts 0 reizes, lai gan kods šķita pareizs. `npm run lint` abos gadījumos klusēja. Secinājums: komponenšu testos svarīga ir arī vide un asinhronums, ne tikai apgalvojumi.

## 4. Kāpēc GitHub dara divas komandas

Izņēmu `if (!result.ok) return;` no validācijas testa. `npm test` bija zaļš — Vitest transformē TypeScript, bet neveic pilnu tipu pārbaudi. Savukārt `npm run build` (`tsc -b`) uzreiz deva TS2339: `Property 'project' does not exist on type 'ValidationResult'`. Tātad abas komandas nav dublēšana: viena pārbauda uzvedību, otra — tipus. Tagad CI secīgi dara lintu, būvējumu un testus, un es zinu, kas notiks, ja kaut viena no tām kritīs.

## 5. Sarkans Actions cilnē

Izveidoju commit `Break validation on purpose` un izdarīju push. Actions cilnē palaidiens bija sarkans: soli *Lint* un *Type-check and build* izpildīja, bet solī *Run tests* krita tas pats validācijas tests ar `Expected`/`Received`. Pēc labojuma izdarīju jaunu commit un push — jaunākais palaidiens ir zaļš, un abi palaidieni ir redzami vēsturē. Tagad CI nav tikai "kaut kāds zaļš kvadrātiņš": es pats redzēju, kā tas reaģē uz salauztu kodu.

## 6. Kas palika no 7. nedēļas

Lapa nav mainījusies: projekti un termiņi joprojām ielādējas ar `useFetch`, laikapstākļi — `WeatherCard` iekšā, navigācija ritina uz augšu, `#resources` joprojām strādā. Vienīgā būtiskā izmaiņa lietotnē ir filtra funkcija. Pārliecinājos, ka pārlūkā *All / Active / Done* darbojas tieši kā iepriekš — tagad vienīgi ar mazāk koda komponentē.
