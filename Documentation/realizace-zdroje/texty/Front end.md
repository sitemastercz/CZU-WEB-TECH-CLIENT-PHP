# Realizace, front end: Studentský bazar učebnic ČZU

Front end bazaru (pracovní název inzertio) je statický web z HTML, CSS a JavaScriptu. Nepotřebuje server ani databázi a leží ve složce `front end/web`. Vzhled, texty i chování přebírá z naší vývojové verze ve frameworku Next.js. Nákup, prodej i účet jdou projít celé od první stránky po potvrzení.

![Úvodní stránka na šířce 1440 px](uvod.png)

## Jak web spustit

1. Otevři soubor `front end/web/index.html` v prohlížeči. Stačí dvojklik, instalace není potřeba.
2. Ostatní stránky jsou dostupné z menu a z odkazů na úvodu.
3. Vzhled košíku se vybere náhodně. Variantu A otevře soubor `kosik-a.html`, variantu B soubor `kosik-b.html` (stejně fungují adresy `kosik.html?varianta=a` a `kosik.html?varianta=b`).

## Použité technologie

| Vrstva | Řešení |
| --- | --- |
| HTML | 11 stránek a 2 vstupy do variant košíku, sémantické značky (`header`, `nav`, `main`, `footer`, `section`, `aside`), jeden nadpis `h1` na stránce |
| CSS | 28 souborů bez frameworku: CSS proměnné, grid a flexbox, společné styly v `css/main.css`, styly stránek zvlášť |
| JavaScript | 12 souborů bez knihoven a bez sestavovacího kroku; společné jádro, každá stránka má svůj soubor |
| Data | `js/data.js`: 61 skript a učebnic ČZU a 7 fakult, obálky ve složce `img/obalky` |
| Písma | Sora a IBM Plex Mono, uložená lokálně ve formátu woff2 |
| Úložiště | `localStorage` prohlížeče: obsah košíku, přidělený vzhled košíku, volba v liště cookies |

## Jak skripty pracují

- Každá stránka drží stav v jednom objektu. Z něj funkce `view()` složí HTML a `morph()` ho porovná s tím, co je na stránce, a změní jen rozdíly. Rozepsané pole, fokus ani běžící animace se tak při překreslení neztratí.
- Značka `html` před šablonou každou vloženou hodnotu automaticky převede na text. Název knihy nebo hledaný výraz proto nemůže do stránky vložit vlastní značky.
- Šablona formuláře dodá jen výchozí hodnotu, aktuální hodnotu skript čte přímo z pole. Díky tomu funguje i obnovení formuláře prohlížečem po návratu tlačítkem Zpět.
- Kliknutí obsluhuje na každé stránce jedna funkce podle tabulky, která ke každému prvku přiřadí akci.

## Stránky

| Soubor | Co stránka dělá | Stav |
| --- | --- | --- |
| `index.html` | Úvod: hledání, fakulty, čerstvé knihy, tři kroky „Jak to funguje“, kalkulačka výplaty, EVROBOX | Hotovo |
| `katalog.html` | Katalog: filtr fakulty a ceny, hledání, řazení, načítání po 24 knihách; fakulta a hledaný výraz jsou v adrese | Hotovo |
| `kniha.html?id=…` | Detail knihy: obálka, cena, tlačítko „Do košíku“, údaje o knize, další skripta k předmětu | Hotovo |
| `kosik.html` | Košík ve třech krocích: košík, pokladna, platba s odpočtem 60 minut; ve dvou vzhledech A a B | Hotovo, včetně odpočtu rezervace |
| `prodat.html` | Prodej ve třech krocích: najdi knihu, údaje a cena, hotovo | Hotovo, s výpočtem provize |
| `ucet.html` | Účet se záložkami Prodeje, Nákupy, Moje knihy a Nastavení | Hotovo, s ukázkovými objednávkami |
| `kontakt.html`, `obchodni-podminky.html`, `cookies.html`, `pristupnost.html` | Informační stránky | Hotovo |
| `404.html` | Stránka pro neexistující adresu | Hotovo |
| `kosik-a.html`, `kosik-b.html` | Přímý vstup do košíku ve variantě A nebo B pro předvedení A/B testu | Hotovo |

![Katalog s filtrem fakulty, ceny a řazením](katalog.png)

![Detail knihy](kniha.png)

## Nákup

Košík drží knihy v úložišti prohlížeče, takže přežije přechod mezi stránkami i zavření okna. Odznak u košíku v hlavičce ukazuje počet knih. Nákup má tři kroky a krok je vidět v adrese (`?krok=pokladna`, `?krok=platba`), takže funguje tlačítko Zpět v prohlížeči.

![Košík, krok 1 (vzhled A)](kosik-a.png)

![Pokladna, krok 2](pokladna.png)

![Platba, krok 3 s odpočtem](platba.png)

## Prodej a účet

Prodávající nejdřív vyhledá knihu v katalogu, nebo ji přidá jako novou. Při psaní ceny hned vidí provizi 5 % a částku, kterou dostane. Účet ukazuje na ukázkových datech, jak prodávající potvrdí vložení knihy do EVROBOXu a kupující její vyzvednutí.

![Prodej, krok 2: údaje a cena](prodat-2.png)

![Účet, záložka Prodeje](ucet.png)

## Responzivita

Rozložení se mění na šířkách 1100, 900 a 720 px, drobné úpravy jsou na 420 a 380 px. Pod 720 px se obsah skládá do jednoho sloupce a menu se zmenší na ikony. Automatický průchod hlídá, že stránky na šířce 390 px nepřetékají do stran.

![Úvod na mobilu, 390 px](uvod-mobil.png)

![Katalog na mobilu, 390 px](katalog-mobil.png)

## Srovnání s informační architekturou

| Stránka podle studie | Ve front endu | Poznámka |
| --- | --- | --- |
| Úvod, Katalog, Detail knihy | Ano | Katalog jedné fakulty je `katalog.html?fakulta=PEF` |
| Košík, Pokladna, Platba | Ano | Tři kroky jedné stránky `kosik.html` |
| Přidat knihu | Ano | Vyhledání knihy, nová kniha, cena s provizí |
| Můj účet (Nákupy, Prodeje, Moje knihy, Nastavení) | Ano | Účet s ukázkovými objednávkami |
| Výdejní místa EVROBOX, Jak to funguje | Ano | Sekce úvodní stránky |
| Obchodní podmínky a GDPR, Kontakt | Ano | Samostatné stránky |
| Kvalita knihy | Ano | Kategorie kvality ze studie a jméno prodávajícího v košíku B |

## Struktura složky

| Cesta | Obsah |
| --- | --- |
| `front end/web/*.html` | Stránky webu |
| `front end/web/css` | Styly: `main.css` načítá společné soubory, stránky přidávají svůj (`home.css`, `catalog.css`, `detail.css`, `cart.css`, `kosik-b.css`, `sell.css`, `account.css`) |
| `front end/web/js` | Jádro: `html.js` (šablony a překreslení), `store.js` (košík v úložišti a odznak), `app.js` (sdílené šablony), `cookies.js` (lišta). Data: `data.js`. Stránky: `home.js`, `katalog.js`, `kniha.js`, `kosik.js`, `prodat.js`, `ucet.js`. Vzhled košíku: `ab.js`. |
| `front end/web/img`, `front end/web/fonts` | Obálky knih, ikona a písma |

HTML stránky jsou ručně udržovaný zdroj. Vznikly převodem z vývojové verze a dál se upravují přímo. Generovaný je jen soubor `js/data.js`.

## Ověření

Web ověřuje automatický průchod, který otevře stránky z disku a projde je jako uživatel. 20. 11. 2026 proběhl bez chyb v prohlížečích Chromium (jádro Chrome a Edge), Firefox a WebKit (jádro Safari).

- Úvod: lišta cookies, šest knih v nabídce, kalkulačka výplaty, hledání do katalogu.
- Katalog: stránkování, filtr fakulty a ceny, řazení, prázdný stav, zrušení filtrů.
- Nákup: přidání knih v detailu, odebrání z košíku, chyby formuláře, platba s odpočtem až po potvrzení.
- Košík ve vzhledu A i B na šířce 1440 i 390 px a náhodné přidělení vzhledu.
- Prodej, účet, chybové stránky a stav bez JavaScriptu.
- Jádro překreslení: přesun prvků beze ztráty identity, zachování rozepsaného pole, vložená hodnota jako text.
- Na každé stránce žádná chyba v konzoli, žádný nenačtený soubor a žádný odkaz na neexistující stránku.
