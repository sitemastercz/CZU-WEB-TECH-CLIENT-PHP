# Realizace, ošetření chybových hlášení: Studentský bazar učebnic ČZU

Dokument popisuje, co uživatel uvidí, když se něco nepovede: špatně vyplněný formulář, neexistující stránka, prázdný výsledek nebo chyba v prohlížeči. Všechny texty jsou česky a tykají, stejně jako zbytek webu.

## Zásady

- Hláška říká, co je špatně a co má uživatel udělat. Nepoužíváme kódy chyb ani technické výrazy.
- Chyba ve formuláři stojí přímo pod polem, kterého se týká, a začíná slovem „Chyba:“. Není tedy sdělená jen červenou barvou.
- Po odeslání formuláře s chybami skočí kurzor na první chybné pole.
- Chyby se ohlašují i čtečkám obrazovky (viz oddíl Přístupnost chyb).
- Každý chybový a prázdný stav nabízí další krok: tlačítko zpět do katalogu, zrušení filtrů nebo nový pokus.

## Chybové stránky

| Situace | Co uživatel uvidí | Další krok |
| --- | --- | --- |
| Neexistující kniha (`kniha.html?id=…` s neznámým kódem) nebo neexistující stránka (`404.html`) | Nadpis „Stránka nenalezena“, text „Tahle kniha nebo stránka neexistuje. Možná už byla prodaná, nebo je v adrese překlep.“ | Tlačítko „Zpět do katalogu“ |
| Stránku se nepodařilo vykreslit, například se nenačetla data katalogu | Nadpis „Něco se pokazilo“, text „Stránku se teď nepodařilo načíst. Zkus to prosím znovu za chvíli.“ | Tlačítko „Zkusit znovu“ načte stránku znovu |
| Vypnutý JavaScript na stránce, která ho potřebuje | Text „Tahle stránka potřebuje zapnutý JavaScript. Zapni ho prosím v prohlížeči a načti stránku znovu.“ | Hlavička a patička s odkazy fungují dál |

Obě chybové stránky mají značku `noindex`, aby je vyhledávače neukládaly. Podrobnost chyby se zapisuje do konzole prohlížeče, uživatel vidí jen obecný text.

![Neexistující kniha](404.png)

![Chyba při načtení stránky](chyba.png)

## Formulář v pokladně

| Pole | Kdy se chyba ukáže | Text hlášky |
| --- | --- | --- |
| E-mail | Prázdné pole | Chyba: Vyplň e-mail. |
| E-mail | Vyplněno, ale ne ve tvaru adresy | Chyba: Zadej e-mail ve tvaru jmeno@domena.cz. |
| Telefon | Prázdné pole | Chyba: Vyplň telefon. |
| Telefon | Méně než 9 číslic | Chyba: Telefon musí mít aspoň 9 číslic. |
| Souhlas s podmínkami | Nezaškrtnuto | Chyba: Potvrď souhlas s obchodními podmínkami. |

Chyba se objeví, když uživatel pole opustí, nebo když formulář odešle tlačítkem či klávesou Enter. Kontrolu dělá skript s českými texty, výchozí bubliny prohlížeče jsou vypnuté. Během oprav se text mění podle toho, co je v poli, a po opravě zmizí. Pod každým polem je i nápověda, například „Prodávající uvidí číslo až po zaplacení.“

![Pokladna po odeslání prázdného formuláře](pokladna-chyby.png)

## Formulář prodeje knihy

| Pole | Kdy se chyba ukáže | Text hlášky |
| --- | --- | --- |
| Název | Prázdné pole | Chyba: Vyplň název knihy. |
| Kód předmětu | Prázdné pole | Chyba: Vyplň kód předmětu, např. ESA01E. |
| Cena | Prázdná nebo nulová | Chyba: Zadej cenu větší než 0 Kč. |

Pole ceny propustí jen číslice, nejvýš pět. Písmena ani znaménko mínus tedy zadat nejdou a chybě se předchází už při psaní.

![Nová kniha po odeslání prázdného formuláře](prodat-chyby.png)

## Košík a platba

| Situace | Co uživatel uvidí |
| --- | --- |
| Uložený košík v prohlížeči je poškozený | Chyba: Uložený košík se nepodařilo načíst. Přidej knihy znovu. |
| Prohlížeč nedovolí košík uložit (plné nebo zakázané úložiště) | Chyba: Košík se nepodařilo uložit. Zkontroluj, jestli prohlížeč povoluje ukládání dat webů. |
| V košíku je kniha, která už v katalogu není | Kniha se z košíku odebere bez hlášky |
| Do konce rezervace zbývají méně než 2 minuty | „Rezervace vyprší za méně než 2 minuty.“ a tlačítko „Prodloužit o 15 minut“ |
| Rezervace vypršela | „Rezervace vypršela, knihy se vrátily do katalogu.“, tlačítko „Zaplatit“ se vypne a nabídne se „Obnovit objednávku“ |
| Přímý vstup na krok platby bez vyplněné pokladny | Web vrátí uživatele na pokladnu |
| Přímý vstup na pokladnu nebo platbu s prázdným košíkem | Web vrátí uživatele na první krok s prázdným košíkem |
| Návrat tlačítkem Zpět po zaplacení | Zůstane potvrzení „Zaplaceno“, objednávku nejde odeslat podruhé |

![Poškozený košík v úložišti prohlížeče](kosik-chyba-uloziste.png)

![Varování před vypršením rezervace](platba-varovani.png)

![Vypršená rezervace](platba-vyprsela.png)

## Prázdné stavy

| Kde | Co uživatel uvidí | Další krok |
| --- | --- | --- |
| Katalog, hledání bez výsledku | „Pro „…“ nic nemáme. Zkus jiný název nebo kód předmětu.“ | Tlačítko „Zrušit filtry“ |
| Katalog, filtry bez výsledku | „Na tyhle filtry teď nic nemáme. Zkus uvolnit cenu nebo fakultu.“ | Tlačítko „Zrušit filtry“ |
| Katalog, fakulta bez knih | Tlačítko fakulty ve filtru je vypnuté | Výběr jiné fakulty |
| Košík bez knih | Nadpis „Košík je prázdný“, text „V košíku zatím nic není. Najdi skripta podle předmětu v katalogu.“; tlačítko pro další krok je vypnuté | Tlačítko „Do katalogu“ |
| Prodej, kniha nenalezena | „Knihu „…“ jsme nenašli. Přidej ji jako novou.“ | Zvýrazněné tlačítko pro přidání nové knihy |

![Katalog, hledání bez výsledku](katalog-prazdny.png)

![Prázdný košík](kosik-prazdny.png)

## Stavová hlášení

Kromě chyb web potvrzuje i úspěšné akce, aby uživatel věděl, že se něco stalo.

| Akce | Hlášení |
| --- | --- |
| Přidání knihy do košíku | Tlačítko se změní na „V košíku“, objeví se odkaz „Přejít do košíku“ a odznak v hlavičce |
| Odebrání knihy z košíku | „Odebráno z košíku: název knihy.“ |
| Smazání inzerátu v účtu | „Inzerát název knihy je smazaný.“ a tlačítko „Vrátit zpět“ |
| Uložení nastavení účtu | Tlačítko se změní na „Uloženo“ |

## Přístupnost chyb

| Prvek | Řešení |
| --- | --- |
| Chybné pole | Atribut `aria-invalid="true"` a `aria-describedby` s odkazem na text chyby a nápovědu |
| Souhrn chyb po odeslání | Oblast `aria-live` s větou „Formulář obsahuje chyby: …“ |
| Chyby košíku a varování časovače | Oblast `role="alert"`, čtečka je přečte hned |
| Potvrzení akcí | Oblast `role="status"` |
| Fokus | Po odeslání na první chybné pole, po změně kroku na nadpis, po odebrání knihy na další tlačítko „Odebrat“ |
| Barva | Chyba má vždy text „Chyba:“, červená `#b3261e` je jen doplněk |

## Co ošetřené není

- Chyby serveru a selhání platby. Web žádný server ani platební bránu nevolá, takže k nim nemůže dojít.
- Výpadek připojení. Web běží z lokálních souborů.
- Vyprodaná kniha a souběh dvou kupujících. Katalog je pevný seznam titulů bez skladu.

## Ověření

Hlášky z tohoto dokumentu kontroluje automatický průchod webem (`Documentation/realizace-zdroje/check.mjs`). Ověřuje přesné texty, atribut `aria-invalid`, přesun fokusu, vypnutí tlačítka po vypršení rezervace i obě chybové stránky. 20. 11. 2026 proběhl bez chyb v prohlížečích Chromium, Firefox a WebKit.
