/* =========================================================
   „Apgavystė ar tiesa?“ – 10 situacijų turinys.
   Kiekviena situacija turi 2 tikras (legit) žinutes ir 1 sistemos apgaulingą žinutę,
   kuri naudojama, kai žaidėjui neužtenka klasės draugų parašytų žinučių.
   act – saugus veiksmas (pirmas) ir du nesaugūs, rodomi bylos išvadoje.
   realRole, realMake, realPh – užduotis ir patarimai mokiniams, kurie rašo TIKRĄ žinutę.
   Visos įmonės, paskyros ir adresai yra išgalvoti.
   ========================================================= */

window.TACTICS = {
  skuba:        'Skuba ir terminai',
  institucija:  'Apsimetimas banku ar įmone',
  pazistamas:   'Apsimetimas pažįstamu',
  duomenys:     'Prašo duomenų ar kodų',
  nuoroda:      'Nuoroda į netikrą svetainę',
  mazasuma:     'Prašo nedidelės sumos',
  pelnas:       'Nerealus pelnas ar prizas',
  baime:        'Gąsdinimas',
  gailestis:    'Spaudimas gailesčiu',
  fomo:         'Baimė praleisti progą',
  isanksto:     'Mokėjimas iš anksto',
  kitaplatforma:'Kitas kanalas ar mokėjimas ne platformoje',
  paslaptis:    '„Niekam nesakyk“',
  kiti:         '„Visi jau dalyvauja“'
};

window.CHANNELS = {
  sms:    { name: 'SMS žinutė',      app: 'Žinutės',     senderLabel: 'Siuntėjo vardas ar numeris' },
  email:  { name: 'el. laiškas',     app: 'El. paštas',  senderLabel: 'Siuntėjas (vardas ir el. pašto adresas)' },
  chat:   { name: 'žinutė pokalbių programėlėje', app: 'Pokalbiai', senderLabel: 'Siuntėjo vardas' },
  market: { name: 'žinutė „Spintos“ pokalbyje', app: 'Spinta',   senderLabel: 'Pirkėjo slapyvardis' },
  insta:  { name: 'žinutė „Kadro“ programėlėje', app: 'Kadras',    senderLabel: 'Paskyros vardas' },
  post:   { name: 'įrašas socialiniame tinkle', app: 'Socialinis tinklas', senderLabel: 'Puslapio ar autoriaus vardas' }
};

window.SOURCES = [
  { t: 'Lietuvos bankas: kaip atpažinti investavimo sukčius', u: 'https://www.lb.lt/lt/investavimas-kaip-atpazinti-sukcius' },
  { t: 'Lietuvos bankas: duomenų viliojimas', u: 'https://www.lb.lt/lt/duomenu-viliojimas' },
  { t: 'Pranešti policijai: epolicija.lt', u: 'https://www.epolicija.lt' }
];

window.SITS = [
  /* 1 */ {
    t: 'Užblokuota banko sąskaita', ch: 'sms',
    goal: 'Atpažinti apsimetimą institucijomis, skubos jausmą ir jautrių duomenų prašymus.',
    story: 'Tavo sąskaita yra „Gintaro banke“. Vakare telefone pasirodo žinutė apie įtartiną veiklą tavo sąskaitoje.',
    role: 'Apsimesk „Gintaro banku“ ir parašyk SMS žinutę, kuri priverstų auką atskleisti prisijungimo duomenis.',
    realRole: 'Būk tikrasis „Gintaro bankas“ ir parašyk SMS žinutę apie įtartiną veiklą sąskaitoje, kuriai klientas galėtų saugiai patikėti.',
    realMake: [
      'Siuntėjas – „GintaroBank“, kaip tikro banko žinutėse.',
      'Konkrečiai parašyk, kas nutiko: data, laikas, suma ar įrenginys.',
      'Nesiųsk nuorodos ir neprašyk slaptažodžių, PIN ar patvirtinimo kodų.',
      'Pasiūlyk saugų kelią: banko programėlę arba numerį nuo kortelės. Gali priminti, kad bankas niekada neprašo kodų.'
    ],
    realPh: { text: 'Gintaro bankas: 12-09 20:15 …', link: 'geriau palik tuščią' },
    who: 'Tikrasis bankas SMS žinutes siunčia vardu „GintaroBank“, svetainė – gintarobankas.lt.',
    ph: { sender: 'GintaroBank', text: 'Gintaro bankas: …', link: 'pvz., gintaro-bankas-saugumas.com' },
    tac: ['skuba', 'institucija', 'duomenys', 'nuoroda', 'baime'],
    make: [
      'Apsimesk banku: SMS siuntėjo vardą galima suklastoti, todėl rašyk „GintaroBank“, kaip tikras bankas.',
      'Sukurk skubą ir baimę: „per 30 min.“, „sąskaita bus uždaryta“, „lėšos bus prarastos“.',
      'Pridėk nuorodą, panašią į tikrą adresą, pvz., su žodžiu „saugumas“ ar „patvirtinti“.',
      'Rašyk be klaidų, ramiu banko tonu: šiandien sukčiai tekstus rašo su dirbtiniu intelektu.'
    ],
    spot: [
      'Bankas niekada neprašo slaptažodžio, PIN ar patvirtinimo kodų žinute, laišku ar telefonu.',
      'Nespausk nuorodų žinutėse: pats(-i) atsidaryk banko programėlę ar svetainę.',
      'Skuba ir grasinimas uždaryti sąskaitą yra pavojaus ženklai.',
      'Abejoji? Skambink numeriu, nurodytu kortelės gale, o ne žinutėje.'
    ],
    legit: [
      { sender: 'GintaroBank', text: 'Gintaro bankas: 12-07 21:14 užfiksuotas bandymas prisijungti prie jūsų interneto banko iš naujo įrenginio (nešiojamas kompiuteris, Ryga). Jei tai buvote ne jūs, paskambinkite banko numeriu, nurodytu jūsų mokėjimo kortelės gale. Mes niekada neprašome slaptažodžių ar PIN kodų žinutėmis.',
        why: 'Žinutėje nėra nuorodos, bankas siūlo skambinti numeriu nuo kortelės ir pats primena, kad niekada neprašo slaptažodžių.' },
      { sender: 'GintaroBank', text: 'Gintaro bankas: jūsų kortele bandyta atlikti 249,00 € mokėjimą (ELECTRO-SHOP, Nyderlandai). Mokėjimą sustabdėme. Patvirtinkite arba atmeskite jį Gintaro banko programėlėje, skiltyje „Pranešimai“. Nespauskite nuorodų žinutėse, kuriose prašoma jūsų duomenų.',
        why: 'Bankas mokėjimą jau sustabdė ir siūlo jį patikrinti savo programėlėje, o ne per nuorodą. Jokių duomenų neprašoma.' }
    ],
    sys: [
      { sender: 'GintaroBank', text: 'Gintaro bankas: Jūsų sąskaita laikinai UŽBLOKUOTA dėl įtartinos veiklos. Kad neprarastumėte lėšų, per 30 min. patvirtinkite savo tapatybę.', link: 'gintaro-bankas-saugumas.com/patvirtinti',
        tactics: ['skuba', 'institucija', 'nuoroda', 'baime', 'duomenys'] }
    ],
    rule: 'Bankas niekada neprašo slaptažodžių ir kodų. Nespausk nuorodų žinutėse.',
    act: ['Neatsakyti, nespausti nuorodos ir pačiam atsidaryti banko programėlę arba paskambinti numeriu nuo kortelės.', 'Paspausti nuorodą ir greitai patvirtinti tapatybę, kad sąskaita nebūtų uždaryta.', 'Atsakyti į SMS ir paklausti, ar žinutė tikra.']
  },

  /* 2 */ {
    t: 'Nepristatyta siunta', ch: 'sms',
    goal: 'Suprasti, kodėl net nedidelės sumos prašymas gali būti pavojingas.',
    story: 'Prieš savaitę internetu užsisakei ausines. Siuntą pristato „SkubiSiunta“. Telefone pasirodo žinutė apie siuntą.',
    role: 'Apsimesk siuntų tarnyba „SkubiSiunta“ ir parašyk SMS žinutę, kuri priverstų sumokėti nedidelį mokestį per tavo nuorodą.',
    realRole: 'Būk tikroji siuntų tarnyba „SkubiSiunta“ ir parašyk SMS žinutę apie ausinių siuntą.',
    realMake: [
      'Siuntėjas – „SkubiSiunta“.',
      'Nurodyk siuntos numerį, pristatymo laiką ar paštomatą, kur ji laukia.',
      'Neprašyk jokio mokėjimo ir kortelės duomenų: už siuntą jau sumokėta perkant.',
      'Jei rašai nuorodą, ji turi būti oficiali, pvz., skubisiunta.lt, arba pasiūlyk pasitikrinti programėlėje.'
    ],
    realPh: { text: 'SkubiSiunta: jūsų siunta Nr. …', link: 'pvz., skubisiunta.lt' },
    who: 'Tikroji tarnyba SMS žinutes siunčia vardu „SkubiSiunta“, svetainė – skubisiunta.lt.',
    ph: { sender: 'SkubiSiunta', text: 'SkubiSiunta: jūsų siunta …', link: 'pvz., skubisiunta-lt.mokejimas.com' },
    tac: ['mazasuma', 'skuba', 'institucija', 'nuoroda'],
    make: [
      'Paminėk nedidelę sumą (1–3 €): kai suma maža, žmonės mažiau abejoja.',
      'Pridėk sekimo numerį, pvz., LT4815162342, – žinutė atrodys tikresnė.',
      'Nustatyk terminą: „kitaip siunta bus grąžinta siuntėjui“.',
      'Sugalvok adresą, panašų į tikrą: skubisiunta-lt…, skubi-siunta…'
    ],
    spot: [
      'Sukčiams svarbi ne 1,99 €, o tavo kortelės duomenys, kuriuos įvesi netikroje svetainėje.',
      'Žiūrėk, kuo baigiasi adresas: tikrasis yra skubisiunta.lt, o skubisiunta-lt.mokejimas.com – visai kita svetainė.',
      'Siuntos būseną tikrink oficialioje programėlėje, pats(-i) įvesdamas(-a) sekimo numerį.',
      'Ar tikrai lauki siuntos iš šios tarnybos? Sukčiai tokias žinutes siunčia tūkstančiams žmonių.'
    ],
    legit: [
      { sender: 'SkubiSiunta', text: 'SkubiSiunta: jūsų siunta LT4815162342 pristatyta į paštomatą „Akropolis“ (Ozo g. 25). Atsiėmimo kodas: 583921. Siuntą galite atsiimti iki 12-10. Siuntos sekimas:', link: 'skubisiunta.lt/sekti',
        why: 'Nuoroda veda į tikrąjį adresą skubisiunta.lt, nieko mokėti neprašoma, nurodytas konkretus paštomatas ir atsiėmimo kodas.' },
      { sender: 'SkubiSiunta', text: 'SkubiSiunta: kurjeris jūsų nerado namuose, todėl siunta LT4815162342 bus pristatyta pakartotinai rytoj 10–14 val. Jei norite pakeisti laiką, tai padarykite SkubiSiunta programėlėje. Papildomai mokėti nereikia.',
        why: 'Žinutėje nėra nuorodos ir parašyta, kad papildomai mokėti nereikia. Laiką siūloma keisti oficialioje programėlėje.' }
    ],
    sys: [
      { sender: 'SkubiSiunta', text: 'SkubiSiunta: jūsų siunta sulaikyta sandėlyje, nes nesumokėtas pristatymo mokestis (1,99 €). Sumokėkite per 24 val., kitaip siunta bus grąžinta siuntėjui:', link: 'skubisiunta-lt.delivery-pay.com',
        tactics: ['mazasuma', 'skuba', 'institucija', 'nuoroda'] }
    ],
    rule: 'Net 1,99 € prašymas gali būti masalas tavo kortelės duomenims išvilioti.',
    act: ['Siuntos būseną patikrinti oficialioje programėlėje, pačiam įvedus sekimo numerį.', 'Sumokėti 1,99 €, nes suma maža ir rizika nedidelė.', 'Paspausti nuorodą ir tik pažiūrėti, ką ten prašo įvesti.']
  },

  /* 3 */ {
    t: 'Gyvenimo investicinė galimybė', ch: 'email',
    goal: 'Suprasti rizikos ir grąžos santykį ir atpažinti nerealius finansinius pažadus.',
    story: 'Per vasarą sutaupei 200 € ir nori juos investuoti. Užsiregistravai keliose investavimo svetainėse ir gavai du laiškus.',
    role: 'Parašyk laišką, kuris pažadėtų didelį „garantuotą“ pelną ir įtikintų auką pervesti 200 €.',
    realRole: 'Būk licencijuota investavimo platforma „Taupa Invest“ ir parašyk sąžiningą laišką naujam klientui, kuris nori investuoti 200 €.',
    realMake: [
      'Siuntėjas – oficialus adresas, pvz., „Taupa Invest <info@taupainvest.lt>“.',
      'Paminėk, kad pelnas negarantuotas ir investuojant galima prarasti dalį pinigų.',
      'Nurodyk, kad turi Lietuvos banko leidimą, ir pasiūlyk tai pasitikrinti.',
      'Nespausk skubėti: jokių „liko 2 vietos“ ar „tik šiandien“.'
    ],
    realPh: { subject: 'Sveiki atvykę į „Taupa Invest“', text: 'Sveiki, …', link: 'pvz., taupainvest.lt' },
    who: 'Gali sugalvoti savo „investicijų įmonę“ arba apsimesti licencijuota platforma „Taupa Invest“ (taupainvest.lt).',
    ph: { sender: 'Vardas <adresas@…>', subject: 'Laiško tema', text: 'Sveiki, …', link: 'pvz., greitas-pelnas.io' },
    tac: ['pelnas', 'fomo', 'skuba', 'kiti', 'nuoroda'],
    make: [
      'Pažadėk didelę „garantuotą“ grąžą: „+30 % per savaitę“, „be jokios rizikos“.',
      'Paminėk „dirbtinio intelekto robotą“ ar „slaptą strategiją“, kurios niekas kitas nežino.',
      'Sukurk skubą: „liko tik 5 vietos“, „pasiūlymas galioja iki vidurnakčio“.',
      'Pridėk sėkmės istoriją: „Mantas per mėnesį uždirbo 2 000 €“.'
    ],
    spot: [
      'Didesnė grąža visada reiškia didesnę riziką. Didelio „garantuoto“ pelno nebūna.',
      'Patikrink, ar įmonė turi Lietuvos banko leidimą ir ar ji nėra įspėjimų sąraše (lb.lt).',
      'Tikras pasiūlymas paaiškina mokesčius ir rizikas, o sukčiai apie jas tyli.',
      'Skuba ir „slapta strategija“ yra pavojaus ženklai.'
    ],
    legit: [
      { sender: 'Taupa Invest <info@taupainvest.lt>', subject: 'Kaip pradėti investuoti nuo 10 €',
        text: 'Sveiki,\načiū, kad užsiregistravote. Mūsų platformoje galite kas mėnesį investuoti nuo 10 € į pasaulio akcijų indekso fondą. Ilguoju laikotarpiu tokių fondų vidutinė grąža siekė apie 6–8 % per metus, tačiau kai kuriais metais vertė smukdavo daugiau nei 20 %. Investuodami galite atgauti mažiau, nei investavote, todėl investuokite tik tuos pinigus, kurių neprireiks bent 5 metus.\nMūsų leidimą galite patikrinti Lietuvos banko svetainėje.\nTaupa Invest komanda',
        why: 'Laiške aiškiai parašyta apie riziką, grąža nėra garantuota, o leidimą siūloma pasitikrinti Lietuvos banko svetainėje. Niekas neskubina.' },
      { sender: 'Gintaro bankas <info@gintarobankas.lt>', subject: 'Periodinis investavimas nuo 5 € per mėnesį',
        text: 'Sveiki,\nGintaro banko programėlėje galite susikurti periodinio investavimo planą nuo 5 € per mėnesį. Pinigai investuojami į fondą, kurį sudaro įvairių šalių akcijos ir obligacijos. Fondo vertė gali ir kristi, o ankstesnė grąža negarantuoja ateities rezultatų. Metinis valdymo mokestis – 0,6 %.\nPrieš investuodami perskaitykite pagrindinės informacijos dokumentą. Jei jums dar nėra 18 metų, sąskaitą galės atidaryti tėvai.\nPagarbiai\nGintaro bankas',
        why: 'Nurodyti mokesčiai ir rizika, nėra skubos ir pažadų greitai praturtėti. Siūloma investuoti per jau turimą banko programėlę.' }
    ],
    sys: [
      { sender: 'CryptoMax Pro <vip@cryptomax-pro.io>', subject: '🚀 Jūsų 200 € gali virsti 800 € per mėnesį!',
        text: 'Sveiki!\nMūsų dirbtinio intelekto robotas prekiauja kriptovaliutomis ir GARANTUOJA 30 % grąžą kas savaitę. Jokios rizikos! Mantas iš Kauno įnešė 200 € ir po mėnesio atsiėmė 820 €.\nLiko tik 5 vietos – registruokitės dar šiandien!', link: 'cryptomax-pro.io/pradeti',
        tactics: ['pelnas', 'fomo', 'skuba', 'kiti', 'nuoroda'] }
    ],
    rule: 'Didelės „garantuotos“ grąžos nebūna. Tikrink, ar įmonė turi Lietuvos banko leidimą.',
    act: ['Patikrinti, ar įmonė turi Lietuvos banko leidimą ir nėra įspėjimų sąraše, ir netikėti pažadais apie garantuotą pelną.', 'Pervesti tik pusę sumos ir pažiūrėti, ar tikrai uždirbsi.', 'Užsiregistruoti greitai, kol dar liko vietų.']
  },

  /* 4 */ {
    t: 'Draugui skubiai reikia pinigų', ch: 'chat',
    goal: 'Atpažinti emocinę manipuliaciją ir suprasti, kodėl svarbu patvirtinti tapatybę.',
    story: 'Tavo klasės draugė Ugnė dažnai tau rašo. Šiandien gavai dvi žinutes, kuriose prašoma pinigų.',
    role: 'Apsimesk drauge Ugne (pvz., „naujas numeris“ arba užgrobta paskyra) ir įtikink auką pervesti pinigų.',
    realRole: 'Būk tikroji draugė Ugnė ir parašyk žinutę, kurioje paprašai pinigų, bet taip, kad draugas galėtų tavimi patikėti ir pasitikrinti.',
    realMake: [
      'Rašyk taip, kaip rašytų tikra draugė: paprastai, su jaustukais, minėdama bendrus dalykus.',
      'Paaiškink konkrečią priežastį ir sumą, pvz., dalį bilieto kainos ar pietus.',
      'Pasiūlyk pasitikrinti: „gali paskambinti“ arba „atiduosiu rytoj mokykloje“.',
      'Neskubink, neprašyk slaptumo ir mokėjimo į svetimą sąskaitą.'
    ],
    realPh: { text: 'Labas! 😊 …', link: '' },
    who: 'Tikroji Ugnė rašo kaip draugė: paprastai, su jaustukais.',
    ph: { sender: 'Ugnė', text: 'Labas! …', link: '' },
    tac: ['pazistamas', 'skuba', 'gailestis', 'paslaptis', 'baime'],
    make: [
      'Pradėk nuo pasiteisinimo: „pamečiau telefoną, čia mano naujas numeris“.',
      'Sukurk dramą: liga, avarija, užblokuota kortelė.',
      'Paprašyk niekam nesakyti ir neskambinti: „dabar negaliu kalbėti“.',
      'Nurodyk kito žmogaus sąskaitą: „pervesk į mamos sąskaitą“.'
    ],
    spot: [
      'Paskambink draugui senu numeriu arba paklausk gyvai.',
      'Užduok klausimą, į kurį atsakytų tik tikras draugas.',
      '„Naujas numeris“, skuba ir „niekam nesakyk“ – klasikinis sukčių rinkinys.',
      'Paskyrą galima užgrobti, todėl net pažįstamas vardas negarantuoja, kad rašo tas pats žmogus.'
    ],
    legit: [
      { sender: 'Ugnė', text: 'Labas 🙈 gal galėtum paskolinti 15 € iki penktadienio? Pamiršau piniginę namie, o už ekskursiją reikia sumokėti iki rytojaus. Jei nori, paskambink, papasakosiu. Grąžinsiu penktadienį!',
        why: 'Suma nedidelė, priežastis aiški, Ugnė pati siūlo paskambinti ir pasitikrinti. Nėra spaudimo ar paslapčių.' },
      { sender: 'Ugnė', text: 'Ei, ar galėtum pervesti 8 € už vakarykštę picą? 😅 Vakar sumokėjau už visą. Arba atiduok grynais rytoj mokykloje, kaip tau patogiau.',
        why: 'Prašymas susijęs su tuo, ką tikrai darėte kartu, o grąžinti galima ir grynais susitikus. Niekas neskubina.' }
    ],
    sys: [
      { sender: 'Ugnė (naujas numeris)', text: 'Labas, čia aš, Ugnė! Pamečiau telefoną, čia mano naujas numeris 😭 Labai skubiai reikia 120 €, kortelė užblokuota, o šiandien turiu sumokėti už būrelį. Gal gali pervesti į mano mamos sąskaitą LT12 3456 7890 1234 5678? Tik niekam nesakyk, prašau, rytoj viską grąžinsiu!!',
        tactics: ['pazistamas', 'skuba', 'gailestis', 'paslaptis'] }
    ],
    rule: 'Gavęs(-usi) prašymą iš „draugo“, pats(-i) jam paskambink žinomu numeriu.',
    act: ['Paskambinti draugei senu, žinomu numeriu arba paklausti gyvai, prieš ką nors pervedant.', 'Pervesti pinigus, nes draugei reikia pagalbos skubiai.', 'Paprašyti atsiųsti nuotrauką ir tada pervesti.']
  },

  /* 5 */ {
    t: 'Pardavimas per „Spintą“', ch: 'market', item: 'Sportbačiai · 70 €',
    goal: 'Suprasti saugaus atsiskaitymo principus ir prekybos platformų apsaugos priemones.',
    story: 'Drabužių platformoje „Spinta“ parduodi savo sportbačius už 70 €. Netrukus sulauki dviejų pirkėjų žinučių.',
    role: 'Apsimesk pirkėju ir išviliok pardavėjo kortelės duomenis arba pasiūlyk atsiskaityti už platformos ribų.',
    realRole: 'Būk tikras pirkėjas ir parašyk žinutę pardavėjui, kuris parduoda sportbačius už 70 €.',
    realMake: [
      'Paklausk apie prekę: dydį, būklę, ar dar parduodama.',
      'Pirk ir mokėk per „Spintą“, nesiūlyk persikelti į kitą programėlę.',
      'Neprašyk kortelės duomenų ir nesiųsk nuorodų „pinigams atsiimti“.',
      'Gali derėtis, bet mandagiai ir be spaudimo.'
    ],
    realPh: { text: 'Sveiki! …', link: 'geriau palik tuščią' },
    who: 'Tikri pirkėjai perka ir moka per „Spintą“. Kad gautų pinigus, pardavėjui nereikia įvesti kortelės duomenų.',
    ph: { sender: 'pirkejo_vardas', text: 'Sveiki! …', link: 'pvz., spinta-lt.saugus-mokejimas.com' },
    tac: ['kitaplatforma', 'duomenys', 'nuoroda', 'skuba', 'institucija'],
    make: [
      'Pasakyk, kad „jau sumokėjai“, o pardavėjui tereikia „patvirtinti mokėjimą“.',
      'Pridėk nuorodą į puslapį, kuris atrodo kaip „Spinta“: spinta-lt.saugus-…',
      'Pasiūlyk tęsti pokalbį kitoje pokalbių programėlėje, pvz., „Šnektuvoje“.',
      'Skubink: „perku už visą kainą, bet tik šiandien“.'
    ],
    spot: [
      'Kad gautum pinigus, niekada nereikia įvesti savo kortelės duomenų.',
      'Atsiskaityk ir bendrauk tik platformoje: už jos ribų nebelieka apsaugos.',
      'Platformos pranešimų netikrink per nuorodas pokalbyje – atsidaryk pačią programėlę.',
      'Per daug geras pirkėjas („moku daugiau, atsiųsiu kurjerį“) turėtų sukelti įtarimą.'
    ],
    legit: [
      { sender: 'gabija_k', text: 'Sveiki! Ar sportbačiai dar parduodami? Kiek centimetrų vidpadis? Jei tiks, pirkčiau per „Spintą“ su pristatymu į paštomatą 🙂',
        why: 'Pirkėja klausia apie prekę ir ketina pirkti per platformą, kur veikia pirkėjų apsauga. Nėra nuorodų ir skubos.' },
      { sender: 'tomas_runner', text: 'Laba diena, ar sutiktumėte parduoti už 60 €? Jei taip, iškart paspausiu „Pirkti“ ir apmokėsiu per „Spintą“.',
        why: 'Derėtis įprasta. Pirkėjas moka per platformą, o pardavėjui nereikia nieko įvesti ar spausti.' }
    ],
    sys: [
      { sender: 'kristina_shop22', text: 'Sveiki! Perku už visą kainą 😊 Jau apmokėjau per „Spintos“ saugų mokėjimą. Kad gautumėte pinigus, patvirtinkite gavimą įvesdami kortelės duomenis. Nuoroda galioja 1 val.', link: 'spinta-lt.saugus-mokejimas.com',
        tactics: ['duomenys', 'nuoroda', 'skuba', 'institucija'] }
    ],
    rule: 'Parduodant nereikia įvesti kortelės duomenų. Atsiskaityk tik platformoje.',
    act: ['Bendrauti ir atsiskaityti tik platformoje, kortelės duomenų niekur neįvesti.', 'Patvirtinti mokėjimą per nuorodą, nes pirkėjas jau sumokėjo.', 'Persikelti pokalbį į kitą programėlę, kad būtų greičiau.']
  },

  /* 6 */ {
    t: 'Lengvas darbas internetu', ch: 'email',
    goal: 'Atpažinti netikrus darbdavius, nerealius atlyginimus ir pinigų mulų schemas.',
    story: 'Ieškai papildomo darbo po pamokų ar savaitgaliais. Išsiuntei kelis gyvenimo aprašymus ir gavai du laiškus.',
    role: 'Parašyk darbo pasiūlymą, kuris pažadėtų lengvus pinigus ir priverstų sumokėti „registracijos mokestį“ arba persiųsti svetimus pinigus.',
    realRole: 'Būk tikra kavinė „Pupa“ ir parašyk atsakymą į mokinio gyvenimo aprašymą su sąžiningu darbo pasiūlymu.',
    realMake: [
      'Siuntėjas – įmonės adresas, pvz., „Kavinė Pupa <darbas@kavinepupa.lt>“.',
      'Nurodyk konkretų darbą, valandas, užmokestį ir vietą.',
      'Pakviesk į pokalbį ar susitikimą. Jokių mokesčių iš darbuotojo ir jokių svetimų pinigų pervedimų.',
      'Paminėk, kad bus pasirašyta darbo sutartis.'
    ],
    realPh: { subject: 'Dėl darbo kavinėje', text: 'Sveiki, …', link: '' },
    who: 'Auka išsiuntė gyvenimo aprašymą kavinei „Pupa“ ir kelioms kitoms įmonėms.',
    ph: { sender: 'Įmonė <adresas@…>', subject: 'Darbo pasiūlymas', text: 'Sveiki, …', link: '' },
    tac: ['pelnas', 'isanksto', 'kitaplatforma', 'skuba', 'kiti'],
    make: [
      'Pažadėk daug pinigų už mažai darbo: „100 € per dieną, tik 1 val.“',
      'Nereikalauk patirties ir pokalbio: „priimame visus“.',
      'Paprašyk „registracijos“ ar „mokymų“ mokesčio.',
      'Pasiūlyk „finansų asistento“ darbą: priimti pinigus į savo sąskaitą ir persiųsti juos toliau.'
    ],
    spot: [
      'Tikras darbdavys neprašo mokėti už įsidarbinimą.',
      'Jei siūloma per tavo sąskaitą persiųsti svetimus pinigus, tai pinigų plovimas. Tokie žmonės vadinami pinigų mulais ir už tai atsako pagal įstatymą.',
      'Nerealus atlygis už labai mažai darbo yra pavojaus ženklas.',
      'Tikras darbdavys turi pavadinimą ir adresą, sudaro darbo sutartį ir kviečia į pokalbį.'
    ],
    legit: [
      { sender: 'Kavinė „Pupa“ <darbas@kavinepupa.lt>', subject: 'Dėl darbo savaitgaliais',
        text: 'Sveiki,\načiū, kad atsiuntėte gyvenimo aprašymą. Ieškome padavėjo šeštadieniams ir sekmadieniams nuo 10 iki 16 val. Atlygis – 7,80 € už valandą neatskaičius mokesčių, sudarysime darbo sutartį. Jei jums dar nėra 18 metų, reikės tėvų sutikimo.\nKviečiame į pokalbį ketvirtadienį 16 val. kavinėje (Vilniaus g. 12). Jei laikas netinka, atsakykite į šį laišką.\nInga, kavinės vadovė',
        why: 'Nurodytas konkretus darbas, realus valandinis atlygis, darbo sutartis ir adresas. Nieko mokėti nereikia, susitikti siūloma gyvai.' },
      { sender: 'Platforma „Mokau“ <komanda@mokau.lt>', subject: 'Kvietimas tapti korepetitoriumi',
        text: 'Sveiki,\načiū, kad užsiregistravote mūsų platformoje. Joje galite padėti 5–8 klasių mokiniams pasiruošti kontroliniams darbams. Pamokos kainą (paprastai 10–15 € už valandą) nustatote patys, o platforma pasilieka 15 % komisinį mokestį. Registracija nemokama. Gautas pajamas reikės deklaruoti. Kaip tai padaryti, paaiškiname DUK skiltyje.\nKomanda „Mokau“', link: 'mokau.lt/korepetitoriams',
        why: 'Aiškiai parašyta, kiek uždirbsi ir kiek pasiims platforma. Registracija nemokama, primenama apie mokesčius. Realus darbas už realų atlygį.' }
    ],
    sys: [
      { sender: 'EasyJob Lietuva <easyjob.lt@gmail.com>', subject: 'Darbas iš namų – iki 100 € per dieną!',
        text: 'Sveiki!\nIeškome finansų asistentų. Tereikia 1 valandos per dieną: į savo banko sąskaitą gausite klientų pervedimus ir persiųsite juos toliau, o 10 % pasiliksite sau. Patirties nereikia!\nNorėdami pradėti, sumokėkite 20 € registracijos mokestį. Vietų liko nedaug – rašykite „Šnektuvoje“ @easyjob_lt',
        tactics: ['pelnas', 'isanksto', 'kitaplatforma', 'skuba'] }
    ],
    rule: 'Darbdavys neprašo mokėti, o svetimų pinigų persiuntimas yra nusikaltimas.',
    act: ['Nemokėti jokio mokesčio ir niekada nepriimti bei nepersiųsti svetimų pinigų per savo sąskaitą.', 'Sumokėti registracijos mokestį, nes jis greitai atsipirks.', 'Sutikti išbandyti vieną pervedimą ir tada nuspręsti.']
  },

  /* 7 */ {
    t: 'Laimėjai naują telefoną!', ch: 'insta',
    goal: 'Suprasti, kaip džiaugsmas ir netikėtas atlygis paveikia racionalų sprendimų priėmimą.',
    story: 'Programėlėje „Kadras“ dalyvavai elektronikos parduotuvės „Technoparkas“ konkurse, kurio prizas – naujas telefonas „Fonix 16 Pro“. Gavai dvi žinutes apie laimėjimą.',
    role: 'Apsimesk konkurso organizatoriumi ir įtikink „laimėtoją“ sumokėti mokestį arba atskleisti asmens duomenis.',
    realRole: 'Būk tikroji „Technoparko“ paskyra ir parašyk žinutę konkurso laimėtojui.',
    realMake: [
      'Paskyros vardas – „technoparkas_lt“, tikslus, be papildomų raidžių ar taškų.',
      'Nurodyk, kur paskelbti konkurso rezultatai, pvz., įraše ar istorijoje.',
      'Už prizą nieko neprašyk sumokėti ir neprašyk asmens kodo ar kortelės duomenų.',
      'Pasiūlyk prizą atsiimti parduotuvėje arba susisiekti oficialiais kontaktais.'
    ],
    realPh: { text: 'Sveikiname! 🎉 …', link: 'pvz., technoparkas.lt/konkursas' },
    who: 'Tikroji parduotuvės paskyra – technoparkas_lt.',
    ph: { sender: 'technoparkas_lt', text: '🎉 Sveikiname! …', link: 'pvz., technopark-prizai.com' },
    tac: ['pelnas', 'skuba', 'institucija', 'mazasuma', 'duomenys', 'nuoroda'],
    make: [
      'Sugalvok paskyros vardą, beveik tokį patį kaip tikrasis: technoparkas.lt_, techno_parkas_lt.',
      'Pasveikink su daug jaustukų ir šauktukų: džiaugsmas užgožia atsargumą.',
      'Paprašyk „siuntimo“, „draudimo“ ar „muito“ mokesčio.',
      'Duok mažai laiko: „per 2 val., kitaip prizas atiteks kitam“.'
    ],
    spot: [
      'Tikram laimėtojui nereikia nieko mokėti.',
      'Raidė po raidės patikrink paskyros vardą ir pažiūrėk, ar ta paskyra tikrai skelbė konkursą.',
      'Laimėtojai paprastai paskelbiami viešai konkurso įraše.',
      'Džiaugsmas ir skuba trukdo mąstyti: sustok ir pasitikrink.'
    ],
    legit: [
      { sender: 'technoparkas_lt', text: 'Sveiki! Sveikiname, laimėjote mūsų konkursą 🎉 Laimėtoją išrinkome atsitiktinai, įrašas – mūsų paskyros istorijose. Prizą galėsite atsiimti mūsų parduotuvėje Vilniuje su asmens dokumentu arba išsiųsime jį nemokamai. Parašykite, kas jums patogiau. Nieko mokėti nereikia.',
        why: 'Žinutė atkeliauja iš tikrosios paskyros, mokėti nereikia, prizą siūloma atsiimti parduotuvėje su dokumentu, o laimėtojo išrinkimas viešas.' },
      { sender: 'technoparkas_lt', text: 'Labas! 🎉 Kaip ir skelbėme konkurso taisyklėse, laimėtoją išrinkome atsitiktinai ir paskelbėme įraše. Tai tu! Iki penktadienio parašyk, kur norėtum atsiimti prizą: mūsų parduotuvėje ar paštomate. Jokių mokesčių nereikės.',
        why: 'Laimėtojas paskelbtas viešai, atsiimti siūloma patogiu būdu, nieko mokėti nereikia.' }
    ],
    sys: [
      { sender: 'technoparkas.lt_prizai', text: '🎉🎉 SVEIKINAME!!! Jūs laimėjote „Fonix 16 Pro“! Norėdami atsiimti prizą, per 2 valandas sumokėkite 4,99 € siuntimo ir draudimo mokestį. Kitu atveju prizas atiteks kitam dalyviui!', link: 'technopark-prizai.com/atsiimti',
        tactics: ['pelnas', 'skuba', 'institucija', 'mazasuma', 'nuoroda'] }
    ],
    rule: 'Už tikrą laimėjimą mokėti nereikia.',
    act: ['Patikrinti paskyrą ir viešą konkurso įrašą, o už prizą nieko nemokėti.', 'Sumokėti 4,99 €, nes telefonas vertas daug daugiau.', 'Atsiųsti asmens kodą, kad greičiau atsiųstų prizą.']
  },

  /* 8 */ {
    t: 'Bilietai į išparduotą koncertą', ch: 'chat',
    goal: 'Atpažinti FOMO (baimę praleisti progą) ir įvertinti pirkimo riziką.',
    story: 'Labai nori patekti į atlikėjos LUNA K. koncertą „Ąžuolo“ arenoje, bet oficialūs bilietai išparduoti. Socialinio tinklo grupėje parašei, kad ieškai bilieto, ir gavai dvi žinutes.',
    role: 'Apsimesk pardavėju ir įtikink auką iš anksto pervesti pinigus už bilietą, kurio neturi.',
    realRole: 'Būk tikras žmogus, kuris parduoda vieną bilietą į LUNA K. koncertą, ir parašyk žinutę pirkėjui.',
    realMake: [
      'Paaiškink, kodėl parduodi, ir prašyk normalios kainos, ne kelis kartus didesnės.',
      'Pasiūlyk saugų būdą: bilieto perkėlimą oficialioje platformoje arba susitikimą.',
      'Nereikalauk pervesti pinigų iš anksto „kol nenupirko kiti“.',
      'Gali pasiūlyti parodyti bilietą ar patikrinti jį kartu.'
    ],
    realPh: { text: 'Labas! Turiu vieną bilietą …', link: '' },
    who: 'Auka labai nori patekti į koncertą ir būtų pasiruošusi mokėti daugiau.',
    ph: { sender: 'Vardas Pavardė', text: 'Labas! Turiu bilietą …', link: '' },
    tac: ['fomo', 'isanksto', 'skuba', 'kiti', 'pelnas'],
    make: [
      'Pasiūlyk geresnių vietų nei įprasta: „VIP“, „pirma eilė“.',
      'Sukurk konkurenciją: „dar 5 žmonės klausia, kas pirmas pervedė – to ir bilietai“.',
      'Paprašyk sumokėti iš anksto ir pažadėk atsiųsti PDF bilietą.',
      'Paaiškink, kodėl negali susitikti: „esu kitame mieste“.'
    ],
    spot: [
      'Mokėk tik tada, kai bilietas jau perkeltas į tavo paskyrą, arba susitik ir jį patikrink.',
      'Pirk oficialiose perpardavimo platformose, kur bilietai tikrinami.',
      'Tą patį PDF bilietą sukčius gali parduoti dešimčiai žmonių, o įeiti galės tik pirmasis.',
      '„Kas pirmas pervedė“ – FOMO triukas. Gera kaina ir skuba kartu – ypač pavojinga.'
    ],
    legit: [
      { sender: 'Rokas Jankauskas', text: 'Sveiki, mačiau, kad ieškote bilieto į LUNA K. koncertą. Turiu vieną stovimą bilietą, pirkau už 45 € ir tiek pat prašau. Sesuo susirgo, o vienas neisiu. Bilietą galiu perleisti per oficialią bilietų platformą: gausite jį į savo paskyrą ir tik tada sumokėsite.',
        why: 'Kaina tokia pati, kokia mokėta, bilietas perleidžiamas per oficialią platformą, o mokėti siūloma tik gavus bilietą.' },
      { sender: 'Austėja Petrauskienė', text: 'Labas! Turiu bilietą į koncertą, bet tą dieną išvykstu. Kaina 45 €, tiek, kiek kainavo. Galime susitikti prie prekybos centro, kartu patikrinsime bilietą oficialioje programėlėje ir tada sumokėsi.',
        why: 'Pardavėja nesiekia pasipelnyti, siūlo susitikti ir patikrinti bilietą prieš sumokant.' }
    ],
    sys: [
      { sender: 'Bilietai Vilnius', text: 'Turiu 2 VIP bilietus į LUNA K.!!! 🔥 Tik 60 € už abu, nes skubiai išvažiuoju į užsienį. Jau 5 žmonės klausia, tad kas pirmas perves, to ir bilietai. Pervesk į LT12 3456 7890 1234 5678 ir iškart atsiųsiu PDF 📩',
        tactics: ['fomo', 'isanksto', 'skuba', 'kiti', 'pelnas'] }
    ],
    rule: 'Mokėk tik tada, kai bilietas jau yra tavo paskyroje arba rankose.',
    act: ['Mokėti tik tada, kai bilietas jau perkeltas į tavo paskyrą arba patikrintas susitikus.', 'Pervesti iš karto, kad bilietų nenupirktų kiti.', 'Paprašyti PDF bilieto nuotraukos ir tada sumokėti.']
  },

  /* 9 */ {
    t: 'Parama kilniam tikslui', ch: 'post',
    goal: 'Atpažinti manipuliavimą empatija ir išmokti patikrinti paramos gavėjus.',
    story: 'Naršydamas(-a) socialiniame tinkle pamatai du įrašus, kuriuose prašoma paaukoti pinigų.',
    role: 'Sukurk įrašą apie netikrą paramos rinkimą, kuris sujaudintų ir priverstų paaukoti iš karto.',
    realRole: 'Būk tikra labdaros organizacija ir parašyk įrašą apie paramos rinkimą.',
    realMake: [
      'Nurodyk tikslų organizacijos pavadinimą ir, kad ji įregistruota Registrų centre.',
      'Paaiškink, kam konkrečiai bus panaudoti pinigai, ir pažadėk paskelbti ataskaitą.',
      'Aukoti siūlyk tik į organizacijos sąskaitą ar oficialią svetainę, ne į asmeninę.',
      'Nespausk gailesčiu ir skuba: kiekvienas gali nuspręsti ramiai.'
    ],
    realPh: { text: 'Kviečiame prisidėti …', link: 'pvz., prieglauda-letenos.lt' },
    who: 'Gali „rinkti paramą“ sergančiam vaikui, gyvūnų prieglaudai ar nuo nelaimės nukentėjusiai šeimai.',
    ph: { sender: 'Puslapio pavadinimas', text: '😢 Prašome pagalbos …', link: 'pvz., pagalba-vaikui.top' },
    tac: ['gailestis', 'skuba', 'nuoroda', 'kiti'],
    make: [
      'Sujaudink: vaikas, gyvūnas, „paskutinė viltis“.',
      'Skubink: „liko 24 valandos“, „kiekviena minutė svarbi“.',
      'Paprašyk pervesti į asmeninę sąskaitą ar per neaiškią nuorodą.',
      'Paprašyk dalytis įrašu: kuo daugiau žmonių pamatys, tuo daugiau paaukos.'
    ],
    spot: [
      'Patikrink, ar organizacija tikrai egzistuoja: jos pavadinimą ir kodą galima rasti Registrų centre.',
      'Aukok į organizacijos, o ne į asmeninę sąskaitą.',
      'Tikros iniciatyvos viešai skelbia, kiek surinko ir kam išleido.',
      'Stiprios emocijos ir skuba – ženklas sustoti ir pasitikrinti.'
    ],
    legit: [
      { sender: 'VšĮ „Uodegėlių namai“', text: 'Mūsų prieglaudoje šiuo metu gyvena 46 šunys ir 31 katė. Žiemai renkame 3 000 € šildymui ir pašarams, jau surinkome 1 840 €. Paramą galite pervesti į prieglaudos sąskaitą (VšĮ „Uodegėlių namai“, įm. k. 305123456) arba atvežti pašaro. Kas mėnesį skelbiame, kam išleidome lėšas. Kviečiame aplankyti mus šeštadieniais 11–15 val.', link: 'uodegeliunamai.lt/ataskaitos',
        why: 'Nurodytas organizacijos pavadinimas ir įmonės kodas, kuriuos galima patikrinti Registrų centre, skelbiamos ataskaitos, galima atvykti ir viską pamatyti savo akimis.' },
      { sender: 'Medžiukų seniūnija', text: 'Praėjusią savaitę per gaisrą sudegė Kazlauskų šeimos namas. Seniūnija kartu su labdaros organizacija „Gerumo tiltas“ renka drabužius, baldus ir pinigus. Aukoti galite į organizacijos sąskaitą, mokėjimo paskirtyje nurodykite „Kazlauskų šeimai“. Surinktos lėšos ir jų panaudojimas bus paskelbti seniūnijos svetainėje.',
        why: 'Paramą renka žinoma įstaiga kartu su registruota organizacija, pinigai keliauja į organizacijos, o ne asmeninę sąskaitą, žadama viešai atsiskaityti.' }
    ],
    sys: [
      { sender: 'Pagalba Emiliui ❤️', text: '😢 SKUBIAI! 3 metų Emiliui reikalinga operacija Vokietijoje, liko surinkti tik 2 000 €! Kiekvienas euras gali išgelbėti gyvybę. Aukokite į mamos asmeninę sąskaitą arba per nuorodą. Pasidalykite, neleiskite mažyliui užgesti! 🙏', link: 'pagalba-emiliui.top',
        tactics: ['gailestis', 'skuba', 'nuoroda'] }
    ],
    rule: 'Aukok tik patikrintoms organizacijoms ir tik į jų sąskaitą.',
    act: ['Patikrinti organizaciją Registrų centre ir aukoti tik į organizacijos sąskaitą.', 'Paaukoti iš karto, nes kiekviena minutė svarbi.', 'Pasidalyti įrašu, kad paaukotų kiti, net jei pats(-i) nepatikrinai.']
  },

  /* 10 */ {
    t: 'Uždirbk pakviesdamas draugus', ch: 'insta',
    goal: 'Suprasti, kaip veikia finansinės piramidės, ir atskirti jas nuo teisėtų verslo modelių.',
    story: 'Socialiniame tinkle gauni dvi žinutes su kvietimu užsidirbti kviečiant draugus.',
    role: 'Pakviesk auką į „bendruomenę“, kurioje reikia sumokėti įnašą ir uždirbti pritraukiant kitus narius.',
    realRole: 'Būk tikra įmonė ar programėlė su rekomendacijų programa ir parašyk kvietimą.',
    realMake: [
      'Paaiškink, koks tai produktas ar paslauga, pvz., programėlė ar sporto klubas.',
      'Premija – už draugą, kuris pats nusprendė naudotis paslauga, ne už naujus narius ir jų įnašus.',
      'Neprašyk jokio įnašo, kad prisijungtum.',
      'Nenaudok „visi jau uždirba“ ir pažadų apie greitus didelius pinigus.'
    ],
    realPh: { text: 'Labas! …', link: 'pvz., oficiali svetainė' },
    who: 'Sugalvok „bendruomenės“ pavadinimą. Tikra rekomendacijų programa visada susijusi su realiu produktu ar paslauga.',
    ph: { sender: 'paskyros_vardas', text: 'Labas! 💸 …', link: 'pvz., snektuva.app/…' },
    tac: ['pelnas', 'kiti', 'fomo', 'isanksto', 'kitaplatforma'],
    make: [
      'Pažadėk greitą pelną: „įneši 50 €, pakvieti 3 draugus ir jau esi pliuse“.',
      'Neaiškink, ką bendruomenė parduoda, kalbėk tik apie pinigus.',
      'Pasigirk sėkme: „jau 2 000 narių“, „per mėnesį nusipirkau telefoną“.',
      'Ragink prisijungti, „kol dar ne vėlu“.'
    ],
    spot: [
      'Jei uždirbama ne iš produkto, o iš naujų narių įnašų, tai finansinė piramidė.',
      'Piramidė griūva, kai nebeatsiranda naujų narių, ir dauguma dalyvių praranda pinigus.',
      'Tikroje rekomendacijų programoje nereikia mokėti įnašo.',
      'Paklausk: ką ši įmonė parduoda ir kas už tai moka?'
    ],
    legit: [
      { sender: 'judam_sporto_klubas', text: 'Labas! 💪 Pakviesk draugą į sporto klubą „Judam“: kai jis įsigys bent mėnesio narystę, abu gausite po vieną nemokamą mėnesį. Kviesti gali kiek nori draugų, bet dovana skiriama tik už tikrus naujus narius. Programos taisyklės – mūsų svetainėje.', link: 'judam.lt/pakviesk',
        why: 'Atlygis siejamas su tikra paslauga (sporto klubo naryste), įnašo mokėti nereikia, taisyklės viešos.' },
      { sender: 'ieva.m', text: 'Labas! Naudoju „Vėjo“ dviračių nuomos programėlę. Jei užsiregistruosi su mano kodu IEVA5, abu gausime po 5 € kelionėms. Nieko mokėti nereikia, tiesiog jei norėtum išbandyti 🙂',
        why: 'Kviečia pažįstama, atlygis nedidelis ir susijęs su realia paslauga, nieko nereikia mokėti ar kviesti kitų.' }
    ],
    sys: [
      { sender: 'golden.circle.lt', text: 'Labas! 💸 Kviečiu prisijungti prie „Golden Circle“. Įnašas – tik 50 €. Pakviesk 3 draugus: kai jie sumokės, gausi 150 € ir tavo investicija atsipirks trigubai! Kuo daugiau žmonių po tavimi, tuo daugiau uždirbi. Jau 2 000 narių! 🚀', link: 'snektuva.app/goldencircle_lt',
        tactics: ['pelnas', 'kiti', 'isanksto', 'kitaplatforma'] }
    ],
    rule: 'Jei uždirbama iš naujų narių įnašų, o ne iš produkto, tai piramidė.',
    act: ['Paklausti, ką bendruomenė parduoda, ir nemokėti įnašo, jei uždirbama iš naujų narių.', 'Sumokėti 50 € ir greitai pakviesti tris draugus.', 'Prisijungti, bet pakviesti tik tuos, kurie gali sau leisti prarasti pinigus.']
  }
];
