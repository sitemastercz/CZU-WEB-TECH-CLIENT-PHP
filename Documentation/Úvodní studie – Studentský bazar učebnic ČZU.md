# Úvodní studie – Studentský bazar učebnic ČZU

Oct 8, 2026 · @S

## 1. Idea

Studentský bazar je e-shop typu marketplace, kde studenti ČZU prodávají použité učebnice a skripta. Web drží platbu v úschově a kniha se předává přes EVROBOX na koleji, takže se kupující a prodávající nemusí potkat.

### Problém

- Učebnice a skripta jsou drahé a po zkoušce je student většinou už nepotřebuje.
- Prodej přes Facebook skupiny nebo Bazoš je nepřehledný: nedá se hledat podle předmětu a chybí ochrana při platbě.
- Osobní předání znamená domlouvat čas a místo, což kvůli rozvrhům často nevyjde.

### Řešení

- **Katalog podle studia:** hledání podle názvu, autora, kódu předmětu, fakulty a kvality knihy (A–D).
- **Platba předem do úschovy:** kupující platí na účet webu, prodávající dostane peníze až po předání.
- **Předání přes EVROBOX:** schránka na koleji ČZU, kde odesílatel zadá telefon příjemce a vloží věc. Příjemci přijde SMS s kódem pro vyzvednutí.
- **Stav objednávky na webu:** obě strany vidí, v jaké fázi objednávka je.

### Kvalita knih a fotky

Každý inzerát má kategorii kvality A–D a vlastní fotky, takže kupující ví, co dostane. Kategorii vybírá prodávající sám při přidání knihy podle popisu níže.

| Kategorie | Název | Popis |
| --- | --- | --- |
| A | Jako nová | Bez poznámek a podtrhání, nepoškozená |
| B | Zachovalá | Drobné známky používání, nanejvýš pár poznámek tužkou |
| C | Používaná | Poznámky nebo podtrhání, opotřebená obálka, kompletní |
| D | Poškozená | Hodně poznámek, poškozená obálka nebo vazba, ale čitelná a kompletní |

Prodávající nahraje 2 až 5 fotek: povinně obálku a ukázku vnitřních stránek. Cenu si prodávající volí sám, web ji neurčuje ani neomezuje.

### Cílové skupiny

| Persona | Kdo to je | Co potřebuje |
| --- | --- | --- |
| Kupující | Student nižšího ročníku, hledá skripta na začátku semestru, často z mobilu | Najít knihu rychle podle předmětu, ušetřit, neplatit naslepo |
| Prodávající | Student vyššího ročníku, má doma skripta z minulých semestrů | Prodat s minimem práce, bez schůzek, s jistotou, že dostane peníze |

Student přichází s jedním ze dvou cílů: prodat své knihy, nebo něco koupit. **Prodej vyžaduje účet (**kvůli číslu účtu pro výplatu, registrace jde s jakýmkoli e-mailem, ověřuje se jen e-mail odkazem, telefon ne), **nákup jde i bez účtu jako host**.

### Konkurence a odlišení

| Platforma | Hledání podle předmětu | Ochrana platby | Předání |
| --- | --- | --- | --- |
| Facebook skupiny | Ne | Ne | Osobní schůzka |
| Bazoš | Ne | Ne | Osobní nebo poštou |
| Vinted | Ne | Ano (úschova) | Výdejní místa dopravců |
| **Náš bazar** | **Ano** | **Ano (úschova)** | **EVROBOX na koleji** |

Odlišení: zaměření na jednu školu, hledání podle kódu předmětu a předání bez poštovného přímo v areálu ČZU.

### Obchodní model

Web si strhne provizi **5 %** z ceny při výplatě prodávajícímu. Kupující platí přesně cenu z inzerátu.

| Položka | Částka |
| --- | --- |
| Kupující zaplatí | 300 Kč |
| Provize webu (5 %) | 15 Kč |
| Prodávající dostane | 285 Kč |

Prodávající vidí částku k výplatě už při vkládání inzerátu.

### Průběh objednávky

1. Kupující vloží knihu do košíku a závazně objedná, s účtem nebo bez něj jako host (vyplní jen e-mail a telefon). Objednávka dostane variabilní symbol a kniha se dočasně stáhne z nabídky.
2. Kupující zaplatí okamžitou platbou přes QR kód na účet webu (Fio banka) **do 60 minut od objednávky, jinak se objednávka zruší a kniha je znovu dostupná**.
3. PHP skript stáhne pohyby přes Fio API, podle variabilního symbolu a částky spáruje platbu a objednávka přejde do stavu **Zaplaceno**.
4. Prodávající dostane výzvu k předání a telefon kupujícího.
5. Prodávající vloží knihu do EVROBOXu, zadá telefon kupujícího a na webu klikne **„Vloženo“** (vybere, na které koleji).
6. Kupujícímu přijde z EVROBOXu SMS s kódem. Knihu vyzvedne **do 3 dnů** a na webu klikne **„Vyzvednuto“**.
7. Web vyplatí prodávajícímu cenu po odečtení provize převodem na jeho bankovní účet (zadává ho v nastavení účtu).

&#91;embedded content: stavy objednávky · 5 hlavních stavů, 2 výjimky\]

Hlavní cesta vede zleva doprava; když prodávající knihu nevloží včas, objednávka se přeřadí jinému, nebo zruší s vrácením peněz.

### Lhůty a výjimky

| Situace | Lhůta | Co se stane po uplynutí |
| --- | --- | --- |
| Zaplacení | 60 minut od závazné objednávky | Objednávka se zruší, kniha je znovu v nabídce |
| Vložení do boxu, stejnou knihu nabízí více prodávajících | 24 hodin | Objednávka se nabídne dalšímu prodávajícímu se stejnou knihou |
| Vložení do boxu, jediný prodávající | 48 hodin, prodloužení až na 72 hodin | Objednávka se zruší a kupujícímu se vrátí peníze |
| Vyzvednutí | 3 dny | Prodávající dostane výzvu, ať si knihu z boxu vyzvedne zpět; kupujícímu se vrátí cena mínus storno poplatek |

Právo předat objednávku jinému prodávajícímu se použije i tehdy, když prodávající sám klikne **„Nestihnu“**. Za stejnou nebo nižší cenu se objednávka přeřadí automaticky a rozdíl se vrátí. Jinak web nejdřív požádá kupujícího o souhlas.

### Nevyzvednutá kniha

Když kupující knihu do 3 dnů nevyzvedne, web vyzve prodávajícího, ať si ji z EVROBOXu vezme zpět, a kniha se vrátí do nabídky. Kupující už má zaplaceno, takže mu web strhne **storno poplatek 20 %** a zbytek vrátí. Z poplatku si web nechá **25 %** a **75 %** dostane prodávající jako kompenzaci. Procenta jsou návrh.

| Položka (kniha za 300 Kč) | Částka |
| --- | --- |
| Kupující zaplatil | 300 Kč |
| Storno poplatek (20 %) | 60 Kč |
| Vráceno kupujícímu | 240 Kč |
| Webu (25 % z poplatku) | 15 Kč |
| Prodávajícímu jako kompenzace (75 % z poplatku) | 45 Kč |

Web tak dostane stejných 15 Kč jako při běžném prodeji. Vrácení peněz i kompenzace jdou převodem na bankovní účet.

### Technické řešení

- **Web:** PHP + MySQL, responzivní front end (studenti nakupují hlavně z mobilu).
- **Platby:** QR platba s variabilním symbolem, párování přes Fio API (dotaz nejvýše jednou za 30 sekund, kontrola každou minutu). Výplaty prodávajícím a vratky kupujícím jdou převodem na bankovní účet.
- **Plánované úlohy (cron):** párování plateb, hlídání lhůt, rušení a přeřazování objednávek.
- **Ochrana údajů:** telefon kupujícího vidí prodávající až po zaplacení.

### Otevřené otázky

- Název webu a doména.
- Na kterých kolejích ČZU jsou EVROBOXy a jaké mají rozměry schránek?
- Ochrana EVROBOXu proti nevyzvednutí: předpokládáme, že po vypršení lhůty pošle EVROBOX kód k vyzvednutí odesílateli (prodávajícímu). Ověřit, jakou lhůtu EVROBOX má, a sladit s ní naše 3 dny.
