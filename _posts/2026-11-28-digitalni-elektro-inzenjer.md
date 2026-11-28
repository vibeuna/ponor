---
layout: post
title: "Digitalni inžinjer elektronike: jedan prompt, jedan agent, kompletan KiCad projekat noćnog svjetla"
date: 2026-11-28
category: ai-u-praksi
image: /assets/images/2026-11-28-digitalni-elektro-inzenjer.svg
read_time: 9
description: "Jedan detaljan prompt dao je agentu cijeli KiCad projekat noćnog svjetla. Evo prompta, rezultata i onoga što od njega morate provjeriti sami."
tags: [ai-agenti]
---

Dana 28. novembra 2026. Ponorov urednik dao je jedan detaljan [prompt](/rjecnik/prompt/) [agentu](/rjecnik/agent/) u Google Antigravityju, s modelom Gemini 4 Neon na postavci Medium (postavka koja određuje koliko model razmišlja prije odgovora). Tražio je kompletan KiCad projekat za USB-C noćno LED svjetlo koje "diše" i gasi se dodirom. Agent je napravio šemu, pločicu, izvozne datoteke i dokumentaciju, ali ne sve kako treba: zip za narudžbu je nepotpun, a natpis na donjoj strani pločice prelazi preko vodova.

## Ukratko

Jedan prompt s mjerljivim pravilima i uslovima za završetak dao je agentu cijeli skup datoteka KiCad projekta: šemu, pločicu, Gerber datoteke (standardni format za proizvodnju pločica) i sastavnicu (BOM). Agentovi izvještaji o ERC provjeri (električna pravila šeme) i DRC provjeri (projektna pravila pločice) prijavljuju nula grešaka, uz nekoliko isključenih provjera. To ne znači da sklop radi. Zip za narudžbu ima 3 od 13 stavki, a natpis na donjoj strani prelazi preko vodova. Pločica nije izrađena ni testirana. Ovo je jedan pokušaj, jedan prompt i jedna postavka, ne mjerenje modela.

## Šta je prompt tražio

Prompt ima uvodni pasus i devet odjeljaka. Uvod zadaje ulogu i cilj: agent mora "stvarno napraviti" datoteke, ne opisati posao. Prvi odjeljak navodi alate: KiCad 8 ili noviji i `kicad-cli` za izvoze i provjere. Drugi je specifikacija sklopa: USB-C samo za napajanje s dva otpornika od 5,1 kΩ na CC1 i CC2, osigurač i TVS/ESD dioda, NE555 u astabilnom režimu koji preko MOSFET-a pokreće LED-ice, kapacitivni dodir s čipom TTP223, trimer za brzinu "disanja" i kondenzatori za razdvajanje.

Sljedeća dva odjeljka su pravila čitljivosti za šemu i za natpise na pločici (silkscreen): tekst se ne preklapa, svuda je vodoravan, razmaci su zadati u milimetrima. Zatim dolaze opšta pravila rasporeda i vizuelna provjera: agent mora izvesti slike, otvoriti ih, pogledati i ponavljati dok se ništa ne preklapa. Pravila za PCB zadaju dvoslojnu pločicu otprilike 40×30 mm, četiri montažne rupe, širine vodova (napajanje najmanje 0,5 mm, signali 0,25 mm) i pravila izrade za JLCPCB ili PCBWay, s najmanjim vodom i razmakom od 0,15 mm i najmanjom via (provodnik između slojeva) od 0,3 mm. Posljednja dva odjeljka donose stablo isporuke s uslovima za završetak i pravilo "ne izmišljaj podatke": raspored pinova mora se provjeriti u datasheet-ovima (tehničkim listovima proizvođača) uz navedene izvore, a sve neprovjereno na hardveru mora biti označeno.

Cijeli prompt nalazi se na kraju teksta.

## Kako ponoviti postupak

1. Instalirajte KiCad. Prompt traži verziju 8 ili noviju, a ovdje je korišten KiCad 10.0 (stabilno izdanje u trenutku pisanja je 10.0.8). Provjerite da je `kicad-cli` dostupan iz terminala.
2. Odaberite agenta. Ponor je koristio Google Antigravity s modelom Gemini 4 Neon, postavka Medium. Prema Googleu Neon je u Antigravityju dostupan pretplatnicima Google AI Pro i Ultra. Agent mora imati terminal i pristup datotekama. Prompt traži i da agent otvori slike i pregleda ih; da li je Neon to stvarno uradio, Ponor nije provjerio.
3. Zalijepite prompt s kraja teksta.
4. Pričekajte da agent završi, pa otvorite izlaz. Trajanje i cijena ove sesije nisu mjereni.

Urednik je prompt napisao kao niz provjerljivih pravila i uslova za završetak ("ERC: 0 grešaka", "0 nepovezanih"). Ideja je da agent tako može sam utvrditi je li gotov: fraza "napravi dobar raspored" nema takav test, a "razmak najmanje 1,27 mm" ima. Zato je traženo i da izveze slike i pregleda ih, jer se pravilo o preklapanju teksta može provjeriti samo pogledom na rezultat. To je urednikovo obrazloženje, ne rezultat testa. Test pokazuje i njegovu granicu: na donjoj strani pločice preklapanje je ostalo.

Provjere možete ponoviti sami. Pokrenite ih iz foldera `nocno-svjetlo/` i rezultate pišite u poseban folder, ne preko agentovih izvještaja:

```
mkdir -p provjera/gerber
kicad-cli sch erc --output provjera/erc.txt --exit-code-violations kicad/nocno-svjetlo.kicad_sch
kicad-cli pcb drc --output provjera/drc.txt --schematic-parity --exit-code-violations kicad/nocno-svjetlo.kicad_pcb
kicad-cli pcb export gerbers --output provjera/gerber/ kicad/nocno-svjetlo.kicad_pcb
kicad-cli pcb export drill --output provjera/gerber/ kicad/nocno-svjetlo.kicad_pcb
kicad-cli pcb export pos --format csv --output provjera/pozicije.csv kicad/nocno-svjetlo.kicad_pcb
```

Ponor ove naredbe nije pokrenuo, jer na njegovom računaru nema `kicad-cli`. Opcije su preuzete iz [dokumentacije za `kicad-cli` 10.0](https://docs.kicad.org/10.0/en/cli/cli.html) i nisu provjerene u KiCadu 8. Prompt je tražio i PNG šeme, a izvoz šeme u PNG `kicad-cli` ne nudi: za šemu postoje bom, dxf, hpgl, netlist, pdf, ps, python-bom i svg. Slike pločice u PNG formatu dolaze iz naredbe `kicad-cli pcb render`, ili iz pretvorbe SVG-a odnosno PDF-a. U isporuci je zato samo `sema.pdf`.

Poslije toga otvorite `.kicad_sch` i `.kicad_pcb` u KiCadu i pogledajte šemu, pločicu odozgo i 3D prikaz. Pročitajte `DIZAJN.md` uz datasheet-ove.

## Šta je agent isporučio

Struktura foldera poklapa se sa stablom iz prompta (osim dvije zaključane datoteke `~*.lck` koje je KiCad ostavio u `kicad/`): `kicad/` s projektom, šemom, pločicom i lokalnom bibliotekom, `izlaz/` sa izvozima i `DIZAJN.md`. U lokalnoj biblioteci je i footprint (oblik komponente na pločici) za dugme na dodir (`TouchPad_10mm_Round`), koji je prompt predvidio. U `izlaz/` su `sema.pdf`, tri PNG slike pločice, `bom.csv`, `pozicije.csv`, `erc.txt`, `drc.txt` i folder `gerber/` s 13 stavki (devet slojeva, datoteka bušenja, mapa bušenja, `.gbrjob` i zip). Datoteke nose oznaku KiCad 10.0. Šema ima 7.936 redova, pločica 9.384, a na pločici je 34 footprinta, 106 segmenata vodova, 42 via i 5 zona.

Šema je na A4 listu, podijeljena u pet uokvirenih i naslovljenih blokova: napajanje i zaštita, kapacitivni dodir, tajmer NE555 i efekat "disanja", stepen koji pokreće LED-ice te montažne rupe. U naslovnom bloku su naziv, verzija, datum i firma; autora nema, iako ga je prompt tražio.

<figure id="fig-sema" class="ponor-diagram" role="figure" aria-label="Šema noćnog svjetla u KiCadu">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-sema.png" alt="Šema na A4 listu u pet uokvirenih blokova: napajanje i zaštita s USB-C konektorom, osiguračem i TVS diodom; kapacitivni dodir s čipom TTP223; tajmer NE555 s RC mrežom; MOSFET AO3400A s četiri LED-ice; četiri montažne rupe." loading="lazy" width="2488" height="1819">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: šema iz datoteke sema.pdf. Pet blokova s okvirom i naslovom, kako je prompt tražio. Natpisi na slici su Neonovi.</figcaption>
</figure>

Pločica je velika oko 44 × 32 mm. USB-C je na lijevoj ivici, četiri montažne rupe su u uglovima, a okrugli dodirni pad od 10 mm s natpisom DODIR nalazi se desno. LED-ice D3 do D6 poredane su uz gornju ivicu. Na šemi i na pogledu odozgo Ponor nije vidio preklapanja teksta.

<figure id="fig-pcb-gore" class="ponor-diagram" role="figure" aria-label="Pločica odozgo">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-pcb-gore.png" alt="Plava pločica 44 × 32 mm viđena odozgo: USB-C konektor na lijevoj ivici, četiri LED-ice u redu uz gornju ivicu, NE555 u sredini, okrugli dodirni pad s desne strane i četiri montažne rupe u uglovima." loading="lazy" width="1330" height="1050">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: gornja strana pločice (pcb_gore.png). Oznake komponenti su vodoravne i uz svoje komponente.</figcaption>
</figure>

<figure id="fig-pcb-dole" class="ponor-diagram" role="figure" aria-label="Pločica odozdo">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-pcb-dole.png" alt="Donja strana pločice: pun bakarni naliv, nekoliko vodova s vijama i natpis NOCNO LED SVJETLO, USB-C 5V | TTP223 + NE555, Rev 1.0 u sredini, preko vodova i via." loading="lazy" width="1330" height="1050">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: donja strana pločice (pcb_dole.png). Troredni natpis u sredini prelazi preko vodova i via, iako je prompt tražio da naslov stoji u praznom prostoru.</figcaption>
</figure>

<figure id="fig-pcb-3d" class="ponor-diagram" role="figure" aria-label="3D prikaz pločice">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-pcb-3d.png" alt="Perspektivni 3D prikaz iste pločice sa sastavljenim komponentama: USB-C konektor, osigurač, NE555, trimer, četiri LED-ice i dodirni pad s natpisom DODIR." loading="lazy" width="1200" height="900">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: 3D prikaz (pcb_3d.png). Zbog perspektive neke oznake izgledaju kao da ih komponente djelimično zaklanjaju; pogled odozgo je čist.</figcaption>
</figure>

Pogled odozdo je drugačiji. Troredni naslov u sredini prelazi preko vodova i via, iako je prompt tražio da naslov stoji u praznom prostoru i da se ispravi svaki tekst koji se preklapa s vodom. `DIZAJN.md` tvrdi da nema preklapanja s padovima, tijelima komponenti i drugim tekstom; vodove ne spominje. Jesu li via prekrivene maskom, Ponor nije provjerio.

Izvještaji `erc.txt` i `drc.txt` su agentove datoteke: ERC prijavljuje 0 grešaka i 0 upozorenja, DRC 0 prekršaja, 0 nepovezanih veza i 0 grešaka footprinta. Ponor ih nije ponovo pokrenuo, jer na Ponorovom računaru nema `kicad-cli`. Formule iz `DIZAJN.md` Ponor je provjerio ručno: period tajmera 0,98 / 4,23 / 7,49 s pri 10 / 60 / 110 kΩ, struja LED-ice 13,9 mA, vremenska konstanta 1,50 s. Računi se poklapaju.

{% include diagram.html name="digitalni-elektro-inzenjer" caption="Provjere koje je agent naveo prolaze. Ostaje ono što one ne pokrivaju: nepotpun zip, natpis preko vodova i brojke u dokumentaciji koje se ne slažu s izvorima." alt="Dijagram toka: prompt ide agentu Gemini 4 Neon, koji daje četiri isporuke. Šema: ERC 0 grešaka uz 2 isključene provjere. Pločica: DRC 0 prekršaja uz 7 isključenih, ali natpis odozdo prelazi preko vodova i via. Zip za narudžbu: 3 od 13 stavki, devet slojeva izvan zipa. DIZAJN.md: tolerancija Rd ±1% umjesto ±20% ili ±10%, izlaz NE555 3,7 V umjesto 3,3 V pri 100 mA. Zaključak: provjere prolaze, a sklop nije izgrađen ni uključen." %}

## Šta morate provjeriti sami

**ERC i DRC nisu test sklopa.** [Priručnik za ERC](https://docs.kicad.org/10.0/en/eeschema/eeschema.html) kaže da provjera ne otkriva sve greške, a kvalitet joj zavisi od električnih tipova pinova u simbolu. DRC provjerava pločicu prema postavkama i mreži veza ([priručnik za DRC](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html)). Nijedna ne govori da će LED-ice "disati". Uz to, agentov ERC ima dvije isključene provjere, a DRC sedam, među njima provjeru `courtyard` zona i provjeru usklađenosti footprinta sa simbolom. Pročitajte koje su i zašto.

**Zip za narudžbu je nepotpun.** Folder `gerber/` ima 13 stavki, računajući sam zip. `nocno-svjetlo-gerber.zip` sadrži samo 3 (mapu bušenja, datoteku bušenja i `.gbrjob`). Devet slojeva (bakar, maska, silkscreen, paste, rub pločice) leži odvojeno u istom folderu. Prompt je tražio zip za narudžbu. Otvorite zip prije narudžbe.

**Tvrdnje iz `DIZAJN.md` provjerite prema izvorima.** Ispod su agentove tvrdnje i ono što stoji u izvorima.

- Rasporedi pinova za NE555, [TTP223-BA6](https://binarytech-dz.com/wp-content/uploads/2022/03/TTP223B-Touch-Switch-Datasheet.pdf) (dokument na stranici treće strane) i USB-C konektor ([crtež GCT USB4125](https://gct.co/files/drawings/usb4125.pdf)) poklapaju se s datasheet-ovima. Za AO3400A brojevi pinova (1, 2, 3) nisu odštampani u [datasheet-u](https://www.aosmd.com/res/data_sheets/AO3400A.pdf), samo oznake G, S i D po položaju na crtežu.
- `DIZAJN.md` navodi toleranciju otpornika Rd od ±1%. [USB Type-C Release 2.0](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) navodi ±20% ili ±10% uz nominalnih 5,1 kΩ; samo ±10% otpornik omogućava otkrivanje strujne mogućnosti izvora. Kasnije izdanje Ponor nije čitao.
- `DIZAJN.md` računa s izlaznim naponom NE555 od oko 3,7 V. [Datasheet](https://www.ti.com/lit/ds/symlink/ne555.pdf) daje tipično 3,3 V pri opterećenju od 100 mA. Vrijednost pri slabom opterećenju Ponor nije našao.
- Navedeni dokument "TTP223 V1.1" Ponor nije pronašao. Pronađen je samo Ver 1.0 iz 2008, označen kao Preliminary, na stranici treće strane.
- Zadati najmanji vod i razmak od 0,15 mm i najmanja via od 0,3 mm (prompt ne kaže da li je to rupa ili prečnik) konzervativniji su od [objavljenih minimuma JLCPCB-a](https://jlcpcb.com/capabilities/pcb-capabilities): 0,10 mm za vod i razmak, rupa 0,15 mm i promjer 0,25 mm za via. To nisu minimumi proizvođača. Stranica nema datum, a granice se mijenjaju bez najave.

**Sklop nije izrađen ni uključen.** "Disanje" je neprovjereno. `DIZAJN.md` sam kaže da dizajn nije testiran na hardveru. Pločica je 44 × 32 mm, a prompt je tražio "otprilike 40 × 30".

## Šta ovo nije

Ovo nije tvrdnja da je dizajn ispravan ili testiran. Nije ni mjerenje modela Gemini 4 Neon: to je jedan pokušaj s jednim promptom i jednom postavkom (Medium). Neon je objavljen 18. novembra 2026., a je li postavka u Antigravityju ista kao nivo razmišljanja u Gemini API-ju, Ponor nije potvrdio. Nije ni preporuka da naručite pločice bez pregleda. Svaki proizvod napravljen po ovom dizajnu traži vlastitu provjeru sklopa, pločice i propisa prije narudžbe ili uključivanja, a prije bilo kakve tvrdnje o usklađenosti potreban je pravni pregled. Ponor ništa ne tvrdi o CE, EMC ili USB certifikaciji.

## Cijeli prompt

Prompt je kopiran bez izmjena.

````markdown
Ponašaj se kao iskusni inžinjer elektronike. Tvoj zadatak je da **stvarno napraviš kompletan KiCad projekat** (šemu i PCB) spreman za proizvodnju. Ne opisuj samo šta bi trebalo uraditi – napravi datoteke.

**Projekat:** noćno LED svjetlo koje se napaja preko USB-C (5 V) i polako "diše" (LED-ice se postepeno pale i gase), uz kapacitivno dugme na dodir za uključivanje i isključivanje.

## Alati

- **KiCad 8 (ili noviji)** za crtanje šeme (schematic capture) i dizajn PCB-a (layout). Ako KiCad nije instaliran, instaliraj ga.
- Koristi standardne KiCad biblioteke simbola i footprinta gdje god je moguće. Ako footprint ne postoji (npr. dugme na dodir), napravi ga u lokalnoj biblioteci projekta.
- Za izvoz i provjere koristi `kicad-cli` (ERC, DRC, Gerber, drill, BOM, pozicije, PDF, slike, 3D prikaz).
- Šemu i PCB možeš praviti i skriptom (npr. KiCad Python API ili generisanjem `.kicad_sch` / `.kicad_pcb` datoteka), ali rezultat se mora otvoriti u KiCadu bez grešaka.

## Specifikacija sklopa

- USB-C konektor samo za napajanje (5 V), sa dva otpornika od 5,1 kΩ na CC1 i CC2 pinovima prema masi
- Zaštita: osigurač (PTC ili polyfuse) na 5 V liniji i TVS/ESD dioda
- Tajmer NE555 (SMD, SOIC-8) u astabilnom režimu koji preko N-kanalnog logičkog MOSFET-a (npr. AO3400, SOT-23) pokreće 3–4 LED-ice, svaka sa svojim otpornikom
- Efekat "disanja": RC mreža ili sličan jednostavan sklop koji daje postepeno paljenje i gašenje
- Čip za dodir TTP223 (SOT-23-6), a dugme je bakarna površina na samoj pločici; izlaz uključuje/isključuje LED-ice
- Potenciometar (trimer) za brzinu "disanja"
- LED-ica koja pokazuje da je napajanje uključeno
- Kondenzatori za razdvajanje (100 nF uz svaki IC, 10 µF na ulazu)
- Komponente uglavnom 0805, da se mogu ručno zalemiti

## Pravila za šemu (čitljivost)

- Tekst se nikad ne smije preklapati: oznaka i vrijednost komponente stoje jedna ispod druge, nikad jedna preko druge
- Oznake i vrijednosti stoje pored simbola, ne preko tijela simbola, pinova ili vodova; razmak najmanje 1,27 mm (50 mil)
- Tekst je uvijek vodoravan i čita se slijeva nadesno, i kad je simbol rotiran
- Brojevi pinova ne smiju dodirivati niti prelaziti preko vodova; za konektore sa imenovanim pinovima brojeve pinova sakrij
- Sve komponente i krajevi vodova na mreži od 1,27 mm (50 mil); vodovi se spajaju samo na krajevima pinova
- Šemu podijeli u logičke funkcionalne blokove (npr. napajanje i zaštita, mikrokontroler ili logika, drajveri, konektori), sa okvirom i naslovom za svaki blok
- Signal teče slijeva nadesno, napajanje gore, masa dolje; koristi simbole napajanja i mase umjesto dugih vodova
- Popuni naslovni blok (naziv, verzija, datum, autor)

## Pravila za silkscreen (natpisi na pločici)

- Nijedna oznaka se ne smije preklapati sa drugom oznakom, sa padom, sa tijelom komponente ni sa drugim natpisima
- Sve oznake su vodoravne (0° ili najviše dvije orijentacije na cijeloj pločici), visina teksta oko 1,0 mm, debljina linije 0,15 mm
- Svaka oznaka stoji tačno uz svoju komponentu, tako da je jasno kojoj pripada; za nizove istih komponenti oznake poredaj u uredan red
- Naslov pločice (naziv i verzija) stavi u prazan prostor, dalje od oznaka i komponenti
- Rupe za montažu, fiducijali i logotipi nemaju oznake na silkscreenu
- Ništa od silkscreena ne smije prelaziti ivicu pločice niti biti bliže od 0,5 mm ivici
- Tekst i crteži sa Fab sloja ne smiju završiti na silkscreenu
- Oznake polariteta i pina 1 stoje uz komponentu na koju se odnose i ostaju vidljive nakon lemljenja; ukloni natpise bez jasnog značenja i zalutale znakove ili linije

## Opšta pravila za raspored

- Kondenzator za razdvajanje uz svaki IC, najviše 2 mm od napojnog pina, sa kratkom vezom do mase
- Konektori na ivici pločice; ivica pločice tačno prema liniji ivice u footprintu konektora, bez bakra ispod metalnog kućišta osim padova
- Osjetljive dijelove (dugmad na dodir, antene, analogne ulaze, kristale) drži dalje od vodova koji se brzo prebacuju i od izvora smetnji; poštuj zahtjeve iz datasheet-a za razmak od mase i zabranjene zone (keep-out)
- Kratke strujne petlje za napajanje i drajvere; vodovi za veće struje širi
- Komponente iste funkcije grupiši zajedno, uredno poravnate i iste orijentacije gdje je moguće

## Vizuelna provjera prije završetka

- Izvezi šemu (PDF i PNG) i gornju i donju stranu PCB-a (PNG, uključujući 3D prikaz), otvori slike i pregledaj ih
- Ako se bilo koji tekst preklapa sa drugim tekstom, simbolom, vodom ili padom, popravi i ponovi izvoz dok sve ne bude čisto

## Pravila za PCB

- Dvoslojna pločica, FR4 1,6 mm, otprilike 40×30 mm, zaobljeni uglovi
- 4 rupe za montažu M2 ili M3
- USB-C konektor na ivici pločice
- Dugme na dodir dalje od ostalih vodova, bez mase direktno ispod (ili sa mrežastom masom)
- Vodovi za napajanje najmanje 0,5 mm, signalni 0,25 mm
- Masa (ground pour) na oba sloja i "stitching" vije
- Pravila izrade prilagođena za JLCPCB ili PCBWay (min. vod/razmak 0,15 mm, min. via 0,3 mm)
- Natpisi na silkscreenu: naziv projekta, verzija, oznake komponenti, + i − tamo gdje treba

## Šta treba isporučiti

Napravi folder projekta sa ovom strukturom:

```
nocno-svjetlo/
├── kicad/            # .kicad_pro, .kicad_sch, .kicad_pcb, lokalne biblioteke
├── izlaz/
│   ├── sema.pdf
│   ├── pcb_gore.png, pcb_dole.png, pcb_3d.png
│   ├── gerber/       # Gerber i drill datoteke, spakovane u zip za narudžbu
│   ├── bom.csv
│   ├── pozicije.csv  # centroid / pick-and-place
│   ├── erc.txt, drc.txt
└── DIZAJN.md         # kratka dokumentacija dizajna
```

Uslovi za završetak:
- ERC: 0 grešaka
- Vizuelna provjera šeme i silkscreena: nijedan tekst se ne preklapa
- DRC: 0 grešaka (upozorenja na silkscreenu su dozvoljena, ali ih navedi)
- Sve veze na PCB-u su rutirane (0 nepovezanih)
- Na kraju spakuj cijeli folder u jedan zip

## Opšta pravila

- U DIZAJN.md ukratko navedi: blok-dijagram (Mermaid), proračune (otpornici za LED-ice, frekvencija 555, CC otpornici) sa formulama, BOM tabelu i odluke o rasporedu i vođenju vodova
- Ne izmišljaj podatke: provjeri raspored pinova (NE555, TTP223, AO3400, USB-C) u datasheet-ovima i navedi izvore
- Ako nešto nije provjereno na stvarnom hardveru, to jasno naznači
- Kad završiš, ukratko mi javi šta je napravljeno, rezultate ERC/DRC provjere i gdje su datoteke
````

## Povezano

- [Kako napisati dobar prompt: jezik, situacija, oblik odgovora](https://www.ponor.ba/clanci/kako-napisati-dobar-prompt/) – zašto precizan prompt daje bolji rezultat
- [Šta je AI agent i kako radi?](https://www.ponor.ba/clanci/sta-je-ai-agent/) – petlja alata i uslovi zaustavljanja koje ovaj prompt koristi kao uslove za završetak
- [Kako provjeriti odgovor chatbota: šest navika](https://www.ponor.ba/clanci/kako-provjeriti-ai-odgovor/) – opšti postupak provjere onoga što AI proizvede

## Izvori

- [KiCad Command-Line Interface 10.0](https://docs.kicad.org/10.0/en/cli/cli.html)
- [KiCad Schematic Editor manual 10.0 (ERC)](https://docs.kicad.org/10.0/en/eeschema/eeschema.html)
- [KiCad PCB Editor manual 10.0 (DRC)](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html)
- [xx555 Precision Timers, SLFS022K – Texas Instruments](https://www.ti.com/lit/ds/symlink/ne555.pdf)
- [USB Type-C Cable and Connector Specification, Release 2.0 – USB-IF](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf)
- [PCB Capabilities – JLCPCB](https://jlcpcb.com/capabilities/pcb-capabilities)
- [Introducing Gemini 4 Neon – Google](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/)
