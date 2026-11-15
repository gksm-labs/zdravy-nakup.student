// Zdravý nákup — prehľad predmetov
// Hra k projektu Cholesterol pod kontrolou
// Kanonická tabuľka bodov — rovnaká ako v hre.

#set page(
  paper: "a4",
  margin: (x: 1.8cm, y: 1.6cm),
  footer: context [
    #set text(size: 7.5pt, fill: rgb("#888888"))
    Hra k projektu Cholesterol pod kontrolou · Jakub Majda a Jozef Steinhübl · Gymnázium Karola Štúra, Modra
    #h(1fr) #counter(page).display()
  ],
)
#set text(font: "DejaVu Sans", size: 9pt, lang: "sk")
#set par(justify: false)
#set block(spacing: 0pt)
#set heading(numbering: none)

#let green = rgb("#2e7d32")
#let red = rgb("#c62828")
#let grey = rgb("#666666")
#let cream = rgb("#fdf6ec")
#let lightgreen = rgb("#e8f5e9")

#let impact(p) = {
  if p > 0 { text(green, "↓ znižuje") }
  else if p < 0 { text(red, "↑ zvyšuje") }
  else { text(grey, "→ neutrálne") }
}

#let points(p) = {
  let s = if p > 0 { "+" + str(p) } else { str(p) }
  let c = if p > 0 { green } else if p < 0 { red } else { grey }
  text(c, weight: "bold", s)
}

#let item-table(items) = {
  table(
    columns: (1fr, auto, auto, auto, 2.1fr),
    stroke: (x, y) => if y == 0 { (bottom: 1pt + black) } else { (bottom: 0.4pt + rgb("#dddddd")) },
    inset: (x: 6pt, y: 3pt),
    table.header([*Predmet*], [*Cena*], [*Body*], [*Vplyv*], [*Prečo*]),
    ..items.map(it => (it.at(0), it.at(1), points(it.at(2)), impact(it.at(2)), it.at(3))).flatten(),
  )
}

#align(center)[
  #text(size: 22pt, weight: "bold", fill: green)[Zdravý nákup]
  #v(2pt)
  #text(size: 12pt)[Prehľad predmetov a ich vplyvu na cholesterol]
  #v(2pt)
  #text(size: 9pt, fill: grey)[Hra k projektu Cholesterol pod kontrolou · Jakub Majda a Jozef Steinhübl · Gymnázium Karola Štúra, Modra]
]
#v(10pt)

#block(fill: cream, stroke: 0.5pt + rgb("#e0d5bd"), radius: 6pt, inset: 10pt)[
  *Ako sa počíta skóre* \
  Tím nakúpi *8 predmetov*. Každý predmet má skryté body od −10 do +10 podľa toho, ako vplýva na cholesterol v krvi. Súčet bodov je v rozsahu −80…+80 a prepočítava sa na skóre zo 100: *skóre = 50 + súčet × 0,625* (zaokrúhlené). Čím vyššie skóre, tým zdravší nákup. Tiers: Košík z fritézy · Polotovarový nákup · Zdravý košík · Majster zdravého nákupu.
]
#v(10pt)

== Najlepšia kombinácia

Najvyššie možné skóre dá týchto 8 predmetov — súčet bodov +70, teda skóre *94/100* (nie 100, lebo len losos má +10). Ktorékoľvek tri predmety s +8 bodmi sa dajú vymeniť za iné s +8 bez straty bodov.

#table(
  columns: (1fr, auto, auto),
  stroke: (x, y) => if y == 0 { (bottom: 1pt + black) } else { (bottom: 0.4pt + rgb("#dddddd")) },
  inset: (x: 6pt, y: 4pt),
  table.header([*Predmet*], [*Cena*], [*Body*]),
  [Losos], [6 €], points(10),
  [Olivový olej], [5 €], points(9),
  [Sardinky], [2,50 €], points(9),
  [Bicykel], [15 €], points(9),
  [Permanentka do fitka], [10 €], points(9),
  [Vlašské orechy], [4 €], points(8),
  [Ovsené vločky], [2 €], points(8),
  [Šalát s olivovým olejom], [4 €], points(8),
  [*Spolu*], [*48,50 €*], [*+70 → 94/100*],
)
#v(4pt)
Prečo práve tieto: tučné ryby a olivový olej pre omega-3 a mononenasýtené tuky, orechy a vločky pre vlákninu a ALA, šalát pre vlákninu bez tuku — a pohyb (bicykel, fitko) ako jediná položka, ktorá cholesterol zlepšuje bez jedla.

== Príručka pre učiteľa

Hra „Zdravý nákup" je aktivizačná úloha k projektu Cholesterol pod kontrolou. Tímy majú jedinú úlohu: nakúpiť 8 predmetov tak, aby čo najviac pomohli cholesterolu v krvi — a potom svoj nákup obhájiť pred „výživovým súdom". Body jednotlivých predmetov sú skryté a odhalia sa až pri pokladni, takže tímy musia rozmýšľať, nie hádať.

=== Ako hra prebieha

1. Tímy si prezrú obchod (98 predmetov v štyroch kategóriách: Potraviny, Nápoje, Životný štýl, Tatratea) a vyberú 8 predmetov.
2. Pri pokladni sa ukáže bodové hodnotenie každého predmetu s jednovetovým vysvetlením a celkové skóre zo 100.
3. Tím napíše obhajobu (2–5 viet) a obháji nákup pred triedou. AI prehľad je len bonus — hra funguje aj bez neho.

=== Podľa čoho majú tímy nakupovať

Dobrá stratégia nie je „kúpiť to, čo znie zdravo", ale rozmýšľať o tom, čo predmet robí s cholesterolom:

- *Nenasýtené tuky namiesto nasýtených.* Olivový olej má len 14 % nasýtených tukov, maslo 63 %. Každá výmena masla za olej je výhra.
- *Omega-3 mastné kyseliny.* Tučné ryby (losos, sardinky, tuniak) dodávajú EPA a DHA, ktoré znižujú triglyceridy. Orechy a semienka dodávajú ALA.
- *Vláknina.* Ovsené vločky (beta-glukán), strukoviny, zelenina a celozrnné výrobky viažu cholesterol v čreve a znižujú LDL.
- *Rastlinné steroly.* Margarín so sterolmi blokuje vstrebávanie cholesterolu — 2 g denne znížia LDL o 8–15 %.
- *Pohyb a nefajčenie.* Bicykel a fitko zdvíhajú HDL a znižujú LDL. Cigarety a vape robia presný opak.
- *Pozor na cukor a alkohol.* Sladené nápoje a alkohol zdvíhajú triglyceridy — a pri alkohole rozhodujú percentá: Tatratea 22 % je iná liga než 72 % Zbojnícky.
- *Príprava rozhoduje.* Tie isté pukance bez masla sú +3, s maslom −4. Tuniak je +8, tuniakový šalát s majonézou −4. Ryba je skvelá, fish & chips už nie.

=== Pasce, na ktoré si dať pozor

Hra je plná predmetov, ktoré vyzerajú inak, než aké sú:

- *Vajíčka (+1) a krevety (+2).* Majú veľa cholesterolu v strave, ale takmer žiadny nasýtený tuk — LDL takmer nezdvihnú. Cholesterol v jedle nie je to isté ako cholesterol v krvi.
- *Kokosový olej (−7).* Až 82 % nasýtených tukov — superpotravina to nie je, aj keď sa tak tvári.
- *Horká čokoláda (+4) vs. mliečna (−7).* Tretina tuku v horkej je kyselina stearová, ktorá LDL nezdvíha. Mliečna má 62 % nasýtených tukov a 52 g cukru na 100 g.
- *100% džús (−2).* Vitamíny áno, ale cukor bez vlákniny — horší než celé ovocie.
- *Nikotínové vrecúška (−5).* Bez dymu, ale nikotín stále kazí metabolizmus tukov.
- *Turecká káva (−2).* Nefiltrovaná káva obsahuje kafestol, ktorý zdvíha LDL; filtrovaná ho nemá.
- *Tlakomer a domáci test (+4).* Meranie samo o sebe cholesterol nezníži — body majú za to, že kto pozná svoje čísla, skôr niečo zmení.

=== Ako hodnotiť obhajobu

Dobrá obhajoba nespomína len „zdravé" a „nezdravé", ale vie povedať *prečo*: ktorý tuk, ktorý mechanizmus, čo to spraví s LDL, HDL a triglyceridmi. Oceňte, keď tím prizná aj slabé miesto svojho nákupu („zobrali sme aj pizzu, lebo...") a vie vysvetliť kompromis. Naopak, obhajoba typu „vybrali sme zdravé veci, lebo sú zdravé" je presne to, čo má súd rozobrať.

=== Otázky na diskusiu po hre

- Prečo má losos +10 a slanina −9, keď obe sú živočíšne?
- Prečo je 72 % Tatratea horšia než pivo, hoci je v nej čaj?
- Ktorý predmet vás pri pokladni najviac prekvapil — a prečo?
- Čo by ste vo svojom nákupe zmenili, keby ste mohli nakúpiť znova?

== Potraviny (61)

#let potraviny = (
  ("Losos", "6 €", 10, "EPA a DHA: znižujú triglyceridy, najlepší zdroj omega-3."),
  ("Olivový olej", "5 €", 9, "Mononenasýtené tuky: len 14 % nasýtených, znižuje LDL."),
  ("Sardinky", "2,50 €", 9, "Tučná ryba ako losos: EPA a DHA znižujú triglyceridy."),
  ("Vlašské orechy", "4 €", 8, "ALA omega-3 a vláknina, len 9 % nasýtených."),
  ("Avokádo", "2 €", 8, "Mononenasýtené tuky a vláknina."),
  ("Ovsené vločky", "2 €", 8, "Beta-glukán: rozpustná vláknina viaže cholesterol, 3 g denne znížia LDL."),
  ("Ľanové semienka", "3 €", 8, "ALA omega-3 a vláknina."),
  ("Tuniak", "3 €", 8, "EPA a DHA, menej než losos, ale stále tučná ryba."),
  ("Chia semienka", "3,50 €", 8, "Omega-3 ALA a rozpustná vláknina."),
  ("Margarín s rastlinnými sterolmi", "3,50 €", 8, "Steroly blokujú vstrebávanie cholesterolu v čreve, 2 g denne znížia LDL o 8–15 %."),
  ("Repkový olej", "3 €", 8, "Mononenasýtené tuky a ALA, vhodná náhrada masla."),
  ("Šalát s olivovým olejom", "4 €", 8, "Zelenina, vláknina a mononenasýtené tuky v jednom."),
  ("Brokolica", "2 €", 7, "Vláknina a takmer žiadny tuk."),
  ("Šošovica", "2 €", 7, "Strukoviny: rozpustná vláknina a rastlinná bielkovina."),
  ("Mandle", "4 €", 7, "Nenasýtené tuky, vláknina a rastlinné steroly."),
  ("Fazuľa", "1,50 €", 7, "Rozpustná vláknina viaže žlčové kyseliny, LDL klesá asi o 5 %."),
  ("Hummus", "3 €", 7, "Cícer, tahini a olivový olej: vláknina a nenasýtené tuky."),
  ("Guacamole", "3,50 €", 7, "Avokádo rozmixované: mononenasýtené tuky a vláknina."),
  ("Celozrnný chlieb", "2 €", 6, "Celé zrno a vláknina namiesto bielej múky."),
  ("Tofu", "2,50 €", 6, "Sójová bielkovina nahradí mäso a syr bez nasýteného tuku."),
  ("Olivy", "3 €", 6, "Mononenasýtené tuky ako v olivovom oleji, len pozor na soľ v náleve."),
  ("Kešu orechy", "4,50 €", 5, "Prevažne nenasýtené tuky, aj keď o niečo viac nasýtených než iné orechy."),
  ("Biely jogurt", "1,50 €", 5, "Bielkoviny a vápnik, málo tuku a žiadny pridaný cukor."),
  ("Celozrnné cestoviny", "2 €", 5, "Celé zrno a vláknina namiesto bielej múky."),
  ("Horká čokoláda 70 %", "2,50 €", 4, "Kakao a polyfenoly; tretina tuku je kyselina stearová, ktorá LDL nezdvíha — na rozdiel od mliečnej čokolády."),
  ("Pukance bez masla", "2 €", 3, "Celozrnná kukurica a vláknina, takmer bez tuku."),
  ("Krevety", "6 €", 2, "Veľa cholesterolu v strave, ale takmer žiadny nasýtený tuk (0,3 g) — LDL takmer nezdvihnú."),
  ("Vajíčka", "2 €", 1, "Žĺtok má 186 mg cholesterolu, ale len 1,6 g nasýteného tuku — pečeň si výrobu prispôsobí, vplyv na LDL je u väčšiny ľudí malý."),
  ("Biela ryža", "1,50 €", 0, "Sama o sebe cholesterol nemení — nemá tuk ani vlákninu, je to neutrálna príloha."),
  ("Biela bageta", "1,50 €", -3, "Biela múka bez vlákniny, rýchle cukry."),
  ("Slané tyčinky", "1,50 €", -4, "Biela múka, palmový tuk a veľa soli — cievy to nepoteší."),
  ("Slané krekry", "1,50 €", -4, "Biela múka, palmový olej a soľ, takmer žiadna vláknina."),
  ("Pukance s maslom", "2,50 €", -4, "Tie isté pukance, ale maslo pridá nasýtený tuk — príprava rozhoduje."),
  ("Tuniakový šalát s majonézou", "3 €", -4, "Tuniak je skvelý, majonéza ho stiahne dole — zálievka rozhoduje."),
  ("Majonéza", "2 €", -5, "Takmer čistý tuk, väčšinou nasýtený a omega-6."),
  ("Syr", "3 €", -6, "Nasýtený tuk; tvrdé syry ho majú najviac."),
  ("Mrazené hranolky", "2 €", -6, "Vyprážané v oleji, soľ a škrob."),
  ("Zemiakové lupienky", "2 €", -6, "Vyprážané, slané a tučné, takmer bez živín."),
  ("Croissant", "1,50 €", -6, "Maslo a biela múka: nasýtený tuk a rýchle cukry."),
  ("Nutella", "3,50 €", -6, "Palmový olej a cukor — nasýtený tuk v sladkom balení."),
  ("Donut", "2 €", -6, "Vyprážaný, sladký a bez vlákniny: tuk aj cukor naraz."),
  ("Kebab", "4 €", -6, "Tučné mäso na grile, biela placka a majonézová omáčka."),
  ("Burrito", "4,50 €", -6, "Fazuľa je dobrá, ale syr, smotana a tučné mäso ju prevalcujú."),
  ("Mliečna čokoláda", "2 €", -7, "62 % nasýtených tukov a 52 g cukru na 100 g."),
  ("Kokosový olej", "4 €", -7, "Až 82 % nasýtených tukov, LDL zdvíha viac než iné rastlinné oleje — superpotravina to nie je."),
  ("Zmrzlina", "3 €", -7, "Smotana a cukor: nasýtený tuk bez akejkoľvek vlákniny."),
  ("Nachos so syrom", "3,50 €", -7, "Vyprážané, slané a so syrom: nasýtený tuk aj soľ naraz."),
  ("Pizza", "6 €", -7, "Syr, saláma a biela múka: veľa nasýteného tuku a soli."),
  ("Langoš", "3 €", -7, "Vyprážané cesto so smotanou a syrom — tuk, soľ a takmer žiadna vláknina."),
  ("Vyprážaný rezeň", "4 €", -7, "Vyprážaný v oleji, ktorý sa prepaľuje — nasýtený aj trans tuk."),
  ("Vyprážaný karfiol", "3,50 €", -7, "Zelenina v cestíčku: vyprážanie zničí všetko dobré na karfiole."),
  ("Fish & chips", "5 €", -7, "Ryba je skvelá, ale vyprážaná v cestíčku s hranolkami stráca výhody."),
  ("Maslo", "3 €", -8, "63 % nasýtených tukov, LDL ide hore."),
  ("Saláma", "3 €", -8, "Spracované mäso: nasýtený tuk, soľ a dusitany."),
  ("Klobása", "3,50 €", -8, "Spracované mäso: nasýtený tuk a soľ; 50 g denne znamená o 17 % vyššie riziko srdcových chorôb."),
  ("Hamburger", "5 €", -8, "Tučné mäso, syr, biela žemľa a majonéza — nasýtený tuk na všetkých frontoch."),
  ("Kuracie nugetky", "4,50 €", -8, "Obaľované a vyprážané v oleji, ktorý sa prepaľuje — trans tuky a soľ."),
  ("Hot dog", "3 €", -8, "Spracované mäso v bielej žemli: nasýtený tuk, soľ a dusitany."),
  ("Vyprážaný syr", "4 €", -8, "Syr je tučný aj bez toho, vyprážanie pridá ďalší tuk."),
  ("Vyprážané kuracie krídelká", "5 €", -8, "Obaľované a vyprážané, k tomu sladká omáčka — tuk aj cukor."),
  ("Slanina", "4 €", -9, "Nasýtený tuk a soľ, spracované mäso."),
)

#item-table(potraviny)

== Nápoje (15)

#let napoje = (
  ("Zelený čaj", "2 €", 6, "Katechíny: malý pokles LDL, bez cukru."),
  ("Zelené smoothie", "3,50 €", 6, "Zelenina a ovocie: vláknina, vitamíny a takmer žiadny tuk."),
  ("Voda", "1 €", 5, "Nulový cukor aj tuk; nahradí sladené nápoje."),
  ("100% džús", "2 €", -2, "Vitamíny áno, ale cukor bez vlákniny — horší než celé ovocie."),
  ("Turecká káva", "2 €", -2, "Nefiltrovaná káva obsahuje kafestol, ktorý zdvíha LDL; filtrovaná káva ho nemá."),
  ("Červené víno", "5 €", -3, "Alkohol zdvíha triglyceridy, antioxidanty z hrozna to nevyvážia."),
  ("Prosecco", "8 €", -4, "Bublinky a alkohol: menej % než destiláty, ale triglyceridy stále hore."),
  ("Cider", "3 €", -4, "Jablká áno, ale aj alkohol a cukor — nie je to džús."),
  ("Pivo", "2 €", -5, "Alkohol zdvíha triglyceridy."),
  ("Sladený ľadový čaj", "2 €", -5, "Cukor vo veľkom množstve zdvíha triglyceridy."),
  ("Sladená limonáda", "2 €", -6, "Cukor zdvíha triglyceridy."),
  ("Milkshake", "3,50 €", -6, "Zmrzlina, smotana a cukor v jednom pohári."),
  ("Vodka", "8 €", -6, "Čistý alkohol bez cukru, ale triglyceridy zdvíha rovnako."),
  ("Whisky", "12 €", -6, "Alkohol zdvíha triglyceridy, dubový sud na tom nič nemení."),
  ("Energetický nápoj", "2,50 €", -7, "Cukor a kofeín, žiadne živiny."),
)

#item-table(napoje)

== Životný štýl (16)

#let zivotny-styl = (
  ("Bicykel", "15 €", 9, "Pravidelný pohyb 150 minút týždenne zníži LDL asi o 5 % a zdvihne HDL."),
  ("Permanentka do fitka", "10 €", 9, "Pravidelný pohyb zdvíha HDL a znižuje LDL."),
  ("Bežecké topánky", "8 €", 8, "Beh je najlacnejší liek na cholesterol."),
  ("Zdravé menu na donášku", "12 €", 7, "Hotové vyvážené jedlá — ľahšie sa takto nezhreší."),
  ("Nikotínové náplasti", "5 €", 6, "Pomoc pri odvykaní: bez dymu a dechtu."),
  ("Omega-3 kapsuly", "6 €", 6, "EPA a DHA v tablete: účinok menší než z ryby, ale lepší než nič."),
  ("Kuchárska kniha zdravých receptov", "6 €", 5, "Kto varí doma, vie, čo je v jedle."),
  ("Tlakomer", "8 €", 4, "Sám cholesterol nezníži, ale kto meria, skôr koná."),
  ("Domáci test na cholesterol", "8 €", 4, "Sám cholesterol nezníži, ale kto pozná svoje čísla, skôr niečo zmení."),
  ("Maska na spanie", "3 €", 3, "Dostatok spánku pomáha aj metabolizmu tukov."),
  ("Nikotínové vrecúška", "5 €", -5, "Bez dymu, ale nikotín stále kazí metabolizmus tukov: LDL hore, HDL dole."),
  ("Herná konzola", "15 €", -5, "Hodiny sedenia a snackovania, pohyb nula."),
  ("Televízor", "18 €", -6, "Večery pred telkou namiesto pohybu — a väčšinou aj s chipsami."),
  ("Gauč", "20 €", -7, "Celodenné sedenie bez pohybu: HDL klesá, triglyceridy rastú."),
  ("E-cigareta / vape", "8 €", -8, "Nikotín a aerosól: vyššie triglyceridy, nižšie HDL a vyššie LDL — nie je to neškodná náhrada cigariet."),
  ("Cigarety", "5 €", -10, "Nikotín a dym: LDL hore, HDL dole, cievy trpia."),
)

#item-table(zivotny-styl)

== Tatratea (6)

Alko kútik à la Alko.fi — čaj to je, ale alkohol zostáva alkoholom.

#let tatratea = (
  ("Tatratea 22% Kokos", "12 €", -4, "Najjemnejšia Tatratea — ale aj 22 % alkoholu zdvíha triglyceridy."),
  ("Tatratea 32% Citrus", "14 €", -5, "Citrusy a zelený čaj, no alkohol je alkohol: triglyceridy hore."),
  ("Tatratea 42% Broskyňa", "16 €", -6, "Sladká broskyňa a biely čaj — cukor aj alkohol naraz."),
  ("Tatratea 52% Originál", "18 €", -7, "Klasika z Kežmarku: 52 % alkoholu, triglyceridy aj pečeň to pocítia."),
  ("Tatratea 62% Lesné ovocie", "20 €", -8, "Lesné ovocie nezachráni 62 % alkoholu — triglyceridy prudko hore."),
  ("Tatratea 72% Zbojnícky", "22 €", -9, "72 % — takmer čistý alkohol, najtvrdšia fľaša v obchode."),
)

#item-table(tatratea)

#v(12pt)
#block(fill: lightgreen, stroke: 0.5pt + green, radius: 6pt, inset: 10pt)[
  *Poznámka pre učiteľa:* body sú herné zjednodušenie, nie lekárske odporúčanie — slúžia na to, aby tímy rozmýšľali o zložení potravín (nasýtené vs. nenasýtené tuky, vláknina, omega-3, alkohol a fajčenie) a svoj výber vedeli obhájiť. Čísla v zátvorkách (63 % maslo, 9 % orechy, 14 % olivový olej) sú z analýzy etikiet v projekte, hodnoty USDA na 100 g.
]
