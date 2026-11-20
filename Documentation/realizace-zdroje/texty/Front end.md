# Realizace, front end: Studentský bazar učebnic ČZU

Front end bazaru (pracovní název **inzertio**) je statický web z HTML, CSS a JavaScriptu. Nepotřebuje server ani databázi a leží ve složce `front end/web`. Vzhled, texty i chování přebírá z naší vývojové verze ve frameworku Next.js. Odevzdaná verze je klikací prototyp: nákup, prodej i účet jdou projít celé, ale objednávky, platby ani inzeráty se nikam neodesílají.

![Úvodní stránka na šířce 1440 px](uvod.png)

## Jak web spustit

1. Otevři soubor `front end/web/index.html` v prohlížeči. Stačí dvojklik, instalace není potřeba.
2. Ostatní stránky jsou dostupné z menu a z odkazů na úvodu.
3. Vzhled košíku se vybere náhodně. Konkrétní variantu vynutíš adresou `kosik.html?varianta=a` nebo `kosik.html?varianta=b`.

Web jsme z disku ověřili automaticky v testovacích sestaveních prohlížečů Chromium (jádro Chrome a Edge), Firefox a WebKit (jádro Safari).

## Použité technologie

| Vrstva | Řešení |
| --- | --- |
| HTML | 11 stránek, sémantické značky (`header`, `nav`, `main`, `footer`, `section`, `aside`), jeden nadpis `h1` na stránce |
| CSS | 28 souborů bez frameworku: CSS proměnné, grid a flexbox, společné styly v `css/main.css`, styly stránek zvlášť |
| JavaScript | 12 souborů bez knihoven a bez sestavovacího kroku; společné jádro, každá stránka má svůj soubor |
| Data | `js/data.js`: 61 skript a učebnic ČZU a 7 fakult, obálky ve složce `img/obalky`; soubor generuje `gen-data.mjs` ze zdroje `data/catalog.json` |
| Písma | Sora a IBM Plex Mono, uložená lokálně ve formátu woff2 |
| Úložiště | `localStorage` prohlížeče: obsah košíku, přidělený vzhled košíku, volba v liště cookies |

## Jak skripty pracují

- **Stav, šablona, překreslení.** Každá stránka drží stav v jednom objektu. Z něj funkce `view()` složí HTML a `morph()` ho porovná s tím, co je na stránce, a změní jen rozdíly. Rozepsané pole, fokus ani běžící animace se tak při překreslení neztratí.
- **Bezpečné šablony.** Značka `html` před šablonou každou vloženou hodnotu automaticky převede na text. Název knihy nebo hledaný výraz proto nemůže do stránky vložit vlastní značky.
- **Hodnoty formulářů patří polím.** Šablona dodá jen výchozí hodnotu, aktuální hodnotu skript čte přímo z pole. Díky tomu funguje i obnovení formuláře prohlížečem po návratu tlačítkem Zpět.
- **Jedna obsluha kliknutí.** Každá stránka má tabulku „prvek → akce“ místo řetězce podmínek.

## Stránky

| Soubor | Co stránka dělá | Stav |
| --- | --- | --- |
| `index.html` | Úvod: hledání, fakulty, čerstvé knihy, tři kroky „Jak to funguje“, kalkulačka výplaty, EVROBOX | Hotovo |
| `katalog.html` | Katalog: filtr fakulty a ceny, hledání, řazení, načítání po 24 knihách; fakulta a hledaný výraz jsou v adrese | Hotovo |
| `kniha.html?id=…` | Detail knihy: obálka, cena, tlačítko „Do košíku“, údaje o knize, další skripta k předmětu | Hotovo |
| `kosik.html` | Košík ve třech krocích: košík, pokladna, platba s odpočtem 60 minut; ve dvou vzhledech A a B | Prototyp, platba se neprovádí |
| `prodat.html` | Prodej ve třech krocích: najdi knihu, údaje a cena, hotovo | Prototyp, inzerát se neukládá |
| `ucet.html` | Účet se záložkami Prodeje, Nákupy, Moje knihy a Nastavení | Prototyp s ukázkovými daty |
| `kontakt.html`, `obchodni-podminky.html`, `cookies.html`, `pristupnost.html` | Informační stránky | Hotovo, údaje provozovatele jsou zástupné |
| `404.html` | Stránka pro neexistující adresu | Hotovo |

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
| Přidat knihu | Ano | Bez nahrávání fotek, pole je označené „připravujeme“ |
| Můj účet (Nákupy, Prodeje, Moje knihy, Nastavení) | Ano | Ukázkový účet bez přihlášení |
| Výdejní místa EVROBOX, Jak to funguje | Ano | Sekce úvodní stránky |
| Obchodní podmínky a GDPR, Kontakt | Ano | Kontakt bez formuláře |
| Přihlášení a registrace | Ne | Web nemá server, účet je jen ukázka |
| Administrace | Ne | Stejný důvod |
| Kvalita A až D a fotky od prodávajících | Částečně | Katalog obsahuje tituly skript, ne jednotlivé inzeráty. Kvalita knihy (názvy kategorií ze studie) a jméno prodávajícího v košíku jsou ukázkové hodnoty. |
| Platba QR kódem | Ne | Platba je ukázka s tlačítkem „Zaplatit“ |

## Struktura složky

| Cesta | Obsah |
| --- | --- |
| `front end/web/*.html` | Stránky webu |
| `front end/web/css` | Styly: `main.css` načítá společné soubory, stránky přidávají svůj (`home.css`, `catalog.css`, `detail.css`, `cart.css`, `kosik-b.css`, `sell.css`, `account.css`) |
| `front end/web/js` | Jádro: `html.js` (šablony a překreslení), `store.js` (košík v úložišti a odznak), `app.js` (sdílené šablony), `cookies.js` (lišta). Data: `data.js`. Stránky: `home.js`, `katalog.js`, `kniha.js`, `kosik.js`, `prodat.js`, `ucet.js`. Vzhled košíku: `ab.js`. |
| `front end/web/img`, `front end/web/fonts` | Obálky knih, ikona a písma |
| `Documentation/realizace-zdroje` | Zdroje těchto dokumentů, generátor dat a automatický průchod webem |

HTML stránky jsou ručně udržovaný zdroj. Vznikly převodem z vývojové verze a dál se upravují přímo. Generovaný je jen soubor `js/data.js`.

## Ověření

Web ověřuje skript `Documentation/realizace-zdroje/check.mjs` (knihovna Playwright). Otevře stránky z disku a projde je jako uživatel. 20. 11. 2026 proběhl bez chyb v prohlížečích Chromium, Firefox i WebKit.

- Úvod: lišta cookies, šest knih v nabídce, kalkulačka výplaty, hledání do katalogu.
- Katalog: stránkování, filtr fakulty a ceny, řazení, prázdný stav, zrušení filtrů.
- Nákup: přidání knih v detailu, odebrání z košíku, chyby formuláře, platba s odpočtem až po potvrzení.
- Košík ve vzhledu A i B na šířce 1440 i 390 px a náhodné přidělení vzhledu.
- Prodej, účet, chybové stránky a stav bez JavaScriptu.
- Jádro překreslení: přesun prvků beze ztráty identity, zachování rozepsaného pole, vložená hodnota jako text.
- Na každé stránce žádná chyba v konzoli, žádný nenačtený soubor a žádný odkaz na neexistující stránku.

## Co hotové není

- Přihlášení, registrace a administrace.
- Skutečné objednávky, platby, e-maily a SMS.
- Ukládání inzerátů a nahrávání fotek.
- Měření návštěvnosti. Web žádný měřicí nástroj nenačítá.
- Údaje provozovatele v právních textech jsou zástupné a texty popisují plánovaný provoz, ne tuto verzi.
