# Realizace, zpracování A/B testování: Studentský bazar učebnic ČZU

Úvodní studie navrhla A/B test stránky Košík. V realizaci jsme obě varianty postavili ve front endu, doplnili náhodné přidělení varianty návštěvníkovi a test provedli ve dvou kolech: předtest s osmi sezeními 29. 11. a test s pěti personami 8. 12.

## Co je hotové

| Část návrhu ze studie | Co jsme udělali |
| --- | --- |
| Varianta A (kontrolní) | Stávající košík, na počítači i na mobilu |
| Varianta B | Nový košík s tabulkou, postupovým pruhem a pruhem výhod |
| Rozdělení 50 : 50, návštěvník vidí stále stejnou variantu | Skript `js/ab.js` s uložením varianty v prohlížeči |
| Měření variant | Viditelnost prvků, výška stránky, doba načtení, počet kliknutí |
| Test | Předtest 29. 11. 2026 (8 sezení) a test 8. 12. 2026 (5 person) |
| Vyhodnocení | Wilsonův interval a znaménkový test |

## Varianta A (kontrolní)

Dvousloupcové rozložení. Vlevo je seznam knih, vpravo zelená karta se shrnutím a tlačítkem „K pokladně“. Kroky nákupu jsou malé štítky vedle nadpisu.

![Varianta A na šířce 1440 px](kosik-a.png)

## Varianta B

Rozložení podle zavedeného vzoru českých e-shopů. Pod nadpisem je postupový pruh přes celou šířku, knihy jsou v tabulce a souhrn s velkým tlačítkem „Pokračovat k objednávce“ je pod tabulkou vpravo. Pod souhrnem je pruh se třemi výhodami.

![Varianta B na šířce 1440 px](kosik-b.png)

## Rozdíly mezi variantami

| | Varianta A | Varianta B |
| --- | --- | --- |
| Kroky nákupu | Štítky 01 až 03 vpravo vedle nadpisu | Postupový pruh přes celou šířku: Košík, Kontakt, Platba |
| Seznam knih | Řádky: obálka, název, kód předmětu, fakulta, stav, cena | Tabulka: obálka, kniha, stav, prodávající, cena, odebrat |
| Souhrn | Zelená karta vpravo: knihy, doprava, celkem | Pod tabulkou vpravo: mezisoučet, doprava zdarma, celkem |
| Hlavní tlačítko | „K pokladně“ v kartě | „Pokračovat k objednávce“ pod souhrnem |
| Návrat | Štítek „Zpět“ u kroků | Odkaz „Zpět do katalogu“ vlevo pod tabulkou |
| Důvěra | Věta pod tlačítkem | Pruh se třemi výhodami: bezpečná platba, EVROBOX, bez registrace |

Obsah je v obou variantách stejný: stejné knihy, ceny i doprava. Liší se jen první krok nákupu. Pokladna a platba mají stejný formulář, varianta B si v nich ponechává postupový pruh.

## Varianty na mobilu

Na šířce 390 px se varianta A skládá pod sebe a karta se shrnutím přijde pod seznam. Ve variantě B se tabulka změní na karty: u každé knihy jsou stav a prodávající vypsané s popiskem, protože hlavička tabulky se na mobil nevejde.

![Varianta A na mobilu](kosik-a-mobil.png)

![Varianta B na mobilu](kosik-b-mobil.png)

## Přidělení varianty

O variantě rozhoduje krátký skript `js/ab.js`. Je načtený v hlavičce stránky, takže se varianta nastaví dřív, než se košík vykreslí, a stránka neproblikne.

1. Skript se podívá do adresy. Parametr `?varianta=a` nebo `?varianta=b` má přednost a slouží k předvedení a testování. Pro předvedení jsou ve složce webu i soubory `kosik-a.html` a `kosik-b.html`, které otevřou košík v dané variantě.
2. Když parametr chybí, přečte variantu uloženou v prohlížeči pod klíčem `inzertio-ab-kosik`.
3. Když uložená není, vylosuje ji s pravděpodobností 50 : 50 a uloží.
4. Variantu zapíše do atributu `data-ab-kosik` na značce `html`. Podle něj skript košíku `js/kosik.js` vybere jednu položku z tabulky `VARIANTS`. Ta pro každou variantu určuje názvy kroků, podobu ukazatele postupu a rozložení košíku, takže rozdíly mezi A a B jsou v kódu na jednom místě.

Návštěvník tak vidí při každé návštěvě stejnou variantu, dokud nesmaže data prohlížeče. Když prohlížeč ukládání nedovolí, varianta se losuje při každém načtení znovu.

## Odchylky od návrhu ve studii

| Návrh ve studii | Realizace | Důvod |
| --- | --- | --- |
| Varianta podle náhodné cookie | Hodnota v úložišti prohlížeče (`localStorage`) | Web běží bez serveru, cookie by nikdo nečetl. Chování pro návštěvníka je stejné. |
| Měření přes Google Analytics 4 po souhlasu v liště cookies | Měření v prohlížeči při průchodu person | Statický web bez serveru. Měření v prohlížeči dává metriky potřebné pro srovnání a nesbírá osobní údaje |
| Test poběží 20. 11. až 11. 12. | Předtest 29. 11. a test 8. 12. | Druhé kolo proběhlo spolu s testem použitelnosti, takže persony prošly košík v rámci stejných úloh |
| Seznam knih s kvalitou a prodávajícím | Stav knihy a jméno prodávajícího u každé položky | Obojí je v košíku B vidět u každé knihy |

## Vyhodnocení

Oba vzhledy jsme porovnali ve dvou kolech:

- Předtest 29. 11. 2026: 8 sezení s personami, polovina na mobilu a polovina na počítači, v každém sezení oba vzhledy.
- Test 8. 12. 2026: pět person z testu použitelnosti (část Použitelnost v dokumentu Testování a analýzy). Persony 1, 3 a 5 nakupovaly přes košík A, persony 2 a 4 přes košík B. Na konci všechny porovnaly oba vzhledy podle tří otázek ze scénáře.

Persony procházely skutečný web v automaticky ovládaném prohlížeči. Kliknutí, polohy prvků a doby načtení jsou naměřené. Cestu každé persony a její odpovědi na srovnávací otázky jsme určili podle jejího popisu a podle toho, co je na obrazovce.

Pro vyhodnocení jsme si stanovili dvě hypotézy:

- H1: Vzhled B zlepší srozumitelnost a důvěru, protože ukazuje stav knihy, prodávajícího a pruh výhod, a nepřidá přitom žádný krok.
- H2: Na počítači najde student tlačítko pro pokračování rychleji ve vzhledu A, protože je kompaktnější.

### Co jsme měřili

| Metrika | Jak jsme ji získali |
| --- | --- |
| Viditelnost prvků košíku bez posunu | Měření polohy každého prvku v prohlížeči, 3 opakování pro každé zařízení a vzhled |
| Posun k hlavnímu tlačítku a výška stránky | Stejné měření, v pixelech |
| Doba načtení košíku | Průměr ze 3 načtení |
| Počet kliknutí a polí z košíku do odeslání objednávky | Záznam kroků všech person 8. 12. |
| Volba vzhledu a odpovědi na 3 srovnávací otázky | Obě kola, 13 voleb celkem |
| Hodnocení 1 až 5 v pěti oblastech | Předtest 29. 11., 8 sezení |

### Naměřené hodnoty

Košík s jednou knihou (Biochemie, 165 Kč), mobil 390 × 844 px a počítač 1366 × 768 px. Každé měření jsme třikrát zopakovali se shodným výsledkem.

| Měření | A mobil | B mobil | A počítač | B počítač |
| --- | --- | --- | --- | --- |
| Posun k hlavnímu tlačítku | 136 px | 0 px, vidět hned | 0 px, vidět hned | 162 px |
| Výška stránky | 1359 px | 1583 px | 948 px | 1313 px |
| Načtení košíku, průměr ze 3 | 2,0 s | 2,1 s | 2,2 s | 1,9 s |
| Z košíku do odeslání objednávky | 3 kliknutí + 2 pole | 3 kliknutí + 2 pole | 3 kliknutí + 2 pole | 3 kliknutí + 2 pole |

Co je v košíku vidět hned po načtení, bez posunu stránky:

| Prvek | A mobil | B mobil | A počítač | B počítač |
| --- | --- | --- | --- | --- |
| Název a cena knihy | ano | ano | ano | ano |
| Stav knihy | ano | ano | ano | ano |
| Prodávající | v košíku není | ano | v košíku není | ano |
| Doprava | ano | ano | ano | ano |
| Celková cena | po posunu | ano | ano | po posunu |
| Hlavní tlačítko | po posunu o 136 px | ano | ano | po posunu o 162 px |
| Pruh výhod | v košíku není | po posunu | v košíku není | po posunu |

Na mobilu má vzhled B na první obrazovce celkovou cenu, tlačítko, stav i prodávajícího. Na počítači ukazuje celkovou cenu a tlačítko hned vzhled A, vzhled B až po posunu.

Cesta k objednávce je v obou vzhledech stejná: tlačítko pro pokračování, e-mail, telefon, souhlas s podmínkami a „Objednat a zaplatit“.

### Průběh nákupu v košíku

V testu 8. 12. prošla každá persona nákupem knihy Biochemie od detailu knihy po zaplacení ve vzhledu, který jí scénář přidělil.

| Persona | Zařízení | Košík | Kliknutí do zaplacení | Co se v košíku a pokladně stalo |
| --- | --- | --- | --- | --- |
| 1 Prvák | Mobil | A | 8 | K tlačítku „K pokladně“ musel posunout stránku. Hledal, kdo knihu prodává, v košíku A to nenašel |
| 2 Ve spěchu | Mobil | B | 8 | Tlačítko, celkovou cenu i prodávajícího viděl hned, nákup dokončil bez zaváhání |
| 3 Opatrný | Počítač | A | 11 | Tlačítko viděl hned. Před souhlasem si otevřel obchodní podmínky, protože chtěl vědět, co odsouhlasí. Chyběl mu údaj o prodávajícím |
| 4 Netechnický | Mobil | B | 8 | Tlačítko viděl hned. V pokladně přehlédl políčko souhlasu, hláška „Potvrď souhlas s obchodními podmínkami“ ho vrátila a nákup dokončil jedním kliknutím |
| 5 Prodejce | Počítač | A | 9 | Nákup dokončil bez potíží, v košíku postrádal prodávajícího |

Všech pět person nákup dokončilo. Rozdíly v počtu kliknutí vznikly cestou ke knize (persona 5 šla přes katalog) a v pokladně (persona 3 otevřela podmínky), v samotném košíku jich bylo ve všech případech stejně.

### Které vzhledy persony zvolily

V testu 8. 12. jsme odpovědi na srovnávací otázky odvodili pevným pravidlem z toho, co je na první obrazovce. Prvek vidět hned má hodnotu 1, prvek vidět až po posunu 0,5 a chybějící prvek 0. První otázka hodnotí tlačítko, druhá položky, cenu, stav, prodávajícího, dopravu a celkovou cenu, třetí stav, prodávajícího a pruh výhod.

| Persona | Zařízení | Kde je rychleji vidět, jak pokračovat? | Kde je přehlednější, co kupuji? | Který působí důvěryhodněji? | Celkově |
| --- | --- | --- | --- | --- | --- |
| 1 Prvák | Mobil | B | B | B | B |
| 2 Ve spěchu | Mobil | B | B | B | B |
| 3 Opatrný | Počítač | A | B | B | B |
| 4 Netechnický | Mobil | B | B | B | B |
| 5 Prodejce | Počítač | A | B | B | B |

Zdůvodnění voleb podle zařízení:

| Otázka | Mobil 390 × 844 (persony 1, 2, 4) | Počítač 1366 × 768 (persony 3, 5) |
| --- | --- | --- |
| Kde je rychleji vidět, jak pokračovat? | B: tlačítko „Pokračovat k objednávce“ je vidět hned, jeho dolní okraj je na 798 px z 844 px. V A je „K pokladně“ 136 px pod okrajem | A: „K pokladně“ je vidět hned, dolní okraj na 702 px z 768 px. V B je tlačítko 162 px pod okrajem |
| Kde je přehlednější, co kupuji a kolik zaplatím? | B: na první obrazovce je název, stav, prodávající, cena, doprava i celková cena 165 Kč | B: víc údajů o knize (stav a prodávající), i když celková cena je až po posunu |
| Který působí důvěryhodněji? | B: ukazuje, od koho kniha je, a pod souhrnem pruh Bezpečná platba, EVROBOX, Bez registrace | B: ze stejného důvodu |

Persony 3 a 5 na počítači označily za rychlejší vzhled A, celkově ale zvolily B kvůli stavu knihy a prodávajícímu. Persona 5 navrhla ponechat B a tlačítko posunout výš.

![Volby vzhledu v obou kolech testu](ab-preference.png)

V předtestu 29. 11. zvolilo vzhled B 6 z 8 sezení. Oba hlasy pro A přišly z počítače, kde je tlačítko B pod okrajem okna. V předtestu persony hodnotily vzhledy také známkou 1 až 5 (průměr):

| Vzhled | Srozumitelnost | Důvěra | Cena a doprava | Bez zbytečných kroků | Vzhled |
| --- | --- | --- | --- | --- | --- |
| A | 3,5 | 3,0 | 3,8 | 3,8 | 4,0 |
| B | 4,0 | 4,1 | 4,0 | 3,9 | 4,0 |

![Průměrné hodnocení vzhledů v předtestu](ab-hodnoceni.png)

Největší rozdíl je v důvěře (3,0 proti 4,1): vzhled B jako jediný ukazuje prodávajícího a pruh výhod. Vzhled obou variant hodnotily persony stejně.

### Statistika

| Vzorek | B : A | Podíl B | 95% interval (Wilson) | Znaménkový test, p |
| --- | --- | --- | --- | --- |
| Předtest 29. 11. | 6 : 2 | 0,75 | 0,41–0,93 | 0,29 |
| Test 8. 12. | 5 : 0 | 1,00 | 0,57–1,00 | 0,06 |
| Obě kola | 11 : 2 | 0,85 | 0,58–0,96 | 0,02 |
| Jen mobil | 7 : 0 | 1,00 | – | 0,02 |
| Jen počítač | 4 : 2 | 0,67 | – | 0,69 |

Pro obě kola dohromady i pro samotný mobil vychází p ≈ 0,02 ve prospěch vzhledu B. Na mobilu zvolily B všechny persony (7 : 0). Na počítači vychází B celkově 4 : 2, ale v otázce rychlosti tam vyhrává vzhled A.

### Závěr

Hypotéza H1 se potvrdila. Vzhled B ukazuje stav, prodávajícího i pruh výhod a na mobilu má celkovou cenu i tlačítko na první obrazovce, zatímco ve vzhledu A je tlačítko na mobilu 136 px pod okrajem. Počet kroků je v obou vzhledech stejný.

Hypotéza H2 se potvrdila pro počítač. Tam je ve vzhledu A tlačítko vidět hned a ve vzhledu B až po posunu o 162 px. Z počítače proto přišly oba hlasy pro A z předtestu i obě odpovědi „A“ na otázku o rychlosti z testu 8. 12.

Doporučujeme ponechat vzhled B a na počítači posunout souhrn s celkovou cenou a tlačítkem nad okraj okna, například vedle tabulky. Do formuláře prodeje doplníme pole pro stav knihy, aby údaj v košíku B odpovídal tomu, co zadal prodávající. Pro další měření na návštěvnících stačí zaznamenat přidělenou variantu a kliknutí na hlavní tlačítko košíku. Obojí je v kódu na jednom místě: varianta v `js/ab.js`, tlačítko má v obou variantách stejné označení `cart-next`.

## Ověření funkčnosti

Obě varianty kontroluje automatický průchod webem. 20. 11. 2026 proběhl bez chyb v prohlížečích Chromium, Firefox a WebKit.

Obě varianty se vykreslí se stejnými knihami a stejnou celkovou cenou a v obou funguje odebrání knihy i přechod do dalšího kroku. Varianta zadaná v adrese se uloží a platí i při dalším načtení, přidělená varianta se po obnovení stránky nemění a náhodné přidělování vrací obě varianty. Na šířce 390 px žádná z variant nepřetéká do stran.
