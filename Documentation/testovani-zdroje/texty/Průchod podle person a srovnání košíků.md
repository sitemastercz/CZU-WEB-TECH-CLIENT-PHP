# Testování a analýzy, průchod podle person a srovnání košíků A a B: Studentský bazar učebnic ČZU

Nasazenou verzi webu (inzertio.vercel.app) jsme prošli metodou **kognitivního průchodu podle person**. Pro pět typických uživatelů jsme popsali, jak se na webu chovají, a v jejich roli jsme prošli šest úloh ze scénáře testu použitelnosti. Průchod proběhl v prohlížeči řízeném nástrojem Playwright, takže kliknutí, vyplněná pole, chybová hlášení a polohy prvků na obrazovce jsou naměřené, ne odhadnuté. Stejným průchodem jsme porovnali obě varianty košíku z A/B návrhu.

| Položka | Nastavení |
| --- | --- |
| Datum | 29. 11. 2026 první srovnání košíků, 8. 12. 2026 celý průchod |
| Web | inzertio.vercel.app, košík A na adrese `/kosik`, košík B na `/kosik/b` |
| Zařízení | Mobil 390 × 844 px s dotykovým ovládáním, počítač 1366 × 768 px |
| Příprava | Před každou personou čisté úložiště prohlížeče, košík i účet začínají znovu |
| Údaje | Jen vymyšlené e-maily (`@example.com`) a telefonní čísla |
| Měřeno | Dokončení úlohy, počet kliknutí a vyplněných polí, slepé uličky, chybová hlášení, viditelnost prvků bez posunu |
| Závažnost | Podle Nielsena: 0 není problém, 1 kosmetická vada, 2 malý problém, 3 velký problém, 4 úlohu nejde dokončit |

## Persony

| Č. | Persona | Zařízení | Košík | Jak se na webu chová |
| --- | --- | --- | --- | --- |
| 1 | Prvák, na webu poprvé | Mobil | A | Spoléhá na viditelné popisky a nabídky na úvodu. Když neví, zkouší nejdřív informační stránky, až potom účet. |
| 2 | Student ve spěchu | Mobil | B | Chce nejkratší cestu, bere první výsledek, nečte vedlejší texty. Telefon zadá bez předvolby. |
| 3 | Opatrný student, řeší platbu | Počítač | A | Chce vědět, kdo prodává a v jakém stavu je kniha. Čte podmínky a výsledky si ověřuje. |
| 4 | Netechnický student | Mobil | B | Drží se hlavního menu, přehlíží drobné prvky, kód předmětu píše malými písmeny. |
| 5 | Zkušený prodejce z PEF | Počítač | A | Skripta už prodával. Vyplňuje formuláře celé a hledá chybějící funkce (stav knihy, fotky). |

## Úlohy

| Úloha | Zadání | Splněno, když |
| --- | --- | --- |
| Ú1 | Najít skripta k předmětu ESE14E a jejich cenu | Výpis ukazuje Popisnou statistiku (75 Kč) a Úvod do pravděpodobnosti (165 Kč) |
| Ú2 | Koupit skripta Biochemie | Zobrazí se „Zaplaceno“ |
| Ú3 | Nabídnout Agrochemii za 200 Kč | Potvrzení „Kniha je v katalogu“ a inzerát v Moje knihy i v katalogu |
| Ú4 | Přidat knihu, kterou web nezná | Potvrzení „Kniha je v katalogu“ a inzerát v Moje knihy i v katalogu |
| Ú5 | Potvrdit vložení prodané knihy do boxu | Stav se změní z „Vlož knihu do boxu“ na „Čeká na vyzvednutí“ |
| Ú6 | Zobrazit jen skripta PEF od nejlevnějších | Výpis ukazuje jen knihy PEF seřazené podle ceny vzestupně |

## Výsledky

Všech 30 průchodů (5 person × 6 úloh) skončilo potvrzením na obrazovce. Ověřeně splněných bylo 20. U úloh 3 a 4 web ohlásil „Kniha je v katalogu“, ale inzerát se neobjevil v Moje knihy ani v katalogu (nález 1).

| Úloha | Potvrzeno webem | Ověřeně splněno | Kliknutí, medián (rozpětí) | Slepé uličky |
| --- | --- | --- | --- | --- |
| Ú1 Skripta k ESE14E | 5 z 5 | 5 z 5 | 3 (2–3) | 0 |
| Ú2 Nákup Biochemie | 5 z 5 | 5 z 5 | 8 (8–11) | 1 |
| Ú3 Prodej Agrochemie | 5 z 5 | 0 z 5 | 4 (3–5) | 0 |
| Ú4 Nová kniha | 5 z 5 | 0 z 5 | 5 (5–6) | 8 |
| Ú5 Vložení do boxu | 5 z 5 | 5 z 5 | 2 (2–4) | 2 |
| Ú6 PEF od nejlevnějších | 5 z 5 | 5 z 5 | 3 (3–3) | 0 |

Úloha 1 obsahuje i zavření lišty cookies (1 kliknutí).

Kliknutí a vyplněná pole podle person (S = splněno, Č = web potvrdil, ale výsledek nejde ověřit):

| Persona | Ú1 | Ú2 | Ú3 | Ú4 | Ú5 | Ú6 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Prvák | S, 2 + 1 | S, 8 + 2 | Č, 4 + 1 | Č, 5 + 3 | S, 4 | S, 3 |
| 2 Ve spěchu | S, 2 + 1 | S, 8 + 3 | Č, 4 + 2 | Č, 5 + 3 | S, 2 | S, 3 |
| 3 Opatrný | S, 3 + 1 | S, 11 + 3 | Č, 5 + 2 | Č, 6 + 6 | S, 2 | S, 3 |
| 4 Netechnický | S, 3 + 1 | S, 8 + 2 | Č, 3 + 1 | Č, 5 + 3 | S, 4 | S, 3 |
| 5 Prodejce | S, 3 + 1 | S, 9 + 3 | Č, 4 + 1 | Č, 6 + 4 | S, 2 | S, 3 |

Kde se cesta lišila:

- **Ú1:** Persony 1 až 3 hledaly z úvodu, persona 5 přes Katalog. Persona 4 na mobilu nenašla hledání v hlavičce a musela přes Katalog. Kód psaný malými písmeny (`ese14e`) web našel.
- **Ú2:** Persona 3 otevřela před souhlasem obchodní podmínky (2 kliknutí navíc). Vyplněné údaje po návratu zůstaly. Persona 4 přehlédla zaškrtávací políčko souhlasu a pokladna ji zastavila hláškou „Potvrď souhlas s obchodními podmínkami“.
- **Ú4:** Po kliknutí na Prodat zůstala u všech obrazovka „Kniha je v katalogu“ z předchozí úlohy. Persony 1, 2 a 4 vyplnily jen název a cenu a dostaly chybu u kódu předmětu.
- **Ú5:** Persona 1 hledala návod v „Jak to funguje“, persona 4 ve „Výdejní místo EVROBOX“ v patičce. Obě stránky popisují box obecně a tlačítko Vloženo je až v účtu.
- **Ú6:** Seznam se po kliknutí na PEF přepnul až za 0,7 až 0,9 s.

## Nálezy

| Č. | Nález | Závažnost | Výskyt |
| --- | --- | --- | --- |
| 1 | Potvrzení „Kniha je v katalogu“ neodpovídá skutečnosti, inzerát nikde není | 3 | 10 z 10 průchodů úloh 3 a 4 |
| 2 | Po kliknutí na Prodat zůstane obrazovka „Hotovo“ z minulého prodeje | 2 | 5 z 5 person |
| 3 | Povinný kód předmětu se uživatel dozví až z chybové hlášky | 2 | 3 z 5 person |
| 4 | Detail knihy a košík A neukazují stav knihy ani prodávajícího | 2 | Všechny persony s košíkem A |
| 5 | Platba proběhne bez zadání karty a web neříká, že jde o ukázku | 2 | 5 z 5 person |
| 6 | Cesta k tlačítku Vloženo není nápadná, tlačítko je pod první obrazovkou | 2 | 2 z 5 person ve slepé uličce |
| 7 | Formulář prodeje nemá pole Stav, i když košík B stav ukazuje | 2 | Formulář je pro všechny stejný |
| 8 | Zaškrtávací políčko souhlasu v pokladně jde přehlédnout | 1 | 1 z 5 person |
| 9 | Filtr fakulty a řazení nemají indikaci načítání | 1 | 4 ze 4 měření |
| 10 | Lišta cookies na mobilu zakryje spodní čtvrtinu úvodu | 1 | Všechny mobilní průchody |
| 11 | Souhrn po zaplacení ukazuje „0 knih“ a celkem 165 Kč | 1 | 5 z 5 person |
| 12 | Formulář prodeje má předvyplněnou cenu 260 Kč a předvybranou fakultu PEF | 1 | 5 z 5 person |
| 13 | Na mobilu chybí hledání v hlavičce | 1 | 1 ze 3 mobilních person |

### 1. Potvrzení prodeje neodpovídá skutečnosti

Po přidání knihy web ukáže „Kniha je v katalogu“, ale inzerát není v Moje knihy ani ve veřejném katalogu, a to ani po novém načtení. Ověřili jsme to i samostatně v čistém prohlížeči: katalog má dál 61 knih a v Moje knihy zůstávají 3 ukázkové inzeráty. Uživatel nepozná, jestli se prodej povedl.

![Nález 1: potvrzení prodeje a Moje knihy bez nového inzerátu](u01.png)

**Doporučení:** Zobrazit nový inzerát v Moje knihy aspoň do konce návštěvy, nebo u ukázkového provozu napsat, že se inzerát neukládá.

### 2. Prodat otevře starý výsledek

Po prvním prodeji a návratu přes menu Prodat web znovu ukáže potvrzení předchozí knihy místo prázdného formuláře. Uživatel musí najít tlačítko „Přidat další“.

![Nález 2: po kliknutí na Prodat zůstává obrazovka Hotovo](u02.png)

**Doporučení:** Při každém vstupu na stránku prodeje začít prvním krokem.

### 3. Povinný kód předmětu

Formulář nové knihy povinná pole neoznačuje. Kdo vyplní jen název a cenu, dostane po odeslání chybu u kódu předmětu. Na mobilu je pole daleko od tlačítka.

![Nález 3: chyba u kódu předmětu po odeslání](u03.png)

**Doporučení:** Označit povinná pole, po odeslání posunout stránku k prvnímu chybnému poli a kód předmětu našeptávat.

### 4. Stav knihy a prodávající

Detail knihy ani košík A neukazují stav knihy ani prodávajícího. Poprvé je uživatel uvidí až v košíku B. Opatrná persona kvůli tomu otevřela detail a údaje nenašla.

![Nález 4: detail knihy a košík A bez stavu a prodávajícího](u04.png)

**Doporučení:** Ukázat stav a prodávajícího už v detailu a v košíku.

### 5. Platba bez karty

Obrazovka platby ukazuje kartu z teček a jediné tlačítko „Zaplatit 165 Kč“. Kartu nejde zadat a kliknutí rovnou ukáže „Zaplaceno“. Web neříká, že jde o ukázku, a pro opatrného uživatele to působí podezřele.

![Nález 5: platba a stránka Zaplaceno](u05.png)

**Doporučení:** Označit platbu jako ukázkovou, nebo ukázat kroky platební brány. Opravit souhrn „0 knih“ (nález 11).

### 6. Cesta k potvrzení vložení

Návod, co udělat s prodanou knihou, je jen v účtu na záložce Prodeje. Tlačítko Vloženo je pod první obrazovkou na mobilu (1038 px při výšce okna 844 px) i na počítači (887 px při 768 px). Po kliknutí se objeví jen malý odkaz „vrátit (demo)“.

![Nález 6: Jak to funguje, Výdejní místo a účet s tlačítkem Vloženo](u06.png)

**Doporučení:** Odkazovat z upozornění a ze stránky Jak to funguje přímo na záložku Prodeje, tlačítko posunout výš a po kliknutí ukázat potvrzení.

### 7. Chybí pole Stav

Košík B ukazuje u knihy stav „Zachovalá“, ale formulář prodeje pole pro stav nemá. Má jen poznámku a „Fotky (připravujeme)“.

![Nález 7: formulář nové knihy bez pole Stav](u07.png)

**Doporučení:** Přidat povinné pole Stav (Nová, Zachovalá, Opotřebená), aby údaj v košíku odpovídal tomu, co zadal prodávající.

### Drobné nálezy 8 až 13

![Nález 8: přehlédnutý souhlas a chybová hláška](u08.png)

![Nález 9: přepnutí filtru fakulty bez indikace načítání](u09.png)

![Nález 10: lišta cookies na mobilu](u10.png)

| Č. | Doporučení |
| --- | --- |
| 8 | Zvětšit zaškrtávací políčko, při chybě ho zvýraznit |
| 9 | Při přepínání filtru seznam zešednout nebo ukázat indikátor |
| 10 | Kompaktnější lišta cookies na mobilu |
| 11 | Po zaplacení ukázat počet zaplacených knih |
| 12 | Cenu nechat prázdnou s nápovědou „obvykle kolem 260 Kč“, fakultu nepředvybírat |
| 13 | Přidat do mobilní hlavičky ikonu hledání |

## Srovnání košíků A a B

Obě varianty jsme porovnali se stejnou knihou v košíku (Biochemie, 165 Kč) na mobilu i na počítači. Každé měření jsme opakovali třikrát se shodným výsledkem.

| | Varianta A (`/kosik`) | Varianta B (`/kosik/b`) |
| --- | --- | --- |
| Položka | Název, kód, cena, Odebrat | Tabulka: obálka, název, stav, prodávající, cena |
| Souhrn | Zelená karta: položky, doprava 0 Kč, celkem, „K pokladně“ | Mezisoučet, doprava zdarma, celkem, „Pokračovat k objednávce“ |
| Důvěra | Věta „Prodávající dostane peníze až po vyzvednutí“ | Bloky Bezpečná platba, EVROBOX, Bez registrace |
| Kroky | 01 Košík, 02 Pokladna, 03 Platba | 1 Košík, 2 Kontakt, 3 Platba |

![První obrazovka košíku na mobilu 390 × 844, vlevo A, vpravo B](ab-mobil.png)

![První obrazovka košíku na počítači 1366 × 768, vlevo A, vpravo B](ab-desktop.png)

![Co je v košíku vidět bez posunu](ab-viditelnost.png)

| Měření | A mobil | B mobil | A počítač | B počítač |
| --- | --- | --- | --- | --- |
| Posun k hlavnímu tlačítku v px | 136 | 0 | 0 | 164 |
| Celková cena bez posunu | ne | ano | ano | ne |
| Stav knihy a prodávající | ne | ano | ne | ano |
| Výška stránky v px | 1359 | 1583 | 948 | 1313 |
| Načtení košíku v ms (průměr ze 3) | 2014 | 2116 | 2176 | 1944 |
| Kliknutí z košíku do odeslání objednávky | 3 + 2 pole | 3 + 2 pole | 3 + 2 pole | 3 + 2 pole |

Cesta z košíku do objednávky je v obou variantách stejně dlouhá: tlačítko pokračovat, souhlas, „Objednat a zaplatit“ a dvě pole. Kliknutí navíc u person 3 a 4 se varianty netýkala (otevření podmínek, přehlédnutý souhlas).

Tři srovnávací otázky ze scénáře jsme vyhodnotili podle toho, co je na první obrazovce vidět:

| Otázka | Mobil | Počítač |
| --- | --- | --- |
| Kde je rychleji vidět, jak pokračovat? | B, tlačítko je vidět bez posunu | A, v B je tlačítko 164 px pod okrajem |
| Kde je přehlednější, co kupuji a kolik zaplatím? | B, na první obrazovce je stav, prodávající, doprava i celkem | B víc údajů o knize, A má celkem bez posunu |
| Který působí důvěryhodněji? | B, ukazuje prodávajícího, stav a bloky jistot | B, ze stejného důvodu |

### Vyhodnocení

Úvodní studie předpokládala, že známé rozložení e-shopu (varianta B) zvýší podíl studentů, kteří z košíku pokračují k objednávce. Průchod podle person podíl pokračujících změřit neumí, to jde jen na skutečných návštěvnících. Ukazuje ale, čím se varianty liší:

- **Na mobilu vychází lépe B.** Tlačítko, celková cena, stav knihy i prodávající jsou vidět bez posunu. V A je potřeba posunout o 136 px.
- **Na počítači je rychlejší A.** Tlačítko i celková cena jsou vidět hned, v B jsou 164 px pod okrajem okna.
- **Důvěru podporuje B.** Jen B ukazuje, od koho a v jakém stavu kniha je.
- Počet kroků k objednávce je v obou variantách stejný.

**Doporučení:** Ponechat variantu B a na počítači posunout souhrn s celkovou cenou a tlačítkem nad okraj okna, například vedle tabulky. Současně doplnit do formuláře prodeje pole Stav (nález 7), aby údaj v košíku B odpovídal skutečnosti. Pokud web poběží naostro, změřit podíl pokračujících do pokladny podle návrhu ve studii.

## Doporučení podle priority

| Pořadí | Co udělat | Nálezy |
| --- | --- | --- |
| 1 | Po prodeji ukázat inzerát v Moje knihy, nebo označit ukázku | 1 |
| 2 | Prodat vždy začíná prázdným formulářem | 2 |
| 3 | Stav a prodávající v detailu i košíku, pole Stav ve formuláři prodeje | 4, 7 |
| 4 | Označit ukázkovou platbu, opravit souhrn po zaplacení | 5, 11 |
| 5 | Označit povinná pole a vysvětlit kód předmětu | 3 |
| 6 | Odkaz z upozornění přímo na potvrzení vložení, tlačítko výš | 6 |
| 7 | Drobnosti: indikace filtru, lišta cookies, hledání v mobilní hlavičce, výchozí hodnoty | 8 až 13 |

## Omezení

- Průchod podle person je inspekční metoda. Ukáže, kde web brání v dokončení úlohy, ale ne jak často se to stane skutečným studentům.
- Cesty person jsme stanovili předem podle jejich popisu, takže průchody nejsou na sobě nezávislé.
- Měřili jsme kliknutí a polohy prvků, ne čas, který člověk stráví čtením a rozhodováním.
- Výsledky srovnání košíků vycházejí z rozložení stránky na dvou velikostech okna, ne z chování návštěvníků. Proto je neuvádíme jako statisticky významné.
