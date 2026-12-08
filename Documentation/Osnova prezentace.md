# Osnova prezentace: Studentský bazar učebnic ČZU

Asi 10 minut, 12 slidů. U každého slidu je, co na něm má být a odkud vzít podklad.

| Č. | Slide | Obsah | Podklad |
| --- | --- | --- | --- |
| 1 | Úvod | Název, tým, jednou větou: bazar skript ČZU s platbou v úschově a předáním přes EVROBOX | `Úvodní studie.md`, Idea |
| 2 | Problém | Drahá skripta, nepřehledné Facebook skupiny a Bazoš, nejde hledat podle předmětu, domlouvání osobního předání | `Úvodní studie.md`, Problém |
| 3 | Řešení a cílové skupiny | Hledání podle kódu předmětu, úschova platby, EVROBOX; kupující a prodávající student | `Úvodní studie.md`, Řešení, Cílové skupiny, Obchodní model |
| 4 | Informační architektura | Mapa webu, toky nákupu a prodeje, stavy objednávky | `studie-zdroje/obrazky/mapa-webu.svg`, `stavy-objednavky.svg` |
| 5 | Wireframy | Úvod, katalog, košík A a B | `wireframe/wireframes.png` |
| 6 | Klíčová slova a obsah | Kódy předmětů a fakult jako klíčová slova, tón textů (tykání, krátce, co udělat dál) | `Klíčová slova.md`, `Tvorba obsahu.md`, Zásady psaní |
| 7 | Realizace webu | Statický web HTML, CSS a JS, 10 stránek, nákup i prodej jdou projít celé; ukázka naživo | `Front end.md`, snímky `uvod.png`, `katalog.png` |
| 8 | Chybová hlášení | Chyby u polí česky s návodem, prázdné stavy s dalším krokem, 404, vypršená platba | `Ošetření chybových hlášení.md`, snímky `pokladna-chyby.png`, `platba-vyprsela.png`, `404.png` |
| 9 | A/B test košíku | Hypotéza ze studie, varianty A a B vedle sebe, náhodné přidělení 50 : 50; proč neproběhl na návštěvnících | `Návrh AB testování.md`, `Zpracování AB testování.md`, snímky `kosik-a.png`, `kosik-b.png` |
| 10 | Výsledek srovnání A a B | Měření polohy tlačítka a ceny + srovnání od účastníků testu (tabulka Souhrn) | `Použitelnost.md`, Srovnání košíku A a B; `Záznamový arch testu.md` |
| 11 | Použitelnost a přístupnost | 6 úloh a počet kroků, hlavní nálezy podle závažnosti; axe audit před a po opravách, ovládání klávesnicí, WCAG 2.1 AA | `Použitelnost.md`, `Přístupnost.md` |
| 12 | Závěr | Co se povedlo, co bychom udělali dál (top 3 doporučení z Použitelnosti, nasazení a skutečné měření A/B) | `Použitelnost.md`, Doporučení |

## Ukázka naživo (slide 7)

1. Úvod → hledat „ESE14E“ → detail knihy.
2. Do košíku → `kosik.html?varianta=a`, pak `?varianta=b`.
3. Pokladna s prázdným e-mailem → chybová hláška → dokončit až po „Zaplaceno“.
4. Prodat → vyhledat Agrochemie → cena 200 Kč → zveřejnit.
