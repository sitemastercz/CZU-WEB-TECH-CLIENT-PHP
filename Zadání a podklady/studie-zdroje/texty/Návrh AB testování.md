# Návrh A/B testování: Studentský bazar učebnic ČZU

Testuje se stránka **Košík**, tedy místo, kde se rozhoduje, jestli student objednávku dokončí. Obě varianty mají stejný obsah, liší se rozložením. Wireframy obou variant jsou níže a ve složce `wireframe` (`wireframes.pdf`). Test poběží od 20. 11. do 11. 12.

## Varianty

| | Varianta A (kontrolní) | Varianta B |
| --- | --- | --- |
| Princip | Dvousloupcové rozložení: knihy vlevo, souhrn objednávky v tmavé kartě vpravo | Rozložení podle zavedeného vzoru českých e-shopů (např. šablony platformy Shoptet) |
| Kroky nákupu | Malé krokové štítky vpravo vedle nadpisu | Postupový pruh přes celou šířku pod nadpisem: Košík › Kontakt › Platba |
| Seznam knih | Řádky s obálkou, názvem, kvalitou a cenou | Tabulka se sloupci: obálka, název, kvalita, prodávající, cena, odebrat |
| Souhrn a tlačítko | V kartě vpravo nahoře, tlačítko „K pokladně“ | Pod tabulkou vpravo: mezisoučet, doprava přes EVROBOX zdarma, celkem; velké tlačítko „Pokračovat k objednávce“ |
| Navigace zpět | Krokový štítek „Zpět“ | Odkaz „Zpět do katalogu“ vlevo pod tabulkou |
| Důvěra | Krátká věta pod tlačítkem | Pruh se třemi výhodami pod souhrnem (bezpečná platba, EVROBOX, bez registrace) |

## Hypotéza a metriky

- **Hypotéza:** Většina studentů nakupuje na e-shopech postavených na stejném vzoru jako varianta B. Známé rozložení, jasný postup a výrazné tlačítko pod souhrnem zvýší počet studentů, kteří z košíku pokračují k objednávce.
- **Hlavní metrika:** podíl košíků, ze kterých student pokračuje do pokladny.
- **Kontrolní metriky:** podíl dokončených a zaplacených objednávek (nesmí klesnout), počet odebraných knih z košíku.

## Provedení

| Položka | Řešení |
| --- | --- |
| Rozdělení | 50 : 50, varianta podle náhodné cookie, student vidí stále stejnou |
| Měření | Google Analytics 4 (událost `ab_variant` a konverzní události), jen po souhlasu v cookie liště |
| Délka | 20. 11. až 11. 12. (3 týdny, zahrnuje víkendy i začátek zkouškového) |
| Vyhodnocení | Rozdíl konverzí, test statistické významnosti (chí-kvadrát, p < 0,05) |
| Riziko | Málo návštěv za 3 týdny. Pokud nevyjde významnost, vyhodnotíme trend a doplníme ho poznatky z testu použitelnosti. |
