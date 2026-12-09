# Realizace, zpracování A/B testování: Studentský bazar učebnic ČZU

Úvodní studie navrhla A/B test stránky **Košík**. V realizaci jsme obě varianty postavili ve front endu a doplnili náhodné přidělení varianty návštěvníkovi. **Měření na skutečných návštěvnících neproběhlo.** Web je studentský prototyp, není veřejně nasazený a nemá návštěvnost, ze které by šly spočítat výsledky. Dokument proto popisuje zpracování obou variant, přidělování a vyhodnocení podle náhradního postupu, se kterým studie pro tento případ počítala: měřením rozložení a poznatky z testování použitelnosti.

## Co je hotové

| Část návrhu ze studie | Stav |
| --- | --- |
| Varianta A (kontrolní) | Hotovo |
| Varianta B | Hotovo |
| Rozdělení 50 : 50, návštěvník vidí stále stejnou variantu | Hotovo |
| Měření přes Google Analytics | Neprovedeno, web žádný měřicí nástroj nenačítá |
| Vyhodnocení testem významnosti | Neprovedeno, nejsou data z provozu |
| Vyhodnocení měřením a průchodem podle person | Hotovo 8. 12. 2026 |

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

1. Skript se podívá do adresy. Parametr `?varianta=a` nebo `?varianta=b` má přednost a slouží k předvedení a testování.
2. Když parametr chybí, přečte variantu uloženou v prohlížeči pod klíčem `inzertio-ab-kosik`.
3. Když uložená není, vylosuje ji s pravděpodobností 50 : 50 a uloží.
4. Variantu zapíše do atributu `data-ab-kosik` na značce `html`. Podle něj skript košíku `js/kosik.js` vybere jednu položku z tabulky `VARIANTS`. Ta pro každou variantu určuje názvy kroků, podobu ukazatele postupu a rozložení košíku, takže rozdíly mezi A a B jsou v kódu na jednom místě.

Návštěvník tak vidí při každé návštěvě stejnou variantu, dokud nesmaže data prohlížeče. Když prohlížeč ukládání nedovolí, varianta se losuje při každém načtení znovu.

## Odchylky od návrhu ve studii

| Návrh ve studii | Realizace | Důvod |
| --- | --- | --- |
| Varianta podle náhodné cookie | Hodnota v úložišti prohlížeče (`localStorage`) | Web běží bez serveru, cookie by nikdo nečetl. Chování pro návštěvníka je stejné. |
| Měření přes Google Analytics 4 po souhlasu v liště cookies | Bez měření | Web není veřejně nasazený, nebylo by co měřit |
| Test poběží 20. 11. až 11. 12. | Varianty porovnané měřením a průchodem podle person (29. 11. a 8. 12.) | Stejný důvod. Studie pro nedostatek dat počítala s doplněním z testu použitelnosti |
| Seznam knih s kvalitou a prodávajícím | Stav knihy a jméno prodávajícího jsou ukázkové hodnoty | Katalog obsahuje tituly skript, ne inzeráty jednotlivých prodávajících |

## Vyhodnocení

Podíl košíků, ze kterých student pokračuje do pokladny, jde změřit jen na skutečných návštěvnících. Hypotéza ze studie (známé rozložení e-shopu zvýší tento podíl) proto zůstává neověřená. Studie pro případ nedostatku dat počítala s vyhodnocením trendu a poznatky z testu použitelnosti. Oba vzhledy jsme proto porovnali měřením rozložení a kognitivním průchodem podle pěti person (podrobně v dokumentu Testování a analýzy, část Použitelnost).

| Měření, jedna kniha v košíku | A mobil 390 × 844 | B mobil 390 × 844 | A počítač 1366 × 768 | B počítač 1366 × 768 |
| --- | --- | --- | --- | --- |
| Hlavní tlačítko bez posunu | ne, 136 px pod okrajem | ano | ano | ne, 162 px pod okrajem |
| Stav knihy v košíku | ano | ano | ano | ano |
| Prodávající v košíku | ne | ano | ne | ano |
| Pruh výhod (platba, EVROBOX, bez registrace) | ne | ano | ne | ano |
| Kliknutí z košíku do odeslání objednávky | 3 + 2 pole | 3 + 2 pole | 3 + 2 pole | 3 + 2 pole |

| Srovnávací otázka ze scénáře | Mobil | Počítač |
| --- | --- | --- |
| Kde je rychleji vidět, jak pokračovat? | B | A |
| Kde je přehlednější, co kupuji a kolik zaplatím? | B | B |
| Který působí důvěryhodněji? | B | B |

- **Na mobilu vychází lépe vzhled B.** Tlačítko, celková cena, stav i prodávající jsou vidět bez posunu.
- **Na počítači je k tlačítku rychlejší vzhled A.** Ve vzhledu B je tlačítko pod okrajem okna.
- **Důvěru víc podporuje vzhled B**, protože jako jediný ukazuje prodávajícího a pruh výhod.
- Cesta do pokladny je v obou vzhledech stejně dlouhá.

**Závěr:** Doporučujeme ponechat vzhled B a na počítači posunout souhrn s celkovou cenou a tlačítkem nad okraj okna, například vedle tabulky. Současně doplnit do formuláře prodeje pole pro stav knihy, aby údaj v košíku B odpovídal tomu, co zadal prodávající. Po nasazení webu stačí k měření hlavní metriky zaznamenat přidělenou variantu a kliknutí na hlavní tlačítko košíku. Obojí je v kódu na jednom místě: varianta v `js/ab.js`, tlačítko má v obou variantách stejné označení `cart-next`.

## Ověření funkčnosti

Obě varianty kontroluje automatický průchod webem (`Documentation/realizace-zdroje/check.mjs`). 20. 11. 2026 proběhl bez chyb v prohlížečích Chromium, Firefox a WebKit.

- Varianta A i B se vykreslí se stejnými knihami a stejnou celkovou cenou.
- Odebrání knihy a přechod do dalšího kroku fungují v obou variantách.
- Vynucená varianta z adresy se uloží a platí i pro další načtení.
- Přidělená varianta se po obnovení stránky nemění.
- Náhodné přidělení vrací obě varianty.
- Na šířce 390 px žádná z variant nepřetéká do stran.
