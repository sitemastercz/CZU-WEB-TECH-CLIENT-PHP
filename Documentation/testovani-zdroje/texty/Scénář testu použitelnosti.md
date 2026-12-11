# Příloha, scénář testu použitelnosti: Studentský bazar učebnic ČZU

Scénář slouží pro test s uživateli i pro průchod podle person. Oba používají stejné úlohy a stejnou stupnici závažnosti, aby šly výsledky sloučit s heuristickou analýzou.

## Příprava

| Položka | Nastavení |
| --- | --- |
| Účastníci | 3 až 5 studentů ČZU, ideálně někdo z nižšího i vyššího ročníku |
| Zařízení | Notebook týmu. Mobilní šířku zapneme v nástrojích prohlížeče, protože web běží ze souboru a na telefon účastníka ho nedostaneme |
| Web | Soubor `front end/web/index.html`, před každým účastníkem smazat data webu v prohlížeči |
| Délka | Asi 15 minut na účastníka |
| Role | Jeden z týmu zadává úlohy, druhý zapisuje. Účastníkovi neradíme, ptáme se „co teď čekáš, že se stane?“ |
| Záznam | U každé úlohy: splněno bez pomoci, splněno s pomocí, nesplněno; čas; místa, kde účastník zaváhal; citace |

## Úlohy

| Č. | Zadání pro účastníka | Splněno, když | Co sledovat |
| --- | --- | --- | --- |
| 1 | Potřebuješ skripta k předmětu s kódem ESE14E. Zjisti, jaká web nabízí a kolik stojí. | Účastník vidí seznam nebo detail knihy k předmětu | Hledá z úvodu, nebo jde do katalogu? Rozumí štítkům fakult? |
| 2 | Vyber si knihu Biochemie a kup ji. Zadej svůj e-mail a telefon. | Zobrazí se stránka „Zaplaceno“ | Najde tlačítko do košíku a další krok? Kde váhá ve formuláři? Všimne si odpočtu? |
| 3 | Představ si, že chceš prodat skripta Agrochemie, která máš doma. Nabídni je za 200 Kč. | Zobrazí se „Kniha je v katalogu“ | Pochopí, že má knihu nejdřív vyhledat? Všimne si předvyplněné ceny a přepíše ji? Rozumí provizi a částce „Dostaneš“? |
| 4 | Máš knihu, která na webu není. Přidej ji. Název a předmět si vymysli. | Zobrazí se „Kniha je v katalogu“ | Najde tlačítko pro novou knihu? Jak reaguje na chybová hlášení? |
| 5 | Někdo si tvoji knihu koupil. Zjisti, co máš udělat, a potvrď, že jsi to udělal. | Účet ukazuje „Čeká na vyzvednutí“ | Najde účet a záložku Prodeje? Rozumí třem krokům vložení do EVROBOXu? |
| 6 | Chceš jen skripta své fakulty (PEF) a ta nejlevnější nahoře. | Katalog ukazuje knihy PEF od nejlevnější | Najde filtr a řazení? Na mobilu: všimne si, že filtr je nad seznamem? |

## Srovnání košíku A a B

Úloha 2 se dělá ve dvou vzhledech košíku. Polovina účastníků začne adresou `kosik.html?varianta=a`, druhá polovina `kosik.html?varianta=b`. Po dokončení jim znovu přidáme knihu do košíku, ukážeme druhý vzhled a zeptáme se:

1. Ve kterém košíku jsi rychleji našel, jak pokračovat?
2. Ve kterém je přehlednější, co kupuješ a kolik zaplatíš?
3. Který působí důvěryhodněji a proč?

## Otázky po testu

1. Co tě na webu nejvíc zdrželo nebo zmátlo?
2. Bylo někde nejasné, co se stane po kliknutí?
3. Věřil bys webu natolik, abys na něm zaplatil? Co by ti k tomu chybělo?
4. Je na webu něco, co bys čekal a nenašel?

Odpovědi všech pěti person jsou v kapitole Použitelnost v části Odpovědi po testu, volby u srovnání košíků v kapitole Zpracování A/B testování.

## Stupnice závažnosti

| Stupeň | Význam |
| --- | --- |
| 0 | Není problém použitelnosti |
| 1 | Kosmetická vada, opravit, až bude čas |
| 2 | Malý problém, zdrží, ale úlohu nezastaví |
| 3 | Velký problém, část účastníků úlohu nedokončí nebo udělá chybu |
| 4 | Zásadní problém, úlohu nejde dokončit |
