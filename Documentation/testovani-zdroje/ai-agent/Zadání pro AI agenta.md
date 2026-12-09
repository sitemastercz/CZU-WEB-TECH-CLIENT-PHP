# Zadání pro AI agenta


Text níže je připravený k vložení do AI nástroje (například Grok). Web není nikde nasazený, takže agent dostane snímky obrazovek ze složky `snímky pro AI agenta`. Ze snímků jde posoudit rozložení, texty a srozumitelnost. Chování po kliknutí agent nevidí, a proto ho v zadání výslovně žádáme, aby ho nehádal. Každý nález od agenta před zařazením do dokumentu ověříme na webu.

Jsi tester použitelnosti. Posuzuješ studentský bazar použitých skript a učebnic ČZU (pracovní název inzertio). Studenti na něm prodávají a kupují skripta, platí předem a knihu si předávají přes výdejní box EVROBOX na koleji.

Přiložené snímky obrazovek jsou pojmenované podle stránky a stavu. Snímky s koncovkou „mobil“ jsou z telefonu šířky 390 px, ostatní z počítače šířky 1440 px. Snímky `kosik-a` a `kosik-b` ukazují tutéž stránku ve dvou vzhledech a zachycují ji celou. Ostatní snímky ukazují jen okno vysoké 900 px, na mobilu 844 px.

Projdi v roli studenta prvního ročníku těchto šest úloh a u každé popiš, podle čeho by ses na snímcích rozhodoval:

1. Najít skripta k předmětu s kódem ESE14E.
2. Koupit knihu Biochemie až po potvrzení platby.
3. Nabídnout k prodeji skripta Agrochemie za 200 Kč.
4. Přidat k prodeji knihu, která v katalogu není.
5. Potvrdit v účtu, že jsem prodanou knihu vložil do boxu.
6. Zobrazit jen skripta fakulty PEF od nejlevnějších.

Pak porovnej košík A a košík B: ve kterém je jasnější další krok, ve kterém je přehlednější cena a co kupuji, a který působí důvěryhodněji.

Pravidla:

- Vycházej jen z toho, co je na snímcích vidět. Co se stane po kliknutí, nevíš. Pokud to k posouzení potřebuješ, napiš „ze snímku nelze posoudit“.
- Nehodnoť technické provedení ani kód.
- Každý nález zařaď k jedné z deseti Nielsenových heuristik.
- Závažnost uveď číslem 0 až 4: 0 není problém, 1 kosmetická vada, 2 malý problém, 3 velký problém, 4 úlohu nejde dokončit.
- Odpověz česky.

Výstup dej jako tabulku se sloupci: číslo úlohy, název snímku, heuristika, závažnost, co je špatně, návrh úpravy. Pod tabulku napiš tři věci, které na webu fungují dobře, a srovnání košíku A a B ve třech větách.
