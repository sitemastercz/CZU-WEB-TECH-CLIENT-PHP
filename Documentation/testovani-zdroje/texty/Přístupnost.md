# Testování a analýzy, přístupnost: Studentský bazar učebnic ČZU

Přístupnost jsme ověřovali proti pravidlům **WCAG 2.1 na úrovni AA**. Audit běžel nad odevzdaným front endem (`front end/web`) a má dvě kola: stav před opravami a stav po nich. Automatické nástroje umí ověřit jen část pravidel, proto u každého kritéria uvádíme, jestli prošlo, neprošlo, nebo jsme ho netestovali, a čím jsme to zjistili. Se čtečkou obrazovky jsme web netestovali.

## Jak jsme testovali

| Metoda | Co kontroluje | Rozsah |
| --- | --- | --- |
| Automatická kontrola axe-core 4.10.3 | Pravidla WCAG 2.0 a 2.1 úrovně A a AA, která jdou ověřit strojově: kontrast textu, popisky polí, názvy tlačítek, role, struktura tabulek | 29 stavů nákupu, prodeje a účtu a k tomu 16 stránek na šířkách 1440, 390 a 320 px |
| Průchod klávesnicí | Celý nákup od detailu knihy po potvrzení platby jen klávesami Tab, Enter a mezerník | Oba vzhledy košíku |
| Kontrola fokusu | U každého prvku, na který se dá dojít klávesou Tab: je vidět rámeček a liší se dost od podkladu | 371 zastávek klávesy Tab na 16 stránkách |
| Kontrola struktury | Jeden nadpis `h1`, pořadí nadpisů, oblasti stránky, jazyk, odkaz „Přeskočit na obsah“, popisy obrázků | 16 stránek |
| Zúžení na 320 px | Obsah se nesmí posouvat do stran | 16 stránek |
| Omezený pohyb | Při nastavení „omezit pohyb“ v systému se animace vypnou | Úvod, katalog, košík |
| Strom přístupnosti | Tabulka košíku B zůstává tabulkou i na mobilu, kde ji styly skládají do karet | Košík B na 390 px |
| Čtečka obrazovky | Netestováno | |

Audit spouští skript `Documentation/testovani-zdroje/audit.mjs`. Surové výsledky obou kol jsou ve složce `vysledky`.

## Výsledek automatické kontroly

{{axe-souhrn}}

První běh hlásil chyby kontrastu, které byly chybou měření: kontrola proběhla během nájezdové animace, kdy jsou prvky ještě poloprůhledné. Po počkání na konec animace je výsledek nula.

U části prvků nástroj kontrast sám nevyhodnotil a označil je k ruční kontrole. Jde o prvky, jejichž podklad kreslí pomocný prvek (hlavička, karty knih, kroky nákupu), o znaky šipek a zaškrtnutí a o text na přechodu barev. Čísla v tabulce jsou výskyty sečtené přes všechny kontroly, stejný prvek se tedy počítá vícekrát. Skript je proto dopočítal z barvy písma a podkladu. Limit je 4,5 : 1 pro běžný text a 3 : 1 pro velké nadpisy.

{{kontrast}}

Zbylých devět výskytů jsou dva prvky: znak zaškrtnutí u nezaškrtnutého souhlasu v pokladně, který má průhlednou barvu a není vidět, a tečky čísla karty na přechodu barev v platbě, kde je tmavý text na světlém podkladu.

## Nalezené vady a opravy

První čtyři vady se týkají viditelnosti fokusu při ovládání klávesnicí, pátá titulku stránky a šestá lišty cookies. Automatická kontrola je nenašla, odhalila je až kontrola fokusu prvek po prvku a kontrola struktury.

| Č. | Vada | Kritérium | Kde | Oprava |
| --- | --- | --- | --- | --- |
| 1 | Vybraná fakulta ve filtru neměla viditelný fokus: bílý rámeček na bílém tlačítku | 2.4.7 Viditelný fokus | Katalog | Tmavý rámeček na vybraném tlačítku |
| 2 | Aktivní záložka v menu účtu neměla viditelný fokus ze stejného důvodu | 2.4.7 Viditelný fokus | Účet | Tmavý rámeček na aktivní záložce |
| 3 | Posuvník ceny měl rámeček uvnitř bílé dráhy, takže nebyl vidět | 2.4.7 Viditelný fokus | Katalog | Rámeček posunutý vně posuvníku |
| 4 | Rámeček tlačítka „Hledat“ byl bílý na bílém poli. Vidět byl jen rámeček kolem celého hledání, takže nešlo poznat, jestli je fokus v poli, nebo na tlačítku | 2.4.7 Viditelný fokus | Úvod | Tlačítko má vlastní zelený rámeček |
| 5 | Kroky nákupu a prodeje a záložky účtu měly stejný titulek stránky („Košík“, „Prodat knihu“, „Můj účet“), takže se podle něj nedalo poznat, kde uživatel je | 2.4.2 Titulek stránky | Košík, prodej, účet | Titulek se mění podle kroku a záložky |
| 6 | Posuvník ceny s fokusem zůstal v nižším okně (například 1366 × 768) schovaný pod lištou cookies | 2.4.11 Nezakrytý fokus (WCAG 2.2, navíc) | Katalog | Panel filtru se zkrátí o výšku lišty |

{{fokus}}

![Fokus před opravou: vybraná fakulta, posuvník a aktivní záložka nemají viditelný rámeček](fokus-pred.png)

![Fokus po opravě](fokus-po.png)

## Ovládání klávesnicí

Nákup jde v obou vzhledech dokončit bez myši. Po změně kroku se fokus přesune na nadpis, po odeslání formuláře s chybou na první chybné pole a po odebrání knihy na další tlačítko „Odebrat“.

{{klavesnice}}

Na žádné stránce se fokus nezasekl: průchod klávesou Tab vždy došel na konec stránky.

S viditelnou lištou cookies jsme měřili, kolik prvků s fokusem pod ní zůstane. Před opravou to byl posuvník ceny v katalogu:

{{lista}}

## Stav podle kritérií WCAG 2.1 AA

| Kritérium | Stav | Čím ověřeno |
| --- | --- | --- |
| 1.1.1 Netextový obsah | Prošlo | axe; obálka v detailu má popis „Obálka: název“, ostatní obálky jsou ozdobné a název knihy stojí vedle |
| 1.3.1 Informace a vztahy | Prošlo | axe (popisky polí, nadpisy, tabulka), kontrola struktury |
| 1.3.5 Účel vstupu | Prošlo | Kontrola kódu: pole e-mailu a telefonu mají `autocomplete` |
| 1.4.1 Použití barvy | Prošlo | Kontrola webu: chyby mají text „Chyba:“, vybraná položka se liší i tvarem |
| 1.4.3 Kontrast textu | Prošlo | axe, 0 výskytů; prvky, které axe nevyhodnotil, dopočítal skript, zbylé dva jsme posoudili ručně |
| 1.4.4 Změna velikosti textu, 1.4.10 Přeformátování | Prošlo | 16 stránek na 320 px bez posunu do stran |
| 1.4.11 Kontrast netextových prvků | Neprošlo, opraveno | Kontrola fokusu, vady 1 až 4 |
| 1.4.12 Rozestupy textu | Netestováno | |
| 1.4.13 Obsah při najetí myší | Prošlo | Kontrola kódu: náhled obálky jde schovat klávesou Esc |
| 2.1.1 Klávesnice | Prošlo | Nákup klávesnicí v obou vzhledech, 371 zastávek klávesy Tab |
| 2.1.2 Bez pasti na klávesnici | Prošlo | Průchod klávesou Tab na 16 stránkách |
| 2.2.1 Nastavitelný časový limit | Prošlo | Průchod webem: 2 minuty před koncem rezervace přijde varování s tlačítkem „Prodloužit o 15 minut“, prodloužit jde opakovaně a po vypršení jde objednávku obnovit |
| 2.3.3 Animace z interakce (úroveň AAA, navíc) | Prošlo | Při omezeném pohybu jsou animace vypnuté |
| 2.4.1 Přeskočení bloků | Prošlo | Odkaz „Přeskočit na obsah“ na všech stránkách |
| 2.4.2 Titulek stránky | Neprošlo, opraveno | Kontrola struktury, vada 5 |
| 2.4.3 Pořadí fokusu | Prošlo | Průchod klávesnicí, pořadí odpovídá pořadí na obrazovce |
| 2.4.6 Nadpisy a popisky | Prošlo | axe, kontrola struktury |
| 2.4.7 Viditelný fokus | Neprošlo, opraveno | Kontrola fokusu, vady 1 až 4 |
| 3.1.1 Jazyk stránky | Prošlo | `lang="cs"` na všech stránkách |
| 3.2.3 Konzistentní navigace | Prošlo | Kontrola webu: stejná hlavička a patička na všech stránkách |
| 3.3.1 Identifikace chyby, 3.3.3 Návrh opravy | Prošlo | Automatický průchod webem ověřuje texty chyb u polí |
| 3.3.2 Popisky a pokyny | Prošlo | axe, 0 výskytů |
| 4.1.2 Název, role, hodnota | Prošlo | axe; přepínače mají `aria-pressed` s hodnotou true nebo false |
| 4.1.3 Stavové zprávy | Prošlo jen kontrolou kódu | Oblasti `role="status"` a `role="alert"`; čtečkou neověřeno |

V tabulce jsou kritéria, která jsme posuzovali, a 1.4.12, které jsme netestovali. Neposuzovali jsme 1.3.2, 1.3.3, 1.3.4, 1.4.5, 2.1.4, 2.2.2, 2.3.1, 2.4.4, 2.4.5, 2.5.2, 2.5.3, 3.1.2, 3.2.1, 3.2.2, 3.2.4, 3.3.4 a 4.1.1. Kritéria pro zvuk, video, gesta a pohybové ovládání se webu netýkají.

## Nad rámec WCAG 2.1

Novější verze WCAG 2.2 přidává požadavek na velikost cíle aspoň 24 × 24 px. Web ho zatím celý nesplňuje. Tyto prvky jsme neopravovali, protože by změna zasáhla vzhled:

{{male-cile}}

## Co jsme netestovali

- **Čtečka obrazovky.** Ověřili jsme jen strom přístupnosti v prohlížeči. Tabulka košíku B zůstává na mobilu tabulkou s hlavičkami sloupců, i když ji styly skládají do karet.
- **Skuteční uživatelé s postižením.**
- **Rozestupy textu a vlastní styly uživatele.**
- **Firefox a Safari.** Automatická kontrola běžela v prohlížeči Chromium. Testovací sestavení WebKitu klávesou Tab přeskakuje odkazy a tlačítka; ve skutečném Safari jsme to neověřovali.

Pro rychlý test s VoiceOverem na Macu (asi 5 minut): zapnout klávesami Cmd + F5, otevřít `kniha.html?id=biochemie`, klávesami Ctrl + Option + šipka vpravo dojít na „Do košíku“ a potvrdit, přejít do košíku, pokračovat do pokladny, odeslat prázdný formulář a poslechnout si, jestli čtečka přečte souhrn chyb a text chyby u e-mailu.

## Prohlášení o přístupnosti na webu

Stránku `pristupnost.html` jsme po auditu upravili. Uvádí stav „částečně v souladu“ s WCAG 2.1 AA, datum auditu 20. 11. 2026, co audit našel a opravil a co zůstává známým omezením.
