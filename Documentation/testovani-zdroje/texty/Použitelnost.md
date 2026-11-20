# Testování a analýzy, použitelnost: Studentský bazar učebnic ČZU

Použitelnost jsme posuzovali třemi způsoby: změřili jsme průchod šesti hlavními úlohami, prošli web podle deseti Nielsenových heuristik a připravili scénář testu s uživateli. **Test s lidmi zatím neproběhl.** Tento dokument proto obsahuje výsledky měření a inspekce, ne výpovědi účastníků. Scénář pro test s lidmi i pro AI agenta je v příloze a jeho výsledky sem doplníme.

## Zdroje nálezů

| Zdroj | Co to je | Stav |
| --- | --- | --- |
| Měření | Skript `Documentation/testovani-zdroje/pouzitelnost.mjs` projde úlohy na webu a zapíše počty kroků, polohu tlačítek a chování po návratu zpět. Doplňuje ho automatický průchod webem ve třech prohlížečích | Hotovo 20. 11. 2026 |
| Inspekce | Průchod webem podle Nielsenových heuristik, každý nález má postup, jak ho zopakovat | Hotovo 20. 11. 2026 |
| AI agent | Průchod úlohami podle scénáře nad snímky obrazovek | Připraveno, neprovedeno |
| Lidé | Test se 3 až 5 studenty podle scénáře | Připraveno, neprovedeno |

## Úlohy a počet kroků

Krok je jedno kliknutí nebo jedno vyplněné pole. Měřili jsme nejkratší cestu z úvodní stránky, u nákupu z detailu knihy.

{{ulohy}}

Všech šest úloh jde dokončit. Nejdelší je nákup: osm kroků, z toho dvě pole formuláře a zaškrtnutí souhlasu. Nákup bez registrace přitom nevyžaduje nic kromě e-mailu, telefonu a souhlasu.

![Katalog: filtr fakulty, ceny a řazení](katalog.png)

## Nálezy

Závažnost: 1 kosmetická vada, 2 malý problém, 3 velký problém, 4 úlohu nejde dokončit.

| Č. | Nález | Heuristika | Závažnost | Zdroj | Jak zopakovat |
| --- | --- | --- | --- | --- | --- |
| 1 | Chybová hláška, která se objeví po opuštění pole, posune obsah pod sebou. Kliknutí, kterým uživatel pole opustil, pak mine cíl. | 5 Prevence chyb | 3 | Měření | V pokladně klikni do e-mailu, nic nevyplň a klikni na zaškrtávátko souhlasu. Nezaškrtne se. Stejně v prodeji u názvu a štítku fakulty. |
| 2 | Prodej nemá kroky v historii prohlížeče. Tlačítko Zpět odejde ze stránky a rozepsaný inzerát zmizí. | 3 Kontrola a svoboda | 2 | Měření | V prodeji zvol „Přidej novou“, vyplň název a stiskni Zpět v prohlížeči. |
| 3 | Pokladnu jde odeslat klávesou Enter, prodej ne. | 4 Konzistence | 2 | Měření | V prodeji vyplň název a stiskni Enter. Nic se nestane. |
| 4 | Odkaz na obchodní podmínky v pokladně otevře podmínky ve stejném panelu. Po návratu je formulář v testovacích sestaveních Firefoxu a WebKitu prázdný, v Chromiu zůstane vyplněný. | 3 Kontrola a svoboda | 2 | Měření | Vyplň pokladnu, klikni na „obchodními podmínkami“ a vrať se zpět. |
| 5 | Katalog si po návratu z detailu pamatuje fakultu, ale řazení, cenový limit a rozepsané hledání vrátí na výchozí. | 7 Flexibilita | 2 | Měření | V katalogu zvol PEF, „Nejlevnější“ a cenu do 200 Kč, otevři knihu a vrať se zpět. |
| 6 | Na úvodu jsou štítky všech sedmi fakult, ale tři z nich (FLD, FTZ, IVP) nemají žádnou knihu a vedou na prázdný katalog. Ve filtru katalogu jsou stejné fakulty vypnuté. | 4 Konzistence | 2 | Měření | Na úvodu klikni na štítek FLD. |
| 7 | Košík ve vzhledu B má na počítači hlavní tlačítko u spodního okraje okna 1440 × 900: s jednou knihou je vidět jen zčásti, se třemi je celé pod okrajem. Text tlačítka se láme na dva řádky. | 8 Minimalismus | 2 | Měření | S knihou v košíku otevři `kosik.html?varianta=b` v okně 1440 × 900. |
| 8 | Kniha „Obecná genetika“ má cenu 0 Kč a jde „koupit“ zadarmo. | 5 Prevence chyb | 1 | Měření | Vyhledej knihu v katalogu. |
| 9 | Po smazání dvou inzerátů a jednom „Vrátit zpět“ lišta oznámí starší smazaný inzerát a neřekne, co se právě obnovilo. | 1 Viditelnost stavu | 1 | Inspekce | V účtu na záložce Moje knihy smaž dva inzeráty a klikni na „Vrátit zpět“. |
| 10 | V košíku je u knihy štítek stavu (například „Zachovalá“), ale nikde není vysvětlená stupnice. V detailu knihy stav chybí úplně. | 10 Nápověda | 1 | Inspekce | Porovnej detail knihy a košík. |
| 11 | Pokladna a platba neříkají, že jde o ukázku. Účet je přitom označený „Ukázkový účet, fiktivní data“. | 1 Viditelnost stavu | 1 | Inspekce | Projdi nákup až po „Zaplaceno“. |

Nálezy 2, 4 a 5 se týkají návratu tlačítkem Zpět. Měřili jsme je v testovacích sestaveních prohlížečů, která si stránku při návratu nepamatují. Skutečný Firefox nebo Safari stránku někdy obnoví i s rozepsaným obsahem, takže se tyto nálezy u části uživatelů neprojeví. Ve skutečných prohlížečích jsme je neověřovali.

![Nález 1: chyby pod poli posouvají formulář](pokladna-chyby.png)

![Nález 7: košík B, hlavní tlačítko je až pod souhrnem](kosik-b.png)

## Co funguje dobře

| Heuristika | Co web dělá |
| --- | --- |
| 1 Viditelnost stavu | Odznak s počtem knih u košíku, kroky nákupu 01 až 03, odpočet rezervace, stav objednávky v účtu |
| 3 Kontrola a svoboda | Smazaný inzerát jde vrátit, kroky nákupu fungují s tlačítkem Zpět, košík přežije zavření okna |
| 5 Prevence chyb | Pole ceny propustí jen číslice, tlačítko pro pokračování je u prázdného košíku vypnuté |
| 6 Rozpoznání místo vzpomínání | Shrnutí objednávky je vidět ve všech krocích, při prodeji je vidět náhled inzerátu a částka po provizi |
| 9 Pomoc při chybách | Chyby jsou u pole, česky a říkají, co udělat; prázdné stavy nabízejí další krok |

## Srovnání košíku A a B

A/B test na návštěvnících neproběhl (viz dokument Zpracování A/B testování). Úvodní studie počítala s tím, že chybějící data doplní poznatky z testu použitelnosti. Tady je, co jde zjistit měřením:

{{kosik-ab}}

- Na počítači v okně 1440 × 900 je ve vzhledu A hlavní tlačítko i celková cena vidět hned po načtení. Ve vzhledu B je tlačítko s jednou knihou vidět jen zčásti a se třemi knihami je pod okrajem i s celkovou cenou.
- Na mobilu o výšce 844 px je u jedné knihy tlačítko ve vzhledu B vidět a ve vzhledu A ne. V nižším okně 390 × 664 nebo se třemi knihami není vidět ani v jednom.
- Vzhled B má víc textu (sloupec prodávající, pruh výhod) a delší stránku.
- Počet kroků k pokladně je stejný, v obou jedno kliknutí.

Měření samo neřekne, který vzhled studenti dokončí častěji. Hypotézu ze studie (známé rozložení e-shopu pomůže) proto nepotvrzujeme ani nevyvracíme. Scénář v příloze obsahuje úlohu, která oba vzhledy porovná s lidmi.

![Košík A na mobilu](kosik-a-mobil.png)

![Košík B na mobilu](kosik-b-mobil.png)

## Doporučení

| Pořadí | Co udělat | Nálezy |
| --- | --- | --- |
| 1 | Vyhradit pod poli místo pro chybovou hlášku, aby formulář neposkakoval | 1 |
| 2 | Otevírat obchodní podmínky v novém panelu | 4 |
| 3 | Sjednotit prodej s pokladnou: skutečný formulář, Enter, kroky v adrese | 2, 3 |
| 4 | Ve vzhledu B zkrátit text tlačítka a dostat souhrn výš | 7 |
| 5 | Uložit řazení a cenový limit katalogu do adresy | 5 |
| 6 | Na úvodu ukázat jen fakulty, které mají knihy, nebo prázdné označit | 6 |
| 7 | Doplnit vysvětlení stavu knihy a opravit cenu 0 Kč | 8, 10 |

Žádný z nálezů jsme v této fázi neopravovali. Jsou to změny chování a vzhledu, o kterých má rozhodnout tým po testu s lidmi.
