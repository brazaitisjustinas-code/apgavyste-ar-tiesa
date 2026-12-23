# „Apgavystė ar tiesa?“: diegimas

Žaidimas apie finansines apgavystes 9–12 klasių mokiniams. 10 situacijų, kiekviena apie 4 minutes:

1. **Rašymas (3 min.).** Pusė mokinių tampa apgavikais ir rašo apgaulingą žinutę, kita pusė – tikrais siuntėjais ir rašo tikrą žinutę. Abiem rodomi patarimai, ką parašyti. Vaidmenys keičiasi kas raundą (kas rečiau rašė tikras žinutes, tas pirmas jas gauna). Kai mokinių nelyginis skaičius, apgavikų būna vienu daugiau.
2. **Spėjimas (1 min.).** Kiekvienas mokinys gauna vieną klasės draugo apgaulingą ir vieną klasės draugo tikrą žinutę (ne savo) ir turi atpažinti apgavystę. Jei tinkamos draugo žinutės nėra, naudojamas paruoštas pavyzdys. Šalia – patarimai „Ką patikrinti“.
3. **Aptarimas.** Mokinys mato, kuri žinutė buvo tikra ir kodėl, kas parašė apgavystę ir kokius triukus naudojo, ar jo paties žinutė ką nors apgavo. Mokytojo skyde – žinutės, kurios apgavo daugiausia.

Taškai (už kiekvieną detektyvą, gavusį tavo žinutę): detektyvui +100 už atpažintą apgavystę; apgavikui +200, jei apgavo, 0, jei atpažino; tikros žinutės autoriui +100, jei jo žinutę palaikė tikra, −30, jei palaikė apgavyste. Taškus galima keisti Code.gs viršuje.

Žaidimas turi savo atskirą svetainę (repozitorija `apgavyste-ar-tiesa`, GitHub Pages iš `main` šakos):
`https://brazaitisjustinas-code.github.io/apgavyste-ar-tiesa/`

Failai:
- `index.html` – žaidimas.
- `situacijos.js` – 10 situacijų tekstai: tikros žinutės, patarimai, taisyklės. Tekstus taisyk čia.
- `iliustracijos.js` – 10 situacijų iliustracijų (SVG). Spalvos keičiasi pagal režimą.
- `variklis.js` – žaidimo logika (ta pati ir serveryje).
- `avatarai.js` – modulinė personažų sistema: visi personažo elementai (SVG sluoksniai), spalvos ir vaidmenų (apgaviko, detektyvo) atributai.
- `kurejas.js` – personažo redaktorius ir laukiamojo „būstinė“.
- `personazai.css` – personažų, redaktoriaus ir laukiamojo išvaizda bei animacijos.

Detektyvo rangai, pasiekimai, pažymėti požymiai ir saugaus veiksmo pasirinkimai skaičiuojami mokinio naršyklėje, todėl serverio (`Code.gs`) jiems keisti nereikia. Taškų sistema ir lyderių lentelė lieka serveryje kaip anksčiau.
- `config.js` – serverio adresas.
- `Code.gs` – serveris. Jo GitHub'e nėra (jame PIN kodas), jis yra projekto failuose.

## 1. Serveris Google lentelėje (vieną kartą, ~10 min.)
Šiam žaidimui reikia **atskiros** lentelės ir atskiro Apps Script diegimo (ne to paties kaip „Turtingiausio studento“).

1. Atsidaryk https://sheets.new ir pavadink lentelę „Apgavystė ar tiesa?“.
2. **Plėtiniai → Apps Script**.
3. Ištrink `Code.gs` turinį ir įklijuok viską iš projekto failo **Code.gs**.
4. Eilutėje `MOKYTOJO_PIN = '1234'` įrašyk savo PIN kodą. Trumpa nuoroda, rodoma po QR kodu, keičiama faile `config.js` (`TRUMPA_NUORODA`).
5. Spausk 💾, tada **Diegti → Naujas diegimas → Žiniatinklio programa**. „Vykdyti kaip“: **Aš**, „Kas turi prieigą“: **Bet kas**. Spausk **Diegti** ir leisk prieigą.
6. Nukopijuok adresą, kuris baigiasi `/exec`. Atsidarius jį naršyklėje turi pasirodyti tekstas „Žaidimo „Apgavystė ar tiesa?“ serveris veikia“.
7. GitHub'e atsidaryk `config.js`, spausk pieštuką ✏️ ir tarp kabučių įklijuok `/exec` adresą:
   ```
   window.ZAIDIMO_API = 'https://script.google.com/macros/s/…/exec';
   ```
   Spausk **Commit changes**. Po 1–2 min. žaidimas veiks.

## Personažai ir laukiamasis
Prisijungęs mokinys patenka į laukiamąjį: susikuria personažą (17 kategorijų, pvz., 19 šukuosenų, 19 aprangų, 13 galvos apdangalų), mato kitų prisijungusių personažus ir pažymi „Esu pasiruošęs(-usi)“. Mokytojo skyde matosi, kiek prisijungė ir kiek pasiruošę. Žaidimą galima pradėti bet kada: kas nespėjo, žais su atsitiktiniu arba iki tol sukurtu personažu.

- Personažas saugomas kaip mažas JSON objektas (elementų pavadinimai ir spalvos), ne kaip paveikslėlis. Lentelėje jis atsiras naujame lape „Personažai“.
- Rašymo metu personažas tampa apgaviku (tamsus paltas, gobtuvas, operacijos numeris), tyrimo metu – detektyvu (paltas, pažymėjimas, didinamasis stiklas). Veido bruožai nesikeičia.
- Atrakinami elementai (tyrėjo pažymėjimas, skrybėlė, paltai, eksperto fonas) yra tik išvaizda ir galioja vieno žaidimo metu.
- Tikrų nuotraukų ar papildomų duomenų nereikia.
- Kol serveryje senas `Code.gs`, žaidimas veikia kaip anksčiau: personažą mokinys mato tik savo ekrane, o kitų personažų ir pasiruošimo nesimato.

**Kad personažai matytųsi visiems, atnaujink serverį:** Apps Script atsidaryk `Code.gs`, nukopijuok savo PIN eilutę, ištrink visą turinį ir įklijuok naują projekto failą `Code.gs`, tada vėl įrašyk savo PIN. Spausk 💾, tada **Diegti → Tvarkyti diegimus → ✏️ → Versija: nauja versija → Diegti**. Adresas (`/exec`) nesikeičia, `config.js` keisti nereikia.

## 2. Žaidimas pamokoje
- **Mokytojo skydas:** `https://brazaitisjustinas-code.github.io/apgavyste-ar-tiesa/?mokytojas`, įvesk PIN.
- **Mokiniai** nuskenuoja QR kodą skyde arba atsidaro adresą ir įveda 4 skaitmenų kodą bei vardą. Laukdami jie kuria personažus, o skyde matai, kiek jau pasiruošę.
- Skyde pasirink situaciją (pagal nutylėjimą – kita nežaista), rašymo ir spėjimo laiką ir spausk **Pradėti situaciją**.
- Jei visi parašė anksčiau, spausk **Baigti rašymą** (mokiniams lieka 5 s). Spėjimą irgi galima baigti anksčiau.
- Rašymo metu skyde matai visas žinutes. Netinkamą žinutę gali **Atmesti**: jos gavėjas gaus sistemos pavyzdį, o autorius taškų negaus.
- Po spėjimo skyde matai, kiek procentų atpažino apgavystę, ir žinutes, kurios apgavo daugiausia. Tai geras metas aptarti situaciją su klase.
- Po 10 situacijų spausk **Baigti žaidimą**: mokiniai pamatys savo vietą, lyderius ir 10 taisyklių atmintinę.
- **Naujas žaidimas** sukuria naują kodą. Senų žaidimų duomenys lieka lentelėje (stulpelis „žaidimo id“).

Duomenys kaupiami lentelės lapuose „Žaidėjai“, „Personažai“, „Žinutės“ ir „Spėjimai“.

## Peržiūra be serverio
Kol `config.js` adresas tuščias, žaidimas veikia peržiūros režimu vienoje naršyklėje: mokytojo skydas su `?mokytojas` (PIN 1234), o mokinių langus atsidaryk kituose skirtukuose. Tinka išbandyti žaidimą prieš pamoką.

## Kai keisi failus
- Pakeitei `situacijos.js`, `index.html`, `avatarai.js`, `kurejas.js` ar `personazai.css`: užtenka įkelti į GitHub (index.html faile padidink `?v=` skaičių, kad naršyklės neimtų senų failų).
- Pakeitei `variklis.js`: tą patį turinį įklijuok ir į Apps Script `Code.gs` apačią (po eilute „Žemiau – žaidimo variklis“), tada **Tvarkyti diegimus → ✏️ → Versija: nauja versija → Diegti**.
