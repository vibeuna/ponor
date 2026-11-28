---
layout: post
title: "Može li AI izraditi elektronsku šemu i ploču bez greške?"
date: 2026-11-29
category: ai-u-praksi
image: /assets/images/2026-11-28-digitalni-elektro-inzenjer.svg
read_time: 8
description: "Jedan prompt, jedan agent, i kompletan elektroniski projekat za noćno svjetlo."
tags: [ai-agenti]
---

Ponorov urednik dao je [agentu](/rjecnik/agent/) u Google Antigravityju jedan detaljan [prompt](/rjecnik/prompt/) u kojem traži kompletan KiCad projekat za USB-C noćno svjetlo koje „diše“ i gasi se dodirom. Agent je napravio šemu, ploču i dokumentaciju, ali s malim greškama: zip za narudžbu je nepotpun, a natpis na donjoj strani ploče prelazi preko vodova.

## Ukratko

Agent je na osnovu jednog prompta s jasnim pravilima i uslovima za završetak napravio cijeli KiCad projekat: šemu, ploču, Gerber datoteke (standardni format za proizvodnju ploča) i sastavnicu (BOM). Prema agentovim izvještajima, ERC provjera šeme i DRC provjera ploče nisu našle nijednu grešku, ali je nekoliko provjera bilo isključeno. To ne znači da sklop radi, jer ploča nije ni izrađena niti testirana.

## Šta je prompt tražio

Ovo je originalni prompt. Morate ga *copy i paste* u Agenta koji može da poziva alate.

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
- Čip za dodir TTP223 (SOT-23-6), a dugme je bakarna površina na samoj ploči; izlaz uključuje/isključuje LED-ice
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

## Pravila za silkscreen (natpisi na ploči)

- Nijedna oznaka se ne smije preklapati sa drugom oznakom, sa padom, sa tijelom komponente ni sa drugim natpisima
- Sve oznake su vodoravne (0° ili najviše dvije orijentacije na cijeloj ploči), visina teksta oko 1,0 mm, debljina linije 0,15 mm
- Svaka oznaka stoji tačno uz svoju komponentu, tako da je jasno kojoj pripada; za nizove istih komponenti oznake poredaj u uredan red
- Naslov ploče (naziv i verzija) stavi u prazan prostor, dalje od oznaka i komponenti
- Rupe za montažu, fiducijali i logotipi nemaju oznake na silkscreenu
- Ništa od silkscreena ne smije prelaziti ivicu ploče niti biti bliže od 0,5 mm ivici
- Tekst i crteži sa Fab sloja ne smiju završiti na silkscreenu
- Oznake polariteta i pina 1 stoje uz komponentu na koju se odnose i ostaju vidljive nakon lemljenja; ukloni natpise bez jasnog značenja i zalutale znakove ili linije

## Opšta pravila za raspored

- Kondenzator za razdvajanje uz svaki IC, najviše 2 mm od napojnog pina, sa kratkom vezom do mase
- Konektori na ivici ploče; ivica ploče tačno prema liniji ivice u footprintu konektora, bez bakra ispod metalnog kućišta osim padova
- Osjetljive dijelove (dugmad na dodir, antene, analogne ulaze, kristale) drži dalje od vodova koji se brzo prebacuju i od izvora smetnji; poštuj zahtjeve iz datasheet-a za razmak od mase i zabranjene zone (keep-out)
- Kratke strujne petlje za napajanje i drajvere; vodovi za veće struje širi
- Komponente iste funkcije grupiši zajedno, uredno poravnate i iste orijentacije gdje je moguće

## Vizuelna provjera prije završetka

- Izvezi šemu (PDF i PNG) i gornju i donju stranu PCB-a (PNG, uključujući 3D prikaz), otvori slike i pregledaj ih
- Ako se bilo koji tekst preklapa sa drugim tekstom, simbolom, vodom ili padom, popravi i ponovi izvoz dok sve ne bude čisto

## Pravila za PCB

- Dvoslojna ploča, FR4 1,6 mm, otprilike 40×30 mm, zaobljeni uglovi
- 4 rupe za montažu M2 ili M3
- USB-C konektor na ivici ploče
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

## Šta je agent isporučio

Struktura foldera poklapa se sa stablom iz prompta: `kicad/` s projektom, šemom, pločom i lokalnom bibliotekom, `izlaz/` sa izvozima i `DIZAJN.md`.
U lokalnoj biblioteci je i footprint za dugme na dodir (`TouchPad_10mm_Round`), koji je prompt predvidio. U `izlaz/` su `sema.pdf`, tri PNG slike ploče, `bom.csv`, `pozicije.csv`, `erc.txt`, `drc.txt` i folder `gerber/` s 13 stavki (devet slojeva, datoteka bušenja, mapa bušenja, `.gbrjob` i zip). Datoteke nose oznaku KiCad 10.0.

Šema je na A4 listu, podijeljena u pet uokvirenih i naslovljenih blokova: napajanje i zaštita, kapacitivni dodir, tajmer NE555 i efekat "disanja", stepen koji pokreće LED-ice te montažne rupe. U naslovnom bloku su naziv, verzija, datum i firma; autora nema, iako ga je prompt tražio.

<figure id="fig-sema" class="ponor-diagram" role="figure" aria-label="Šema noćnog svjetla u KiCadu">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-sema.png" alt="Šema na A4 listu u pet uokvirenih blokova: napajanje i zaštita s USB-C konektorom, osiguračem i TVS diodom; kapacitivni dodir s čipom TTP223; tajmer NE555 s RC mrežom; MOSFET AO3400A s četiri LED-ice; četiri montažne rupe." loading="lazy" width="2488" height="1819">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: šema iz datoteke sema.pdf.</figcaption>
</figure>

Pločica je velika oko 44 × 32 mm. USB-C je na lijevoj ivici, četiri montažne rupe su u uglovima, a okrugli dodirni pad od 10 mm s natpisom DODIR nalazi se desno. LED-ice D3 do D6 poredane su uz gornju ivicu. Na šemi i na pogledu odozgo Ponor nije vidio preklapanja teksta.

<figure id="fig-pcb-gore" class="ponor-diagram" role="figure" aria-label="Ploča odozgo">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-pcb-gore.png" alt="Plava ploča 44 × 32 mm viđena odozgo: USB-C konektor na lijevoj ivici, četiri LED-ice u redu uz gornju ivicu, NE555 u sredini, okrugli dodirni pad s desne strane i četiri montažne rupe u uglovima." loading="lazy" width="1330" height="1050">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: gornja strana ploče (pcb_gore.png).</figcaption>
</figure>

<figure id="fig-pcb-dole" class="ponor-diagram" role="figure" aria-label="Ploča odozdo">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-pcb-dole.png" alt="Donja strana ploče: pun bakarni naliv, nekoliko vodova s vijama i natpis NOCNO LED SVJETLO, USB-C 5V | TTP223 + NE555, Rev 1.0 u sredini, preko vodova i via." loading="lazy" width="1330" height="1050">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: donja strana ploče (pcb_dole.png).</figcaption>
</figure>

<figure id="fig-pcb-3d" class="ponor-diagram" role="figure" aria-label="3D prikaz ploče">
  <img src="/assets/images/2026-11-28-digitalni-elektro-inzenjer-pcb-3d.png" alt="Perspektivni 3D prikaz iste ploče sa sastavljenim komponentama: USB-C konektor, osigurač, NE555, trimer, četiri LED-ice i dodirni pad s natpisom DODIR." loading="lazy" width="1200" height="900">
  <figcaption class="ponor-diagram-caption">Izlaz modela Gemini 4 Neon: 3D prikaz (pcb_3d.png).</figcaption>
</figure>

Pogled odozdo je drugačiji. Troredni naslov u sredini prelazi preko vodova i via, iako je prompt tražio da naslov stoji u praznom prostoru i da se ispravi svaki tekst koji se preklapa s vodom. `DIZAJN.md` tvrdi da nema preklapanja s padovima, tijelima komponenti i drugim tekstom; vodove ne spominje. Jesu li via prekrivene maskom, Ponor nije provjerio.

Izvještaji `erc.txt` i `drc.txt` su agentove datoteke: ERC prijavljuje 0 grešaka i 0 upozorenja, DRC 0 prekršaja, 0 nepovezanih veza i 0 grešaka footprinta. Ponor ih nije ponovo pokrenuo, jer na Ponorovom računaru nema `kicad-cli`. Formule iz `DIZAJN.md` Ponor je provjerio ručno: period tajmera 0,98 / 4,23 / 7,49 s pri 10 / 60 / 110 kΩ, struja LED-ice 13,9 mA, vremenska konstanta 1,50 s. Računi se poklapaju.

{% include diagram.html name="digitalni-elektro-inzenjer" caption="Provjere koje je agent naveo prolaze. Ostaje ono što one ne pokrivaju: nepotpun zip, natpis preko vodova i brojke u dokumentaciji koje se ne slažu s izvorima." alt="Dijagram toka: prompt ide agentu Gemini 4 Neon, koji daje četiri isporuke. Šema: ERC 0 grešaka uz 2 isključene provjere. Ploča: DRC 0 prekršaja uz 7 isključenih, ali natpis odozdo prelazi preko vodova i via. Zip za narudžbu: 3 od 13 stavki, devet slojeva izvan zipa. DIZAJN.md: tolerancija Rd ±1% umjesto ±20% ili ±10%, izlaz NE555 3,7 V umjesto 3,3 V pri 100 mA. Zaključak: provjere prolaze, a sklop nije izgrađen ni uključen." %}

## Šta morate provjeriti sami

**ERC i DRC nisu test sklopa.** [Priručnik za ERC](https://docs.kicad.org/10.0/en/eeschema/eeschema.html) kaže da provjera ne otkriva sve greške, a kvalitet joj zavisi od električnih tipova pinova u simbolu. DRC provjerava ploču prema postavkama i mreži veza ([priručnik za DRC](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html)). Nijedna ne govori da će LED-ice "disati". Uz to, agentov ERC ima dvije isključene provjere, a DRC sedam, među njima provjeru `courtyard` zona i provjeru usklađenosti footprinta sa simbolom. Pročitajte koje su i zašto.

**Zip za narudžbu je nepotpun.** Folder `gerber/` ima 13 stavki, računajući sam zip. `nocno-svjetlo-gerber.zip` sadrži samo 3 (mapu bušenja, datoteku bušenja i `.gbrjob`). Devet slojeva (bakar, maska, silkscreen, paste, rub ploče) leži odvojeno u istom folderu. Prompt je tražio zip za narudžbu. Otvorite zip prije narudžbe.

**Tvrdnje iz `DIZAJN.md` provjerite prema izvorima.** Ispod su agentove tvrdnje i ono što stoji u izvorima.

- Rasporedi pinova za NE555, [TTP223-BA6](https://binarytech-dz.com/wp-content/uploads/2022/03/TTP223B-Touch-Switch-Datasheet.pdf) (dokument na stranici treće strane) i USB-C konektor ([crtež GCT USB4125](https://gct.co/files/drawings/usb4125.pdf)) poklapaju se s datasheet-ovima. Za AO3400A brojevi pinova (1, 2, 3) nisu odštampani u [datasheet-u](https://www.aosmd.com/res/data_sheets/AO3400A.pdf), samo oznake G, S i D po položaju na crtežu.
- `DIZAJN.md` navodi toleranciju otpornika Rd od ±1%. [USB Type-C Release 2.0](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) navodi ±20% ili ±10% uz nominalnih 5,1 kΩ; samo ±10% otpornik omogućava otkrivanje strujne mogućnosti izvora. Kasnije izdanje Ponor nije čitao.
- `DIZAJN.md` računa s izlaznim naponom NE555 od oko 3,7 V. [Datasheet](https://www.ti.com/lit/ds/symlink/ne555.pdf) daje tipično 3,3 V pri opterećenju od 100 mA. Vrijednost pri slabom opterećenju Ponor nije našao.
- Navedeni dokument "TTP223 V1.1" Ponor nije pronašao. Pronađen je samo Ver 1.0 iz 2008, označen kao Preliminary, na stranici treće strane.
- Zadati najmanji vod i razmak od 0,15 mm i najmanja via od 0,3 mm (prompt ne kaže da li je to rupa ili prečnik) konzervativniji su od [objavljenih minimuma JLCPCB-a](https://jlcpcb.com/capabilities/pcb-capabilities): 0,10 mm za vod i razmak, rupa 0,15 mm i promjer 0,25 mm za via. To nisu minimumi proizvođača. Stranica nema datum, a granice se mijenjaju bez najave.

**Sklop nije izrađen ni uključen.** "Disanje" je neprovjereno. `DIZAJN.md` sam kaže da dizajn nije testiran na hardveru. Ploča je 44 × 32 mm, a prompt je tražio "otprilike 40 × 30".

## Šta ovo nije

Ovo nije tvrdnja da je dizajn ispravan ili testiran. Nije ni mjerenje modela Gemini 4 Neon: to je jedan pokušaj s jednim promptom i jednom postavkom (Medium). Neon je objavljen 18. novembra 2026., a je li postavka u Antigravityju ista kao nivo razmišljanja u Gemini API-ju, Ponor nije potvrdio. Nije ni preporuka da naručite ploče bez pregleda. Svaki proizvod napravljen po ovom dizajnu traži vlastitu provjeru sklopa, ploče i propisa prije narudžbe ili uključivanja, a prije bilo kakve tvrdnje o usklađenosti potreban je pravni pregled. Ponor ništa ne tvrdi o CE, EMC ili USB certifikaciji.

**Gotov KiCad projekat možete preuzeti s GitHuba: [vibeuna/nocno-svjetlo](https://github.com/vibeuna/nocno-svjetlo).**

## Povezano

- [Kako napisati dobar prompt: jezik, situacija, oblik odgovora](https://www.ponor.ba/clanci/kako-napisati-dobar-prompt/) – zašto precizan prompt daje bolji rezultat
- [Šta je AI agent i kako radi?](https://www.ponor.ba/clanci/sta-je-ai-agent/) – petlja alata i uslovi zaustavljanja koje ovaj prompt koristi
- [Kako provjeriti odgovor chatbota: šest navika](https://www.ponor.ba/clanci/kako-provjeriti-ai-odgovor/) – opšti postupak provjere onoga što AI proizvede

## Izvori

- [KiCad Command-Line Interface 10.0](https://docs.kicad.org/10.0/en/cli/cli.html)
- [KiCad Schematic Editor manual 10.0 (ERC)](https://docs.kicad.org/10.0/en/eeschema/eeschema.html)
- [KiCad PCB Editor manual 10.0 (DRC)](https://docs.kicad.org/10.0/en/pcbnew/pcbnew.html)
- [xx555 Precision Timers, SLFS022K – Texas Instruments](https://www.ti.com/lit/ds/symlink/ne555.pdf)
- [USB Type-C Cable and Connector Specification, Release 2.0 – USB-IF](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf)
- [PCB Capabilities – JLCPCB](https://jlcpcb.com/capabilities/pcb-capabilities)
- [Introducing Gemini 4 Neon – Google](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/)
