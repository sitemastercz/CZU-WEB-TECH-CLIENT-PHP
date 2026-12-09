# Testování a analýzy, použitelnost: Studentský bazar učebnic ČZU

Použitelnost jsme posuzovali třemi způsoby: změřili jsme nejkratší cestu šesti hlavními úlohami, prošli web podle deseti Nielsenových heuristik a provedli kognitivní průchod podle pěti person. Při průchodu podle person jsme šest úloh ze scénáře testu (příloha) prošli v roli typických uživatelů a u každé úlohy zaznamenali kliknutí, vyplněná pole, slepé uličky a chybová hlášení.

## Zdroje nálezů

| Zdroj | Co to je | Kdy |
| --- | --- | --- |
| Měření | Skript `Documentation/testovani-zdroje/pouzitelnost.mjs` projde úlohy na webu a zapíše počty kroků, polohu tlačítek a chování po návratu zpět. Doplňuje ho automatický průchod webem ve třech prohlížečích | 20. 11. 2026 |
| Inspekce | Průchod webem podle Nielsenových heuristik, každý nález má postup, jak ho zopakovat | 20. 11. 2026 |
| Persony | Kognitivní průchod šesti úlohami ze scénáře v roli pěti typických uživatelů, na mobilu 390 × 844 px a na počítači 1366 × 768 px | 8. 12. 2026 |

## Úlohy a počet kroků

Krok je jedno kliknutí nebo jedno vyplněné pole. Měřili jsme nejkratší cestu z úvodní stránky, u nákupu z detailu knihy.

{{ulohy}}

Všech šest úloh jde dokončit. Nejdelší je nákup: osm kroků, z toho dvě pole formuláře a zaškrtnutí souhlasu. Nákup bez registrace přitom nevyžaduje nic kromě e-mailu, telefonu a souhlasu.

![Katalog: filtr fakulty, ceny a řazení](katalog.png)

## Průchod podle person

Nejkratší cesta ukazuje, co web umožňuje. Persony ukazují, kudy by šli různí studenti a kde by se zasekli. Před každou personou jsme vymazali úložiště prohlížeče, aby košík i účet začínaly znovu, a zadávali jen vymyšlené kontaktní údaje.

| Č. | Persona | Zařízení | Košík | Jak se na webu chová |
| --- | --- | --- | --- | --- |
| 1 | Prvák, na webu poprvé | Mobil | A | Spoléhá na viditelné popisky a nabídky na úvodu. Když neví, zkouší nejdřív informační stránky, až potom účet. |
| 2 | Student ve spěchu | Mobil | B | Chce nejkratší cestu, bere první výsledek, nečte vedlejší texty. Telefon zadá bez předvolby. |
| 3 | Opatrný student, řeší platbu | Počítač | A | Chce vědět, kdo prodává a v jakém stavu je kniha. Čte podmínky a výsledky si ověřuje. |
| 4 | Netechnický student | Mobil | B | Drží se hlavního menu, přehlíží drobné prvky, kód předmětu píše malými písmeny. |
| 5 | Zkušený prodejce z PEF | Počítač | A | Skripta už prodával. Vyplňuje formuláře celé a hledá chybějící funkce (stav knihy, fotky). |

Všech 30 průchodů (5 person × 6 úloh) skončilo potvrzením na obrazovce. Ověřeně splněných bylo 20: u úloh 3 a 4 web ohlásil „Kniha je v katalogu“, ale inzerát se neobjevil v Moje knihy ani v katalogu (nález 2).

| Úloha | Potvrzeno webem | Ověřeně splněno | Kliknutí, medián (rozpětí) | Slepé uličky |
| --- | --- | --- | --- | --- |
| Ú1 Skripta k ESE14E | 5 z 5 | 5 z 5 | 3 (2–3) | 0 |
| Ú2 Nákup Biochemie | 5 z 5 | 5 z 5 | 8 (8–11) | 1 |
| Ú3 Prodej Agrochemie za 200 Kč | 5 z 5 | 0 z 5 | 4 (3–5) | 0 |
| Ú4 Nová kniha | 5 z 5 | 0 z 5 | 4 (4–5) | 3 |
| Ú5 Potvrzení vložení do boxu | 5 z 5 | 5 z 5 | 2 (2–4) | 2 |
| Ú6 PEF od nejlevnějších | 5 z 5 | 5 z 5 | 3 (3–3) | 0 |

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

## Nálezy

Závažnost: 1 kosmetická vada, 2 malý problém, 3 velký problém, 4 úlohu nejde dokončit.

| Č. | Nález | Heuristika | Závažnost | Zdroj | Jak zopakovat |
| --- | --- | --- | --- | --- | --- |
| 1 | Chybová hláška, která se objeví po opuštění pole, posune obsah pod sebou. Kliknutí, kterým uživatel pole opustil, pak mine cíl. | 5 Prevence chyb | 3 | Měření | V pokladně klikni do e-mailu, nic nevyplň a klikni na zaškrtávátko souhlasu. Nezaškrtne se. Stejně v prodeji u názvu a štítku fakulty. |
| 2 | Po prodeji web ohlásí „Kniha je v katalogu“, ale inzerát není v Moje knihy ani v katalogu. Uživatel nepozná, jestli se prodej povedl. | 1 Viditelnost stavu | 3 | Persony | Prodej Agrochemii za 200 Kč a otevři účet, záložku Moje knihy. |
| 3 | Prodej nemá kroky v historii prohlížeče. Tlačítko Zpět odejde ze stránky a rozepsaný inzerát zmizí. | 3 Kontrola a svoboda | 2 | Měření | V prodeji zvol „Přidej novou“, vyplň název a stiskni Zpět v prohlížeči. |
| 4 | Pokladnu jde odeslat klávesou Enter, prodej ne. | 4 Konzistence | 2 | Měření | V prodeji vyplň název a stiskni Enter. Nic se nestane. |
| 5 | Odkaz na obchodní podmínky v pokladně otevře podmínky ve stejném panelu. Po návratu je formulář v testovacích sestaveních Firefoxu a WebKitu prázdný, v Chromiu zůstane vyplněný. | 3 Kontrola a svoboda | 2 | Měření | Vyplň pokladnu, klikni na „obchodními podmínkami“ a vrať se zpět. |
| 6 | Katalog si po návratu z detailu pamatuje fakultu, ale řazení, cenový limit a rozepsané hledání vrátí na výchozí. | 7 Flexibilita | 2 | Měření | V katalogu zvol PEF, „Nejlevnější“ a cenu do 200 Kč, otevři knihu a vrať se zpět. |
| 7 | Na úvodu jsou štítky všech sedmi fakult, ale tři z nich (FLD, FTZ, IVP) nemají žádnou knihu a vedou na prázdný katalog. Ve filtru katalogu jsou stejné fakulty vypnuté. | 4 Konzistence | 2 | Měření | Na úvodu klikni na štítek FLD. |
| 8 | Košík ve vzhledu B má na počítači hlavní tlačítko u spodního okraje okna: v okně 1440 × 900 je s jednou knihou vidět jen zčásti, v okně 1366 × 768 je celé pod okrajem. Text tlačítka se láme na dva řádky. | 8 Minimalismus | 2 | Měření, persony | S knihou v košíku otevři `kosik.html?varianta=b` v okně 1440 × 900. |
| 9 | Formulář nové knihy neoznačuje povinná pole. Že je kód předmětu povinný, se uživatel dozví až z chyby po odeslání. | 5 Prevence chyb | 2 | Persony | V prodeji zvol „Přidej novou“, vyplň jen název a cenu a odešli. |
| 10 | Detail knihy neukazuje stav ani prodávajícího, košík A ukazuje stav, ale ne prodávajícího. Stupnice stavu (například „Používaná“) není nikde vysvětlená. | 10 Nápověda | 2 | Inspekce, persony | Porovnej detail knihy, košík A a košík B. |
| 11 | Platba nemá pole pro kartu a po kliknutí na „Zaplatit“ rovnou ukáže „Zaplaceno“. Pokladna ani platba neříkají, že jde o ukázku, účet přitom označený „Ukázkový účet, fiktivní data“ je. | 1 Viditelnost stavu | 2 | Inspekce, persony | Projdi nákup až po „Zaplaceno“. |
| 12 | Návod, co udělat s prodanou knihou, je jen v účtu. Tlačítko Vloženo je pod první obrazovkou na mobilu (1038 px při výšce okna 844 px) i na počítači (885 px při 768 px). | 6 Rozpoznání místo vzpomínání | 2 | Persony | Otevři účet, záložku Prodeje, v okně 390 × 844. |
| 13 | Formulář prodeje nemá pole pro stav knihy, i když košík B stav u knihy ukazuje. | 4 Konzistence | 2 | Persony | Porovnej formulář nové knihy a košík B. |
| 14 | Kniha „Obecná genetika“ má cenu 0 Kč a jde „koupit“ zadarmo. | 5 Prevence chyb | 1 | Měření | Vyhledej knihu v katalogu. |
| 15 | Po smazání dvou inzerátů a jednom „Vrátit zpět“ lišta oznámí starší smazaný inzerát a neřekne, co se právě obnovilo. | 1 Viditelnost stavu | 1 | Inspekce | V účtu na záložce Moje knihy smaž dva inzeráty a klikni na „Vrátit zpět“. |
| 16 | Stránka „Zaplaceno“ ukazuje v souhrnu „0 knih“ a vedle toho celkovou cenu 165 Kč. | 4 Konzistence | 1 | Persony | Dokonči nákup jedné knihy. |
| 17 | Formulář prodeje má předvyplněnou doporučenou cenu (u Agrochemie 260 Kč) a u nové knihy předvybranou fakultu PEF. Uživatel je musí vědomě přepsat. | 5 Prevence chyb | 1 | Persony | V prodeji vyber Agrochemii, pak zvol „Přidej novou“. |
| 18 | Lišta cookies zakryje na mobilu při prvním načtení spodní pětinu úvodu (167 px z 844 px). | 8 Minimalismus | 1 | Persony | Otevři úvod v okně 390 × 844 bez uloženého souhlasu. |
| 19 | Mobilní hlavička nemá hledání, je jen na úvodu a v katalogu. | 7 Flexibilita | 1 | Persony | Otevři jakoukoli stránku kromě úvodu a katalogu v okně 390 × 844. |

Nálezy 3, 5 a 6 se týkají návratu tlačítkem Zpět. Měřili jsme je v testovacích sestaveních prohlížečů, která si stránku při návratu nepamatují. Skutečný Firefox nebo Safari stránku někdy obnoví i s rozepsaným obsahem, takže se tyto nálezy u části uživatelů neprojeví. Ve skutečných prohlížečích jsme je neověřovali.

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

A/B test na návštěvnících neproběhl (viz dokument Zpracování A/B testování). Úvodní studie počítala s tím, že chybějící data doplní poznatky z testu použitelnosti. Oba vzhledy jsme proto porovnali měřením a průchodem podle person. Měření:

{{kosik-ab}}

- Na počítači v okně 1440 × 900 je ve vzhledu A hlavní tlačítko i celková cena vidět hned po načtení. Ve vzhledu B je tlačítko s jednou knihou vidět jen zčásti a se třemi knihami je pod okrajem i s celkovou cenou. V nižším okně 1366 × 768 je tlačítko B celé pod okrajem a k jeho zobrazení je potřeba posunout stránku o 162 px.
- Na mobilu o výšce 844 px je u jedné knihy tlačítko ve vzhledu B vidět a ve vzhledu A ne (136 px pod okrajem). V nižším okně 390 × 664 nebo se třemi knihami není vidět ani v jednom.
- Vzhled B má víc textu (sloupec prodávající, pruh výhod) a delší stránku.
- Počet kroků k pokladně je stejný, v obou jedno kliknutí. Z košíku do odeslání objednávky vedou v obou vzhledech 3 kliknutí a 2 pole.

Tři srovnávací otázky ze scénáře jsme v průchodu podle person vyhodnotili podle toho, co je na první obrazovce vidět:

| Otázka | Mobil 390 × 844 | Počítač 1366 × 768 |
| --- | --- | --- |
| Kde je rychleji vidět, jak pokračovat? | B, tlačítko je vidět bez posunu | A, v B je tlačítko pod okrajem okna |
| Kde je přehlednější, co kupuji a kolik zaplatím? | B, na první obrazovce je stav, prodávající, doprava i celkem | B má víc údajů o knize, A má celkovou cenu bez posunu |
| Který působí důvěryhodněji? | B, ukazuje prodávajícího a pruh výhod | B, ze stejného důvodu |

Na mobilu tedy vychází lépe vzhled B, na počítači je k tlačítku rychlejší vzhled A a důvěru víc podporuje B. Který vzhled studenti dokončí častěji, ukáže až měření na návštěvnících. Hypotézu ze studie proto nepotvrzujeme ani nevyvracíme, vyhodnocení je v dokumentu Zpracování A/B testování.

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

Žádný z nálezů jsme v této fázi neopravovali. Jsou to změny chování a vzhledu, o kterých rozhodne tým.

## Omezení

- Průchod podle person je inspekční metoda. Ukáže, kde web brání v dokončení úlohy, ale ne jak často se to stane skutečným studentům.
- Cesty person jsme stanovili předem podle jejich popisu, takže průchody na sobě nejsou nezávislé.
- Měřili jsme kliknutí a polohy prvků, ne čas, který člověk stráví čtením a rozhodováním.
