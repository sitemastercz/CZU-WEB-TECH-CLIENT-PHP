# Realizace, zpracování A/B testování: Studentský bazar učebnic ČZU

Úvodní studie navrhla A/B test stránky **Košík**. V realizaci jsme obě varianty postavili ve front endu a doplnili náhodné přidělení varianty návštěvníkovi. **Měření na skutečných návštěvnících neproběhlo.** Web je studentský prototyp, není veřejně nasazený a nemá návštěvnost, ze které by šly spočítat výsledky. Dokument proto popisuje zpracování obou variant a přidělování. Tabulku výsledků neobsahuje.

## Co je hotové

| Část návrhu ze studie | Stav |
| --- | --- |
| Varianta A (kontrolní) | Hotovo |
| Varianta B | Hotovo |
| Rozdělení 50 : 50, návštěvník vidí stále stejnou variantu | Hotovo |
| Měření přes Google Analytics | Neprovedeno, web žádný měřicí nástroj nenačítá |
| Vyhodnocení testem významnosti | Neprovedeno, nejsou data |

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
| Test poběží 20. 11. až 11. 12. | Neproběhl | Stejný důvod |
| Seznam knih s kvalitou a prodávajícím | Stav knihy a jméno prodávajícího jsou ukázkové hodnoty | Katalog obsahuje tituly skript, ne inzeráty jednotlivých prodávajících |

## Vyhodnocení

Vyhodnocení jsme neprováděli, protože chybí data z provozu. Hypotéza ze studie (známé rozložení e-shopu zvýší podíl košíků, ze kterých student pokračuje do pokladny) proto zůstává neověřená. Kdyby se web nasadil, stačí k měření zaznamenat přidělenou variantu a kliknutí na hlavní tlačítko košíku. Obojí je v kódu na jednom místě: varianta v `js/ab.js`, tlačítko má v obou variantách stejné označení `cart-next`.

Co jde o obou vzhledech zjistit bez návštěvníků, jsme změřili v rámci testování použitelnosti: polohu hlavního tlačítka a celkové ceny na počítači a na mobilu, délku stránky a ovládání klávesnicí. Výsledky a scénář srovnávací úlohy pro test s lidmi jsou v dokumentu Testování a analýzy, část Použitelnost.

## Ověření funkčnosti

Obě varianty kontroluje automatický průchod webem (`Documentation/realizace-zdroje/check.mjs`). 20. 11. 2026 proběhl bez chyb v prohlížečích Chromium, Firefox a WebKit.

- Varianta A i B se vykreslí se stejnými knihami a stejnou celkovou cenou.
- Odebrání knihy a přechod do dalšího kroku fungují v obou variantách.
- Vynucená varianta z adresy se uloží a platí i pro další načtení.
- Přidělená varianta se po obnovení stránky nemění.
- Náhodné přidělení vrací obě varianty.
- Na šířce 390 px žádná z variant nepřetéká do stran.
