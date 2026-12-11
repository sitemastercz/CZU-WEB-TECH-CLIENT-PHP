# Informační architektura: Studentský bazar učebnic ČZU

## Mapa webu

![Mapa webu: 6 sekcí, 17 stránek](mapa-webu.svg)

Každá stránka je nejvýše 2 kliknutí od úvodu. Přihlášení, registrace a chybové stránky stojí mimo strom a jsou dostupné odkudkoli.

## Popis stránek

Web má 3 úrovně přístupu: návštěvník (nepřihlášený), přihlášený student (kupující i prodávající zároveň) a administrátor.

| Stránka | Obsah | Kdo ji vidí |
| --- | --- | --- |
| Úvod | Vyhledávání podle názvu nebo kódu předmětu, nejnovější knihy, 3 kroky „Jak to funguje“ | Všichni |
| Katalog | Seznam knih, filtry: fakulta, předmět, cena, kvalita A až D, řazení; karta knihy ukazuje první fotku a štítek kvality | Všichni |
| Detail knihy | Galerie fotek od prodávajícího, název, autor, předmět, kvalita A až D s vysvětlením, cena, tlačítko „Koupit“ | Všichni |
| Košík | Vybrané knihy rozdělené podle prodávajícího, celková cena | Všichni |
| Pokladna | Shrnutí objednávky, kontakt kupujícího (e-mail, telefon pro SMS z EVROBOXu), souhlas s podmínkami, potvrzení; možnost nákupu bez registrace | Všichni |
| Platba | QR kód, číslo účtu, variabilní symbol, částka, odpočet 60 minut od závazné objednávky | Všichni |
| Přidat knihu | Formulář: název, autor, ISBN, předmět, výběr kvality A až D (prodávající volí sám podle popisu kategorií), cena (volí ji prodávající), nahrání fotek (2 až 5, povinné); ukazuje částku po provizi 5 % | Přihlášený |
| Můj účet, Nákupy | Objednávky kupujícího se stavem, tlačítko „Vyzvednuto“ | Přihlášený |
| Můj účet, Prodeje | Objednávky k předání, telefon kupujícího, tlačítka „Vloženo“, „Nestihnu“, „Prodloužit“, u nevyzvednuté knihy „Vyzvednuto zpět“ | Přihlášený |
| Můj účet, Moje knihy | Vlastní inzeráty: upravit, skrýt, smazat | Přihlášený |
| Můj účet, Nastavení | Jméno, telefon, číslo účtu pro výplaty | Přihlášený |
| Výdejní místa EVROBOX | Seznam kolejí s EVROBOXem, adresa, otevírací doba | Všichni |
| Jak to funguje | Postup nákupu a prodeje, lhůty, provize | Všichni |
| Obchodní podmínky a GDPR | Pravidla, ochrana osobních údajů | Všichni |
| Kontakt | Formulář a e-mail | Všichni |
| Přihlášení / Registrace | Registrace s jakýmkoli e-mailem (ověření jen odkazem v e-mailu, telefon se neověřuje), obnova hesla | Nepřihlášený |
| Admin, Objednávky | Přehled všech objednávek a stavů, ruční zásah | Administrátor |
| Admin, Platby a výplaty | Spárované a nespárované platby, výplaty prodávajícím na bankovní účet, vratky a storno poplatky | Administrátor |
| Admin, Uživatelé a knihy | Blokace uživatelů, moderace inzerátů | Administrátor |
| Chybové stránky | 404, chyba platby, vypršená objednávka | Všichni |

## Kvalita knih a fotky

Prodávající při přidání knihy sám vybere jednu ze 4 kategorií kvality a nahraje vlastní fotky. Kategorie se zobrazuje v katalogu, v detailu knihy a slouží jako filtr.

| Kategorie | Název | Popis pro prodávajícího |
| --- | --- | --- |
| A | Jako nová | Bez poznámek a podtrhání, nepoškozená obálka i vazba |
| B | Zachovalá | Drobné známky používání, nanejvýš pár poznámek tužkou |
| C | Používaná | Poznámky nebo podtrhání, opotřebená obálka, všechny stránky jsou |
| D | Poškozená | Hodně poznámek, poškozená obálka nebo vazba, ale čitelná a kompletní |

**Pravidla pro fotky (návrh):**

- 2 až 5 fotek, povinně obálka a ukázka vnitřních stránek.
- Formáty JPG, PNG nebo WebP, nejvýše 5 MB na fotku.
- První fotka je náhled v katalogu, prodávající může pořadí změnit.
- Chybové hlášky: chybí fotka, nepodporovaný formát, příliš velký soubor, nevybraná kvalita.

## Navigace

Hlavní menu nese jen to, co student dělá nejčastěji: hledá knihu a prodává knihu. Ostatní je v uživatelském menu a patičce.

| Místo | Položky |
| --- | --- |
| Hlavní menu | Logo (odkaz na Úvod), vyhledávací pole, Katalog, Prodat knihu, Košík (s počtem kusů) |
| Uživatelské menu (po přihlášení) | Nákupy, Prodeje, Moje knihy, Nastavení, Odhlásit |
| Nepřihlášený | Přihlásit / Registrovat místo uživatelského menu |
| Upozornění | Odznak u uživatelského menu, když prodávající má knihu k vložení do boxu nebo kupující platbu k dokončení |
| Patička | Jak to funguje, Výdejní místa EVROBOX, Obchodní podmínky, GDPR, Kontakt |
| Admin | Samostatná sekce /admin s vlastním menu: Objednávky, Platby a výplaty, Uživatelé a knihy |

Na mobilu se hlavní menu sbalí do hamburgeru, vyhledávání a košík zůstanou vždy viditelné. Drobečková navigace se ukazuje v katalogu a detailu knihy (Katalog › Fakulta › Předmět › Kniha).

## Uživatelské toky

### Nákup knihy (kupující)

1. Úvod → vyhledání podle názvu nebo kódu předmětu
2. Katalog → filtry → Detail knihy
3. „Koupit“ → Košík → Pokladna (přihlášení, nebo jen e-mail a telefon bez registrace)
4. Platba → QR kód, do 60 minut
5. Stav objednávky: Můj účet, Nákupy, u nákupu bez registrace odkaz z potvrzovacího e-mailu
6. SMS s kódem z EVROBOXu → vyzvednutí → „Vyzvednuto“ (v účtu nebo přes odkaz v e-mailu)

### Prodej knihy (prodávající)

1. „Prodat knihu“ → formulář Přidat knihu (výběr kvality A až D, nahrání fotek) → kniha v katalogu
2. E-mail a odznak: „Kniha je zaplacená“
3. Můj účet, Prodeje → telefon kupujícího
4. Vložení do EVROBOXu na koleji → „Vloženo“ (výběr koleje)
5. Po vyzvednutí přijde výplata na účet z Nastavení

### Stavy objednávky

![Stavy objednávky: 5 hlavních stavů, 2 výjimky](stavy-objednavky.svg)

Hlavní cesta vede zleva doprava; když prodávající knihu nevloží včas, objednávka se přeřadí jinému, nebo zruší s vrácením peněz.

### Výjimky

- **Nezaplaceno do 60 minut:** chybová stránka „Objednávka vypršela“, kniha se vrátí do katalogu.
- **Prodávající klikne „Nestihnu“ nebo nevloží včas:** objednávka přejde k dalšímu prodávajícímu se stejnou knihou, nebo se zruší a peníze se vrátí.
- **Jediný prodávající:** v sekci Prodeje tlačítko „Prodloužit“ (z 48 až na 72 hodin).
- **Kupující nevyzvedne do 3 dnů:** prodávající dostane e-mail a odznak „Vyzvedni knihu zpět“, po kliknutí „Vyzvednuto zpět“ se kniha vrátí do katalogu. Kupujícímu se vrátí cena minus storno poplatek 20 %, prodávající dostane kompenzaci 75 % z poplatku.
