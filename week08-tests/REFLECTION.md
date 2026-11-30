# Individuālā refleksija

## 1. Kur ielāde notika iepriekš un kur tagad

6. nedēļā `main.tsx` bija trīs stāvokļi un trīs `load...` funkcijas. Kad pieprasījums
pabeidzās, es izsaucu `root.render(...)` vēlreiz un nodevu datus caur props. Tagad `App`
pats izsauc `useFetch(fetchProjects)` un `useFetch(fetchDeadlines)`, bet `WeatherCard` —
`useFetch(fetchWeather)`. `main.tsx` ir palicis ar vienu `root.render`. Lieta, kas mani
pārsteidza: ielādes **vieta** nosaka, cik bieži pieprasījums notiek. Projekti un termiņi
dzīvo virs maršrutiem, tāpēc tie ielādējas vienreiz; laikapstākļi dzīvo Dashboard kartītē,
tāpēc tie atkārtojas katru reizi, kad atveru Dashboard.

## 2. Kas notiek ar atcelto pieprasījumu

Es palēnināju `fetchWeather` ar `setTimeout` uz 3 sekundēm un aizgāju uz *Projects*, kamēr
kartītē vēl bija *Loading weather…*. *Network* sarakstā jauns `forecast` neparādījās un
konsolē nebija kļūdas. Kad atgriezos, kartīte atkal rādīja ielādi un pēc tam datus. Tas
nozīmē, ka `return () => controller.abort()` patiešām aptur darbu, kurš vairs nevienam nav
vajadzīgs, un ka `if (!controller.signal.aborted)` neļauj atcelšanu sajaukt ar servera kļūdu.

## 3. Divi pieprasījumi nav kļūda

Ar `console.log` efektā dev režīmā redzēju secību `effect start`, `cleanup`, `effect start`.
Katrs no diviem pieprasījumiem bija atcelts pirmais un pabeigts otrais. Sākumā šķita, ka
kaut kas ir salūzis, bet `StrictMode` tieši tā pārbauda tīrīšanu. Ražošanas būvējumā ar
`npm run preview` bija tikai viens pieprasījums katram resursam. Secinājums: nav jāslēdz
`StrictMode`, lai "izņemtu" dubulto pieprasījumu.

## 4. Ko neatrod ne `tsc`, ne linteris

Izņēmu atkarību masīvu `[fetcher, attempt]`. Lapa izskatījās gandrīz normāli un konsole
klusēja, bet *Network* saraksts pieauga ar desmitiem `deadlines.json` pieprasījumu —
efekts mainīja stāvokli, zīmēšana palaida efektu no jauna. Tāpat `useFetch((signal) =>
fetchProjects(signal))` radīja jaunu funkciju katrā zīmēšanā un tādu pašu cilpu; ne
`npm run build`, ne `npm run lint` neko nebrīdināja. Turpretī lapa bez atkarību masīva
palika ielādes stāvoklī, un linteris vismaz norādīja uz neizmantotu `attempt`. Šis
izmēģinājums mainīja manu attieksmi: zaļš build un tīra konsole vēl negarantē, ka ielāde
notiek pareizi — jāskata tīkla paneļa pieprasījumi.

## 5. Ritinājuma pieredze

Šaurā logā (320 px) nospiedu *See all* no Dashboard apakšas un *Open project* no projektu
saraksta apakšas — abās lapās `scrollY` bija 0. Bez šā efekta jaunā lapa sākās vidū.
Savukārt *Open resources* palika enkurs: adrese kļuva `/#resources`, bet `pathname` palika
`/`, tāpēc efekts neiejaucās un lapa ritināja uz leju līdz *Useful links*.

## 6. Secinājums

`useFetch` nav tikai ērts veids, kā saņemt datus. Tas liek apzināti izvēlēties, kurā
komponentē ielāde dzīvo, kas notiek ar pieprasījumu pēc nomontēšanas un kā atšķirt atcelšanu
no kļūdas. Šonedēļ ielāde pārstāja būt `main.tsx` bloks un kļuva par parastu React stāvokli.
