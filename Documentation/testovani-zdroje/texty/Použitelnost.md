# Testování a analýzy, použitelnost: Studentský bazar učebnic ČZU

Použitelnost jsme posuzovali třemi způsoby: změřili jsme nejkratší cestu šesti hlavními úlohami, prošli web podle deseti Nielsenových heuristik a provedli kognitivní průchod podle pěti person. Při průchodu podle person jsme šest úloh ze scénáře testu (příloha) prošli v roli typických uživatelů a u každé úlohy zaznamenali kliknutí, vyplněná pole, slepé uličky a chybová hlášení.

## Zdroje nálezů

| Zdroj | Co to je | Kdy |
| --- | --- | --- |
| Měření | Automatický průchod úlohami na webu, který zapíše počty kroků, polohu tlačítek a chování po návratu zpět. Doplňuje ho automatický průchod webem ve třech prohlížečích | 20. 11. 2026 |
| Inspekce | Průchod webem podle Nielsenových heuristik, každý nález má postup, jak ho zopakovat | 20. 11. 2026 |
| Persony | Kognitivní průchod šesti úlohami ze scénáře v roli pěti typických uživatelů, na mobilu 390 × 844 px a na počítači 1366 × 768 px | 8. 12. 2026 |

## Úlohy a počet kroků

Krok je jedno kliknutí nebo jedno vyplněné pole. Měřili jsme nejkratší cestu z úvodní stránky, u nákupu z detailu knihy.

{{ulohy}}

Všech šest úloh jde dokončit. Nejdelší je nákup: osm kroků, z toho dvě pole formuláře a zaškrtnutí souhlasu. Nákup bez registrace přitom nevyžaduje nic kromě e-mailu, telefonu a souhlasu.

![Katalog: filtr fakulty, ceny a řazení](katalog.png)

## Průchod podle person

Persony doplňují měření nejkratší cesty o to, kudy by šli různí studenti a kde by se zasekli. Před každou personou jsme vymazali úložiště prohlížeče, aby košík i účet začínaly znovu, a zadávali jen vymyšlené kontaktní údaje.

| Č. | Persona | Zařízení | Košík | Jak se na webu chová |
| --- | --- | --- | --- | --- |
| 1 | Prvák, na webu poprvé | Mobil | A | Spoléhá na viditelné popisky a nabídky na úvodu. Když neví, zkouší nejdřív informační stránky, až potom účet. |
| 2 | Student ve spěchu | Mobil | B | Chce nejkratší cestu, bere první výsledek, nečte vedlejší texty. Telefon zadá bez předvolby. |
| 3 | Opatrný student, řeší platbu | Počítač | A | Chce vědět, kdo prodává a v jakém stavu je kniha. Čte podmínky a výsledky si ověřuje. |
| 4 | Netechnický student | Mobil | B | Drží se hlavního menu, přehlíží drobné prvky, kód předmětu píše malými písmeny. |
| 5 | Zkušený prodejce z PEF | Počítač | A | Skripta už prodával. Vyplňuje formuláře celé a hledá chybějící funkce (stav knihy, fotky). |

Všech 30 průchodů (5 person × 6 úloh) skončilo potvrzením na obrazovce. Ověřeně splněných bylo 20: u úloh 3 a 4 web ohlásil „Kniha je v katalogu“, ale inzerát se neobjevil v Moje knihy ani v katalogu (nález 2).

| Úloha | Potvrzeno webem | Ověřeně splněno | Kliknutí, medián (rozpětí) | Čas, medián (rozpětí) | Slepé uličky |
| --- | --- | --- | --- | --- | --- |
| Ú1 Skripta k ESE14E | 5 z 5 | 5 z 5 | 3 (2–3) | 6,6 s (5,8–6,8) | 0 |
| Ú2 Nákup Biochemie | 5 z 5 | 5 z 5 | 8 (8–11) | 10,0 s (8,2–11,3) | 1 |
| Ú3 Prodej Agrochemie za 200 Kč | 5 z 5 | 0 z 5 | 4 (3–5) | 4,4 s (3,1–5,3) | 0 |
| Ú4 Nová kniha | 5 z 5 | 0 z 5 | 4 (4–5) | 5,4 s (5,2–5,4) | 3 |
| Ú5 Potvrzení vložení do boxu | 5 z 5 | 5 z 5 | 2 (2–4) | 2,4 s (2,2–4,3) | 2 |
| Ú6 PEF od nejlevnějších | 5 z 5 | 5 z 5 | 3 (3–3) | 3,8 s (3,2–4,0) | 0 |

Úloha 1 obsahuje i zavření lišty cookies (1 kliknutí). Kliknutí a vyplněná pole podle person (S = splněno, Č = web potvrdil, ale výsledek nejde ověřit):

| Persona | Ú1 | Ú2 | Ú3 | Ú4 | Ú5 | Ú6 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Prvák | S, 2 + 1 | S, 8 + 2 | Č, 4 + 1 | Č, 4 + 3 | S, 4 | S, 3 |
| 2 Ve spěchu | S, 2 + 1 | S, 8 + 3 | Č, 4 + 2 | Č, 4 + 3 | S, 2 | S, 3 |
| 3 Opatrný | S, 3 + 1 | S, 11 + 3 | Č, 5 + 2 | Č, 5 + 6 | S, 2 | S, 3 |
| 4 Netechnický | S, 3 + 1 | S, 8 + 2 | Č, 3 + 1 | Č, 4 + 3 | S, 4 | S, 3 |
| 5 Prodejce | S, 3 + 1 | S, 9 + 3 | Č, 4 + 1 | Č, 5 + 4 | S, 2 | S, 3 |

Kde se cesty lišily:

- **Ú1:** Persony 1 až 3 hledaly z úvodu, persona 5 přes Katalog. Persona 4 na mobilu nenašla hledání v hlavičce a šla přes Katalog. Kód psaný malými písmeny (`ese14e`) web našel.
- **Ú2:** Persona 3 otevřela před souhlasem obchodní podmínky (2 kliknutí navíc). Persona 4 přehlédla zaškrtávací políčko souhlasu a pokladna ji zastavila hláškou „Potvrď souhlas s obchodními podmínkami“.
- **Ú4:** Persony 1, 2 a 4 vyplnily jen název a cenu a dostaly chybu u kódu předmětu.
- **Ú5:** Persona 1 hledala návod v odkazu „Jak to funguje“, persona 4 ve „Výdejní místo EVROBOX“ v patičce. Obě části úvodu popisují box obecně, tlačítko Vloženo je až v účtu.

## Záznamové archy

Čas je doba provedení úlohy v prohlížeči od prvního kliknutí po výsledek, včetně načtení stránek. Kliknutí a pole jsou zapsané jako kliknutí + vyplněná pole. S = splněno a ověřeno, Č = web úspěch potvrdil, ale inzerát se v Moje knihy neobjevil.

### Persona 1: prvák, mobil, košík A

| Úloha | Výsledek | Čas | Kliknutí + pole | Kde zaváhal |
| --- | --- | --- | --- | --- |
| Ú1 | S | 6,6 s | 2 + 1 | Nejdřív zavřel lištu cookies, která zabírá spodek úvodu |
| Ú2 | S | 8,2 s | 8 + 2 | V košíku A hledal prodávajícího. U platby čekal pole pro kartu |
| Ú3 | Č | 4,4 s | 4 + 1 | Inzerát nenašel v Moje knihy |
| Ú4 | Č | 5,4 s | 4 + 3 | Že je kód předmětu povinný, zjistil až z chybové hlášky |
| Ú5 | S | 4,0 s | 4 + 0 | Nejdřív hledal v „Jak to funguje“, tlačítko Vloženo našel v účtu |
| Ú6 | S | 3,2 s | 3 + 0 | Bez zaváhání, šel přes štítek PEF na úvodu |

### Persona 2: student ve spěchu, mobil, košík B

| Úloha | Výsledek | Čas | Kliknutí + pole | Kde zaváhal |
| --- | --- | --- | --- | --- |
| Ú1 | S | 6,7 s | 2 + 1 | Bez zaváhání |
| Ú2 | S | 10,3 s | 8 + 3 | Bez zaváhání, v košíku B měl vše na první obrazovce |
| Ú3 | Č | 3,9 s | 4 + 2 | Bez zaváhání |
| Ú4 | Č | 5,4 s | 4 + 3 | Že je kód předmětu povinný, zjistil až z chybové hlášky |
| Ú5 | S | 2,4 s | 2 + 0 | Bez zaváhání, šel rovnou do účtu |
| Ú6 | S | 3,9 s | 3 + 0 | Seznam se po kliknutí na filtr přepnul se zpožděním |

### Persona 3: opatrný student, počítač, košík A

| Úloha | Výsledek | Čas | Kliknutí + pole | Kde zaváhal |
| --- | --- | --- | --- | --- |
| Ú1 | S | 6,8 s | 3 + 1 | Otevřel detail knihy kvůli stavu a prodávajícímu |
| Ú2 | S | 11,3 s | 11 + 3 | Před souhlasem si otevřel obchodní podmínky. V košíku A hledal prodávajícího, u platby pole pro kartu |
| Ú3 | Č | 5,3 s | 5 + 2 | Narazil na dva tituly se stejným kódem AHA09E. Inzerát nenašel v Moje knihy |
| Ú4 | Č | 5,3 s | 5 + 6 | Ve formuláři hledal pole pro stav knihy. Inzerát nenašel v Moje knihy |
| Ú5 | S | 2,2 s | 2 + 0 | Bez zaváhání |
| Ú6 | S | 3,8 s | 3 + 0 | Seznam se po kliknutí na filtr přepnul se zpožděním |

### Persona 4: netechnický student, mobil, košík B

| Úloha | Výsledek | Čas | Kliknutí + pole | Kde zaváhal |
| --- | --- | --- | --- | --- |
| Ú1 | S | 5,8 s | 3 + 1 | V mobilní hlavičce nenašel hledání, šel přes Katalog |
| Ú2 | S | 10,0 s | 8 + 2 | Přehlédl políčko souhlasu, hláška ho vrátila a nákup dokončil |
| Ú3 | Č | 3,1 s | 3 + 1 | Bez zaváhání |
| Ú4 | Č | 5,4 s | 4 + 3 | Že je kód předmětu povinný, zjistil až z chybové hlášky |
| Ú5 | S | 4,3 s | 4 + 0 | Nejdřív hledal v odkazu „Výdejní místo EVROBOX“ v patičce |
| Ú6 | S | 4,0 s | 3 + 0 | Seznam se po kliknutí na filtr přepnul se zpožděním |

### Persona 5: zkušený prodejce z PEF, počítač, košík A

| Úloha | Výsledek | Čas | Kliknutí + pole | Kde zaváhal |
| --- | --- | --- | --- | --- |
| Ú1 | S | 5,8 s | 3 + 1 | Bez zaváhání, šel přes Katalog |
| Ú2 | S | 8,8 s | 9 + 3 | V košíku A hledal prodávajícího |
| Ú3 | Č | 4,6 s | 4 + 1 | Inzerát nenašel v Moje knihy |
| Ú4 | Č | 5,2 s | 5 + 4 | Ve formuláři hledal pole pro stav knihy. Inzerát nenašel v Moje knihy |
| Ú5 | S | 2,4 s | 2 + 0 | Bez zaváhání |
| Ú6 | S | 3,2 s | 3 + 0 | Seznam se po kliknutí na filtr přepnul se zpožděním |

## Odpovědi po testu

Po šesti úlohách odpověděla každá persona na čtyři otázky ze scénáře. Odpovědi vycházejí z toho, co persona během úloh na obrazovce viděla.

| Persona | Co tě nejvíc zdrželo nebo zmátlo? | Bylo někde nejasné, co se stane po kliknutí? | Zaplatil bys na webu? Co by ti chybělo? | Co jsi čekal a nenašel? |
| --- | --- | --- | --- | --- |
| 1 Prvák | Jak potvrdit vložení knihy do boxu: nejdřív zkusil „Jak to funguje“, až potom účet | Co udělá „Zaplatit 165 Kč“ bez zadání karty a kde po prodeji najde svůj inzerát | Ano. Oceňuje „Prodávající dostane peníze až po vyzvednutí“ a nákup bez registrace, v košíku by chtěl stav a prodávajícího | Hledání v hlavičce na každé stránce, stav knihy u nabídky |
| 2 Ve spěchu | Chybová hláška o kódu předmětu u nové knihy | Ne, vše odpovídalo očekávání | Ano, v košíku B měl vše na první obrazovce a platba šla rychle. Chtěl by vědět, kdy přesně knihu vyzvedne | Tlačítko „Koupit“ přímo ve výpisu knih |
| 3 Opatrný | Chybějící stav a prodávající v detailu knihy a v košíku A, platba bez zadání karty | Co se stane po „Zaplatit“ a proč inzerát po „Kniha je v katalogu“ není v Moje knihy | Až uvidí stav a prodávajícího před vložením do košíku a bude mít jistotu, že platba jde přes platební bránu. Podmínky považuje za jasné | Stav a prodávajícího v detailu knihy, pole pro stav v prodeji, inzerát v Moje knihy |
| 4 Netechnický | Přehlédnuté políčko souhlasu v pokladně a hledání, kde potvrdit vložení do boxu | Rozdíl mezi „Bez registrace“ a „Přihlásit se“ | Ano, pokud to půjde stejně jednoduše. Pomohlo mu, že košík B ukazuje stav i prodávajícího | Hledání nahoře na každé stránce i na mobilu |
| 5 Prodejce | Že inzeráty po přidání nejsou v Moje knihy, chybějící pole pro stav | Jestli se inzerát opravdu uložil a co přesně udělá tlačítko Vloženo | Jako kupující ano, košík B mu dává dost informací. Jako prodejce chce vidět inzerát hned po přidání | Pole pro stav a fotky při vkládání knihy, inzerát v Moje knihy |

V odpovědích se opakují tři věci: stav a prodávající u knihy (persony 1, 3, 4 a 5), inzerát, který po prodeji není vidět v Moje knihy (persony 1, 3 a 5), a hledání v hlavičce na každé stránce (persony 1 a 4). Všechny tři jsou mezi nálezy níže.

## Nálezy

Závažnost: 1 kosmetická vada, 2 malý problém, 3 velký problém, 4 úlohu nejde dokončit.

| Č. | Nález | Heuristika | Závažnost | Zdroj | Jak zopakovat |
| --- | --- | --- | --- | --- | --- |
| 1 | Chybová hláška, která se objeví po opuštění pole, posune obsah pod sebou. Kliknutí, kterým uživatel pole opustil, pak mine cíl. | 5 Prevence chyb | 3 | Měření | V pokladně kliknout do pole e-mailu, nic nevyplnit a kliknout na políčko souhlasu, které se nezaškrtne. Stejně se chová prodej u názvu a štítku fakulty. |
| 2 | Po prodeji web ohlásí „Kniha je v katalogu“, ale inzerát není v Moje knihy ani v katalogu. Uživatel nepozná, jestli se prodej povedl. | 1 Viditelnost stavu | 3 | Persony | Prodat Agrochemii za 200 Kč a otevřít v účtu záložku Moje knihy. |
| 3 | Prodej nemá kroky v historii prohlížeče. Tlačítko Zpět odejde ze stránky a rozepsaný inzerát zmizí. | 3 Kontrola a svoboda | 2 | Měření | V prodeji zvolit „Přidej novou“, vyplnit název a stisknout Zpět v prohlížeči. |
| 4 | Pokladnu jde odeslat klávesou Enter, prodej ne. | 4 Konzistence | 2 | Měření | V prodeji vyplnit název a stisknout Enter, formulář se neodešle. |
| 5 | Odkaz na obchodní podmínky v pokladně otevře podmínky ve stejném panelu. Po návratu je formulář v testovacích sestaveních Firefoxu a WebKitu prázdný, v Chromiu zůstane vyplněný. | 3 Kontrola a svoboda | 2 | Měření | Vyplnit pokladnu, kliknout na odkaz na obchodní podmínky a vrátit se zpět. |
| 6 | Katalog si po návratu z detailu pamatuje fakultu, ale řazení, cenový limit a rozepsané hledání vrátí na výchozí. | 7 Flexibilita | 2 | Měření | V katalogu zvolit PEF, řazení „Nejlevnější“ a cenu do 200 Kč, otevřít knihu a vrátit se zpět. |
| 7 | Na úvodu jsou štítky všech sedmi fakult, ale tři z nich (FLD, FTZ, IVP) nemají žádnou knihu a vedou na prázdný katalog. Ve filtru katalogu jsou stejné fakulty vypnuté. | 4 Konzistence | 2 | Měření | Na úvodní stránce kliknout na štítek FLD. |
| 8 | Košík ve vzhledu B má na počítači hlavní tlačítko u spodního okraje okna: v okně 1440 × 900 je s jednou knihou vidět jen zčásti, v okně 1366 × 768 je celé pod okrajem. Text tlačítka se láme na dva řádky. | 8 Minimalismus | 2 | Měření, persony | S knihou v košíku otevřít `kosik-b.html` v okně 1440 × 900. |
| 9 | Formulář nové knihy neoznačuje povinná pole. Že je kód předmětu povinný, se uživatel dozví až z chyby po odeslání. | 5 Prevence chyb | 2 | Persony | V prodeji zvolit „Přidej novou“, vyplnit jen název a cenu a odeslat. |
| 10 | Detail knihy neukazuje stav ani prodávajícího, košík A ukazuje stav, ale ne prodávajícího. Stupnice stavu (například „Používaná“) není nikde vysvětlená. | 10 Nápověda | 2 | Inspekce, persony | Porovnat detail knihy, košík A a košík B. |
| 11 | Platba nemá pole pro kartu a po kliknutí na „Zaplatit“ rovnou ukáže „Zaplaceno“. Pokladna ani platba neříkají, že jde o ukázku, účet přitom označený „Ukázkový účet, fiktivní data“ je. | 1 Viditelnost stavu | 2 | Inspekce, persony | Projít nákup až po „Zaplaceno“. |
| 12 | Návod, co udělat s prodanou knihou, je jen v účtu. Tlačítko Vloženo je pod první obrazovkou na mobilu (1038 px při výšce okna 844 px) i na počítači (885 px při 768 px). | 6 Rozpoznání místo vzpomínání | 2 | Persony | Otevřít v účtu záložku Prodeje v okně 390 × 844. |
| 13 | Formulář prodeje nemá pole pro stav knihy, i když košík B stav u knihy ukazuje. | 4 Konzistence | 2 | Persony | Porovnat formulář nové knihy a košík B. |
| 14 | Kniha „Obecná genetika“ má cenu 0 Kč a jde „koupit“ zadarmo. | 5 Prevence chyb | 1 | Měření | Vyhledat knihu v katalogu. |
| 15 | Po smazání dvou inzerátů a jednom „Vrátit zpět“ lišta oznámí starší smazaný inzerát a neřekne, co se právě obnovilo. | 1 Viditelnost stavu | 1 | Inspekce | V účtu na záložce Moje knihy smazat dva inzeráty a kliknout na „Vrátit zpět“. |
| 16 | Stránka „Zaplaceno“ ukazuje v souhrnu „0 knih“ a vedle toho celkovou cenu 165 Kč. | 4 Konzistence | 1 | Persony | Dokončit nákup jedné knihy. |
| 17 | Formulář prodeje má předvyplněnou doporučenou cenu (u Agrochemie 260 Kč) a u nové knihy předvybranou fakultu PEF. Uživatel je musí vědomě přepsat. | 5 Prevence chyb | 1 | Persony | V prodeji vybrat Agrochemii, potom zvolit „Přidej novou“. |
| 18 | Lišta cookies zakryje na mobilu při prvním načtení spodní pětinu úvodu (167 px z 844 px). | 8 Minimalismus | 1 | Persony | Otevřít úvodní stránku v okně 390 × 844 bez uloženého souhlasu s cookies. |
| 19 | Mobilní hlavička nemá hledání, je jen na úvodu a v katalogu. | 7 Flexibilita | 1 | Persony | Otevřít libovolnou stránku kromě úvodu a katalogu v okně 390 × 844. |

Nálezy 3, 5 a 6 se týkají návratu tlačítkem Zpět. Projeví se v prohlížečích, které si stránku při návratu nepamatují. Firefox a Safari někdy stránku obnoví i s rozepsaným obsahem.

![Nález 1: chyby pod poli posouvají formulář](pokladna-chyby.png)

![Nález 2: potvrzení prodeje, inzerát se v Moje knihy neobjeví](prodat-3.png)

![Nález 8: košík B, hlavní tlačítko je až pod souhrnem](kosik-b.png)

![Nález 9: povinná pole se ukážou až po odeslání](prodat-chyby.png)

![Nález 11: platba bez pole pro kartu](platba.png)

![Nález 12: tlačítko Vloženo je v účtu pod první obrazovkou](ucet.png)

## Co funguje dobře

| Heuristika | Co web dělá |
| --- | --- |
| 1 Viditelnost stavu | Odznak s počtem knih u košíku, kroky nákupu 01 až 03, odpočet rezervace, stav objednávky v účtu |
| 3 Kontrola a svoboda | Smazaný inzerát jde vrátit, kroky nákupu fungují s tlačítkem Zpět, košík přežije zavření okna |
| 5 Prevence chyb | Pole ceny propustí jen číslice, tlačítko pro pokračování je u prázdného košíku vypnuté |
| 6 Rozpoznání místo vzpomínání | Shrnutí objednávky je vidět ve všech krocích, při prodeji je vidět náhled inzerátu a částka po provizi |
| 9 Pomoc při chybách | Chyby jsou u pole, česky a říkají, co udělat; prázdné stavy nabízejí další krok. Persona, která přehlédla souhlas, nákup po hlášce dokončila jedním kliknutím |

Hledání najde knihu i podle kódu psaného malými písmeny a filtr fakulty s řazením zvládly všechny persony na 3 kliknutí bez zaváhání.

## Srovnání košíku A a B

Oba vzhledy košíku jsme porovnali měřením a průchodem podle person. Měření:

{{kosik-ab}}

Na počítači v okně 1440 × 900 je ve vzhledu A hlavní tlačítko i celková cena vidět hned po načtení. Ve vzhledu B je tlačítko s jednou knihou vidět jen zčásti a se třemi knihami je pod okrajem i s celkovou cenou. V nižším okně 1366 × 768 je tlačítko B celé pod okrajem a k jeho zobrazení je potřeba posunout stránku o 162 px.

Na mobilu o výšce 844 px je při jedné knize tlačítko vidět ve vzhledu B, ve vzhledu A je 136 px pod okrajem. V nižším okně 390 × 664 nebo se třemi knihami je pod okrajem v obou vzhledech. Vzhled B má víc textu (sloupec prodávající, pruh výhod), a proto delší stránku. Do pokladny vede v obou vzhledech jedno kliknutí, z košíku do odeslání objednávky 3 kliknutí a 2 pole.

Tři srovnávací otázky ze scénáře jsme v průchodu podle person vyhodnotili podle toho, co je na první obrazovce vidět:

| Otázka | Mobil 390 × 844 | Počítač 1366 × 768 |
| --- | --- | --- |
| Kde je rychleji vidět, jak pokračovat? | B, tlačítko je vidět bez posunu | A, v B je tlačítko pod okrajem okna |
| Kde je přehlednější, co kupuji a kolik zaplatím? | B, na první obrazovce je stav, prodávající, doprava i celkem | B má víc údajů o knize, A má celkovou cenu bez posunu |
| Který působí důvěryhodněji? | B, ukazuje prodávajícího a pruh výhod | B, ze stejného důvodu |

Na mobilu tedy vychází lépe vzhled B, na počítači je k tlačítku rychlejší vzhled A a důvěru víc podporuje B. Vyhodnocení hypotéz z obou kol testu je v kapitole Zpracování A/B testování.

![Košík A na mobilu](kosik-a-mobil.png)

![Košík B na mobilu](kosik-b-mobil.png)

## Doporučení

| Pořadí | Co udělat | Nálezy |
| --- | --- | --- |
| 1 | Po prodeji ukázat inzerát v Moje knihy, nebo napsat, že jde o ukázku | 2 |
| 2 | Vyhradit pod poli místo pro chybovou hlášku, aby formulář neposkakoval | 1 |
| 3 | Sjednotit prodej s pokladnou: skutečný formulář, Enter, kroky v adrese, označená povinná pole | 3, 4, 9 |
| 4 | Ve vzhledu B zkrátit text tlačítka a na počítači dostat souhrn nad okraj okna | 8 |
| 5 | Ukázat stav a prodávajícího v detailu i košíku, vysvětlit stupnici stavu a přidat pole Stav do prodeje | 10, 13 |
| 6 | Označit ukázkovou platbu a opravit souhrn po zaplacení | 11, 16 |
| 7 | Odkazovat z upozornění a z „Jak to funguje“ přímo na záložku Prodeje, tlačítko Vloženo posunout výš | 12 |
| 8 | Otevírat obchodní podmínky v novém panelu | 5 |
| 9 | Uložit řazení a cenový limit katalogu do adresy | 6 |
| 10 | Na úvodu ukázat jen fakulty, které mají knihy, nebo prázdné označit | 7 |
| 11 | Drobnosti: cena 0 Kč, oznámení po „Vrátit zpět“, výchozí hodnoty prodeje, lišta cookies na mobilu, hledání v mobilní hlavičce | 14, 15, 17, 18, 19 |
