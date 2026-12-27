// De leerroute: zes hoofdstukken met korte lessen. Een les is een rij stappen.
// k: kop, u: uitleg, b: beeld ('hand-r', {n: noten op de balk}, {rit: ritme}, {groot: tekst}), licht: toetsen die oplichten, v: vingers per toets
// doe: toetsen om te spelen (een lijst binnen de lijst is een akkoord), hoor: [toonhoogte, tellen, hardheid] om te laten klinken, vraag met o (antwoorden), g (het goede), uit (waarom)
// tik: ritme om mee te tikken, in vierde delen van een tel
export const ROUTE = [
  { t: 'De eerste toetsen', p: 'l-1', u: 'Hoe je zit, hoe de toetsen heten en je eerste liedje', l: [
    { t: 'Zo zit je goed', m: 2, z: 'Je zit goed en je handen staan klaar.', s: [
      { k: 'Eerst de kruk', u: 'Zet de kruk zo hoog dat je onderarmen recht naar de toetsen wijzen. Je ellebogen hangen los naast je lijf, een klein stukje voor je buik.', b: 'k:l-1' },
      { k: 'Een ronde hand', u: 'Doe alsof je een tennisbal vasthoudt. Je vingers staan krom, je speelt met de toppen. De duim ligt op zijn zijkant.', b: 'hand-r' },
      { k: 'Laat hem vallen', u: 'Speel deze toets vijf keer. Laat je hand van een klein stukje hoogte vallen, zonder te drukken.', doe: [64, 64, 64, 64, 64] },
      { k: 'Even checken', u: 'Waar houd je je polsen?', o: ['Ongeveer recht', 'Zo laag mogelijk', 'Hoog in de lucht'], g: 0, uit: 'Met een rechte pols blijft je hand los. Doet er iets pijn, stop dan even.' }] },
    { t: 'Groepjes van twee en drie', m: 2, z: 'Je vindt elke C en elke F zonder te zoeken.', s: [
      { k: 'Kijk naar de zwarte toetsen', u: 'Ze staan in groepjes van twee en drie. Dat patroon herhaalt zich over het hele klavier. Zo weet je altijd waar je bent.', licht: { l: [61, 63], r: [66, 68, 70] } },
      { k: 'De C', u: 'De C ligt links van een groepje van twee. Speel alle C\'s die je ziet.', kl: [48, 72], doe: [48, 60, 72] },
      { k: 'De F', u: 'De F ligt links van een groepje van drie. Speel ze allebei.', kl: [48, 72], doe: [53, 65] },
      { k: 'Nu zonder licht', u: 'Zoek een C, dan een F, dan weer een C.', doe: [60, 65, 60], blind: 1 }] },
    { t: 'Zeven letters', m: 3, z: 'Je kent alle witte toetsen bij naam.', s: [
      { k: 'Van A tot en met G', u: 'De witte toetsen heten A, B, C, D, E, F en G. Na de G begint het opnieuw bij A.', licht: { r: [60, 62, 64, 65, 67, 69, 71] } },
      { k: 'Loop omhoog', u: 'Speel ze op volgorde, van C naar de volgende C. Zeg de namen hardop.', doe: [60, 62, 64, 65, 67, 69, 71, 72] },
      { k: 'De D zit ertussen', u: 'De D ligt precies tussen de twee zwarte toetsen. De A ligt tussen de laatste twee van drie.', doe: [62, 69, 62, 69] },
      { k: 'Even checken', u: 'Welke letter komt na de G?', o: ['H', 'A', 'C'], g: 1, uit: 'Na de G begin je weer bij de A.' },
      { k: 'Zoek ze zelf', u: 'E, G, B en dan weer E.', doe: [64, 67, 71, 64], blind: 1 }] },
    { t: 'Vingers hebben nummers', m: 2, z: 'Je weet welk nummer bij welke vinger hoort.', s: [
      { k: 'De duim is 1', u: 'Tel vanaf je duim: 1, 2, 3, 4 en de pink is 5. Dat geldt voor allebei je handen.', b: 'hand-lr' },
      { k: 'Elke vinger een toets', u: 'Zet je rechterduim op C. De rest volgt vanzelf. Speel van duim naar pink.', doe: [60, 62, 64, 65, 67], v: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } },
      { k: 'En terug', u: 'Van pink naar duim. Houd je hand stil, alleen je vingers bewegen.', doe: [67, 65, 64, 62, 60], v: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } },
      { k: 'Even checken', u: 'Je duim ligt op C. Welke vinger speelt de E?', o: ['Vinger 2', 'Vinger 3', 'Vinger 5'], g: 1, uit: 'C is 1, D is 2, E is 3.' }] },
    { t: 'Je eerste liedje', m: 3, z: 'Je speelde het begin van Vader Jacob.', stuk: 'jacob', s: [
      { k: 'Vader Jacob', u: 'Je kent dit liedje. Luister eerst.', hoor: [[60, 1], [62, 1], [64, 1], [60, 1], [60, 1], [62, 1], [64, 1], [60, 1], [64, 1], [65, 1], [67, 2], [64, 1], [65, 1], [67, 2]], b: 'k:jacob' },
      { k: 'De eerste regel', u: 'Vier toetsen, en dan nog een keer. Neem je tijd.', doe: [60, 62, 64, 60, 60, 62, 64, 60], v: { 60: 1, 62: 2, 64: 3 } },
      { k: 'Slaap jij nog', u: 'Drie stapjes omhoog, twee keer.', doe: [64, 65, 67, 64, 65, 67], v: { 64: 3, 65: 4, 67: 5 } },
      { k: 'Alles achter elkaar', u: 'Dit is de hele eerste helft.', doe: [60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67, 64, 65, 67], v: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } }] }] },
  { t: 'Noten lezen', p: 'l-2', u: 'Van stippen op lijnen naar toetsen', l: [
    { t: 'Vijf lijnen', m: 2, z: 'Je ziet of een melodie omhoog of omlaag gaat.', s: [
      { k: 'De notenbalk', u: 'Muziek staat op vijf lijnen. Een noot ligt op een lijn of ertussen. Je leest van links naar rechts.', b: { n: [60, 62, 64, 65, 67], sl: 'treble' } },
      { k: 'Hoger is hoger', u: 'Ligt een noot hoger op de balk, dan klinkt hij hoger. Op het klavier is dat naar rechts.', b: { n: [60, 64, 67, 72], sl: 'treble' }, hoor: [[60, 1], [64, 1], [67, 1], [72, 2]] },
      { k: 'Even checken', u: 'Wat doet deze melodie?', b: { n: [67, 65, 64, 62, 60], sl: 'treble' }, o: ['Hij gaat omhoog', 'Hij gaat omlaag', 'Hij blijft gelijk'], g: 1, uit: 'Elke noot ligt een stapje lager dan de vorige.' },
      { k: 'Speel hem', u: 'Begin bij de G en loop omlaag.', b: { n: [67, 65, 64, 62, 60], sl: 'treble' }, doe: [67, 65, 64, 62, 60] }] },
    { t: 'De vioolsleutel', m: 2, z: 'De krul wijst je de G aan.', s: [
      { k: 'De krul draait om de G', u: 'De vioolsleutel staat meestal bij je rechterhand. Zijn krul draait om de tweede lijn van onderen. Daar ligt de G.', b: { n: [67], sl: 'treble' }, licht: { r: [67] } },
      { k: 'Speel de G', u: 'Dit is je vaste punt. Van hieruit tel je verder.', b: { n: [67, 67], sl: 'treble' }, doe: [67, 67] },
      { k: 'De buren', u: 'Een stap omhoog is A, een stap omlaag is F.', b: { n: [67, 69, 67, 65], sl: 'treble' }, doe: [67, 69, 67, 65] },
      { k: 'Even checken', u: 'Hoe heet deze noot?', b: { n: [69], sl: 'treble' }, o: ['F', 'G', 'A'], g: 2, uit: 'Hij ligt een stap boven de lijn van de G.' }] },
    { t: 'De middelste C', m: 3, z: 'Je leest vijf noten met je rechterhand.', oef: 'lezen/0', s: [
      { k: 'Een eigen lijntje', u: 'De C in het midden van de piano past niet op de balk. Hij krijgt een klein lijntje voor zichzelf.', b: { n: [60], sl: 'treble' }, licht: { r: [60] } },
      { k: 'Van C naar G', u: 'Lijn, tussen, lijn, tussen, lijn. Elke stap is de volgende witte toets.', b: { n: [60, 62, 64, 65, 67], sl: 'treble' }, doe: [60, 62, 64, 65, 67] },
      { k: 'Een sprong', u: 'Van lijn naar lijn sla je een toets over. Kijk hoe ver de noten uit elkaar liggen.', b: { n: [60, 64, 67, 64, 60], sl: 'treble' }, doe: [60, 64, 67, 64, 60] },
      { k: 'Nu zelf', u: 'Kijk alleen naar de balk.', b: { n: [62, 65, 64, 67, 60], sl: 'treble' }, doe: [62, 65, 64, 67, 60], blind: 1 }] },
    { t: 'De bassleutel', m: 3, z: 'Je vindt de F met de twee stippen.', oef: 'lezen/2', s: [
      { k: 'De stippen wijzen de F aan', u: 'De bassleutel staat meestal bij je linkerhand. De lijn tussen de twee stippen is de F.', kl: [48, 60], b: { n: [53], sl: 'bass' }, licht: { l: [53] } },
      { k: 'Rond de F', u: 'Omlaag is E, omhoog is G.', kl: [48, 60], b: { n: [53, 52, 53, 55], sl: 'bass' }, doe: [53, 52, 53, 55] },
      { k: 'Vijf noten links', u: 'Zet je linkerpink op de C. Je duim ligt dan op de G.', kl: [48, 60], b: { n: [48, 50, 52, 53, 55], sl: 'bass' }, doe: [48, 50, 52, 53, 55], v: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 } },
      { k: 'Nu zelf', u: 'Kijk alleen naar de balk.', kl: [48, 60], b: { n: [55, 52, 48, 53], sl: 'bass' }, doe: [55, 52, 48, 53], blind: 1 }] },
    { t: 'Twee balken samen', m: 2, z: 'Je weet welke balk bij welke hand hoort.', oef: 'vanblad/0', s: [
      { k: 'Boven rechts, onder links', u: 'Pianomuziek heeft twee balken. De bovenste is meestal voor je rechterhand, de onderste voor je linkerhand.', b: 'k:l-4' },
      { k: 'De C in het midden', u: 'De middelste C hoort bij allebei. Boven hangt hij onder de balk, onder ligt hij er juist boven.', b: { n: [60], sl: 'bass' }, kl: [48, 72], licht: { r: [60] } },
      { k: 'Links, dan rechts', u: 'Speel de C met je linkerpink en daarna de C met je rechterduim.', kl: [48, 72], doe: [48, 60, 48, 60], v: { 48: 5, 60: 1 } },
      { k: 'Even checken', u: 'Welke hand speelt meestal de bassleutel?', o: ['Links', 'Rechts'], g: 0, uit: 'De bassleutel is voor de lage noten, en die liggen links.' }] }] },
  { t: 'In de maat', p: 'l-3', u: 'Tellen, lange en korte noten en stilte', l: [
    { t: 'De tel', m: 2, z: 'Je tikt gelijk met de tel.', s: [
      { k: 'De hartslag van muziek', u: 'Onder elk liedje loopt een vaste tel. Je voelt hem als je met je voet meetikt.', b: 'k:l-3' },
      { k: 'Tik mee', u: 'Eerst vier tikken om te luisteren. Tik daarna acht tellen mee.', tik: [4, 4, 4, 4, 4, 4, 4, 4], bpm: 76 },
      { k: 'Iets sneller', u: 'De tel kan sneller, maar blijft even regelmatig.', tik: [4, 4, 4, 4, 4, 4, 4, 4], bpm: 100 }] },
    { t: 'Lang en kort', m: 3, z: 'Je kent de hele, halve en kwartnoot.', s: [
      { k: 'De kwartnoot', u: 'Een dichte noot met een stok duurt een tel.', b: { rit: [[4, 4, 4, 4]] }, hoor: [[67, 1], [67, 1], [67, 1], [67, 1]] },
      { k: 'De halve noot', u: 'Een open noot met een stok duurt twee tellen. Speel hem en tel door.', b: { rit: [[8, 8]] }, hoor: [[67, 2], [67, 2]] },
      { k: 'Tik het', u: 'Lang, lang, en dan kort, kort, lang.', tik: [8, 8, 4, 4, 8], bpm: 76 },
      { k: 'Even checken', u: 'Een hele noot is open en heeft geen stok. Hoeveel tellen duurt hij?', o: ['1', '2', '4'], g: 2, uit: 'Een hele noot vult een maat van vier.' }] },
    { t: 'De maat', m: 2, z: 'Je hoort het verschil tussen een mars en een wals.', s: [
      { k: 'Streepjes op de balk', u: 'Tellen komen in groepjes. Zo\'n groepje heet een maat, en tussen de maten staat een streep. De eerste tel klinkt een beetje zwaarder.', b: { rit: [[4, 4, 4, 4], [4, 4, 8]] } },
      { k: 'Vier tellen', u: '4/4 betekent vier kwarten in een maat. De meeste popliedjes zijn zo.', b: { groot: '4/4' }, hoor: [[60, 1, 1], [67, 1, .5], [64, 1, .6], [67, 1, .5], [60, 1, 1], [67, 1, .5], [64, 1, .6], [67, 1, .5]] },
      { k: 'Drie tellen', u: '3/4 is de maat van een wals. Een, twee, drie.', b: { groot: '3/4' }, hoor: [[60, 1, 1], [67, 1, .5], [64, 1, .5], [59, 1, 1], [67, 1, .5], [65, 1, .5], [60, 3, .9]] },
      { k: 'Welke hoor je?', u: 'Luister naar de zware tel.', hoor: [[57, 1, 1], [64, 1, .45], [60, 1, .45], [56, 1, 1], [64, 1, .45], [62, 1, .45], [57, 1, 1], [64, 1, .45], [60, 1, .45], [57, 2, .9]], o: ['Vier tellen', 'Drie tellen'], g: 1, uit: 'Na elke zware tel komen er twee lichte.' }] },
    { t: 'Halve tellen', m: 3, z: 'Je telt achtste noten met "en" ertussen.', oef: 'ritme/1', s: [
      { k: 'Een en twee en', u: 'Achtste noten zijn twee keer zo snel als kwarten. Ze zitten vaak met een balk aan elkaar vast. Zeg "en" tussen de tellen.', b: { rit: [[2, 2, 2, 2, 4, 4]] }, hoor: [[67, .5], [67, .5], [67, .5], [67, .5], [67, 1], [67, 1]] },
      { k: 'Tik het', u: 'Een, twee-en, drie, vier. Daarna vier snelle en een lange.', tik: [4, 2, 2, 4, 4, 2, 2, 2, 2, 8], bpm: 72 },
      { k: 'Even checken', u: 'Hoeveel achtste noten passen er in een maat van vier tellen?', o: ['4', '8', '16'], g: 1, uit: 'Twee in elke tel, dus acht.' }] },
    { t: 'Rusten en punten', m: 3, z: 'Je weet wanneer je stil bent en wat een punt doet.', oef: 'ritme/2', s: [
      { k: 'Stilte telt ook', u: 'Een rust betekent: niet spelen, wel doortellen.', b: { rit: [[4, -4, 4, 4]] }, hoor: [[67, 1], [0, 1], [67, 1], [67, 1]] },
      { k: 'Tik met een rust', u: 'Sla de tweede tel over.', tik: [4, -4, 4, 4, 4, -4, 8], bpm: 76 },
      { k: 'Een punt erachter', u: 'Een punt maakt een noot anderhalf keer zo lang. Een halve noot met een punt duurt dus drie tellen.', b: { rit: [[6, 2, 4, 4]] }, hoor: [[67, 1.5], [67, .5], [67, 1], [67, 1]] },
      { k: 'Even checken', u: 'Hoe lang duurt een kwartnoot met een punt?', o: ['Een tel', 'Anderhalve tel', 'Twee tellen'], g: 1, uit: 'Een tel plus de helft ervan.' }] }] },
  { t: 'Twee handen', p: 'l-4', u: 'Links erbij, eerst om de beurt en dan tegelijk', l: [
    { t: 'De linkerhand', m: 2, z: 'Je linkerhand vindt zijn plek.', s: [
      { k: 'In spiegelbeeld', u: 'Je linkerhand is omgekeerd. De pink ligt links en de duim rechts.', b: 'hand-l', kl: [48, 60] },
      { k: 'Van pink naar duim', u: 'Zet je pink op C.', kl: [48, 60], doe: [48, 50, 52, 53, 55], v: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 } },
      { k: 'De zwakke vingers', u: 'Je pink en ringvinger zijn minder sterk. Speel ze rustig om en om.', kl: [48, 60], doe: [48, 50, 48, 50, 52, 50, 48], v: { 48: 5, 50: 4, 52: 3 } }] },
    { t: 'Om de beurt', m: 3, z: 'Je handen geven de melodie aan elkaar door.', s: [
      { k: 'Vraag en antwoord', u: 'Rechts speelt drie noten, links antwoordt met dezelfde.', kl: [48, 67], doe: [60, 62, 64, 48, 50, 52], v: { 60: 1, 62: 2, 64: 3, 48: 5, 50: 4, 52: 3 } },
      { k: 'Naar elkaar toe', u: 'Rechts omlaag, links omhoog. Je duimen komen bij elkaar.', kl: [48, 67], doe: [67, 65, 64, 62, 60, 48, 50, 52, 53, 55], v: { 67: 5, 65: 4, 64: 3, 62: 2, 60: 1, 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 } }] },
    { t: 'Tegelijk beginnen', m: 3, z: 'Je speelt twee toetsen tegelijk, met twee handen.', s: [
      { k: 'Twee C\'s', u: 'Linkerpink en rechterduim tegelijk. Laat je armen samen vallen.', kl: [48, 67], doe: [[48, 60], [48, 60], [48, 60]], v: { 48: 5, 60: 1 } },
      { k: 'Links houdt vast', u: 'Links speelt een lange noot. Rechts loopt door.', kl: [48, 67], doe: [[48, 60], 62, 64, [55, 67], 65, 64], v: { 48: 5, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } },
      { k: 'Dezelfde kant op', u: 'Nu lopen ze samen omhoog. Links gebruikt andere vingers dan rechts, dat voelt eerst gek.', kl: [48, 67], doe: [[48, 60], [50, 62], [52, 64], [53, 65], [55, 67]], v: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } }] },
    { t: 'De duim eronderdoor', m: 3, z: 'Je speelt een hele toonladder met vijf vingers.', stuk: 'o-c', s: [
      { k: 'Acht toetsen, vijf vingers', u: 'Een toonladder heeft acht noten. Na de derde vinger schuift je duim onder je hand door naar de F.', licht: { r: [60, 62, 64, 65, 67, 69, 71, 72] } },
      { k: 'Oefen het bruggetje', u: 'C, D, E en dan je duim op de F. Houd je hand laag.', doe: [60, 62, 64, 65, 64, 65], v: { 60: 1, 62: 2, 64: 3, 65: 1 } },
      { k: 'De hele ladder', u: 'Een twee drie, een twee drie vier vijf.', doe: [60, 62, 64, 65, 67, 69, 71, 72], v: { 60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 5 } },
      { k: 'En terug', u: 'Van je pink omlaag. Na de duim gaat vinger drie eroverheen.', doe: [72, 71, 69, 67, 65, 64, 62, 60], v: { 60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 5 } }] },
    { t: 'Slim oefenen', m: 2, z: 'Je weet hoe je een lastig stukje aanpakt.', s: [
      { k: 'Klein beginnen', u: 'Neem vier maten, geen heel stuk. Eerst rechts, dan links, dan samen. Zo werkt het leerpad bij elk stuk in deze app.', b: 'k:t-reeks' },
      { k: 'Langzaam is sneller', u: 'Speel zo langzaam dat het goed gaat. Een fout die je tien keer speelt, leer je ook aan.', b: { groot: '60%' } },
      { k: 'Even checken', u: 'Maat 6 gaat steeds mis. Wat helpt het meest?', o: ['Steeds van voren af aan', 'Alleen maat 5 tot 7, langzaam', 'Harder spelen'], g: 1, uit: 'Oefen het lastige stuk met een maat ervoor en erna. Tik op Herhaal in de speler.' },
      { k: 'Liever kort en vaak', u: 'Een kwartier per dag brengt je verder dan twee uur op zondag. In je slaap onthoud je wat je oefende.', b: 'k:m-doel' }] }] },
  { t: 'Akkoorden', p: 'l-5', u: 'Drie toetsen tegelijk en waarom liedjes op elkaar lijken', l: [
    { t: 'Drie tegelijk', m: 3, z: 'Je speelt C, F en G.', oef: 'akkoorden/1', s: [
      { k: 'Een om, een om', u: 'Een akkoord is meestal drie toetsen tegelijk. Je speelt er een, slaat er een over, speelt er weer een.', licht: { r: [60, 64, 67] }, v: { 60: 1, 64: 3, 67: 5 }, hoor: [[60, .5], [64, .5], [67, .5], [[60, 64, 67], 2]] },
      { k: 'Het akkoord C', u: 'C, E en G samen, met duim, middelvinger en pink.', doe: [[60, 64, 67], [60, 64, 67]], v: { 60: 1, 64: 3, 67: 5 } },
      { k: 'Schuif naar F en G', u: 'Zelfde vorm, andere plek.', kl: [60, 74], doe: [[65, 69, 72], [67, 71, 74], [60, 64, 67]] },
      { k: 'Even checken', u: 'Naar welke toets is een akkoord genoemd?', o: ['De onderste van het stapeltje', 'De bovenste', 'De middelste'], g: 0, uit: 'Die heet de grondtoon. C, E, G is dus een C.' }] },
    { t: 'Vrolijk en droevig', m: 3, z: 'Je hoort het verschil tussen groot en klein.', oef: 'horen/2', s: [
      { k: 'Een toets verschil', u: 'Schuif de middelste toets een stapje naar links en het akkoord klinkt ineens anders. Zo heet het groot en klein, of majeur en mineur.', hoor: [[[60, 64, 67], 2], [[60, 63, 67], 3]], licht: { r: [60, 63, 67] } },
      { k: 'Speel ze na elkaar', u: 'Eerst C, dan C klein. Dat schrijf je als Cm.', doe: [[60, 64, 67], [60, 63, 67], [60, 64, 67]] },
      { k: 'Welke hoor je?', u: 'Luister goed.', hoor: [[[57, 60, 64], 3]], o: ['Groot, vrolijk', 'Klein, droevig'], g: 1, uit: 'Dit was A klein. Het klinkt donkerder.' },
      { k: 'En deze?', u: 'Nog een keer.', hoor: [[[55, 59, 62], 3]], o: ['Groot, vrolijk', 'Klein, droevig'], g: 0, uit: 'Dit was G groot.' }] },
    { t: 'Kruisen en mollen', m: 2, z: 'Je vindt elke zwarte toets.', oef: 'lezen/5', s: [
      { k: 'Een kruis is omhoog', u: 'Een ♯ voor een noot betekent: de toets direct rechts ernaast. Meestal is dat een zwarte.', b: { n: [66], sl: 'treble' }, licht: { r: [66] } },
      { k: 'Een mol is omlaag', u: 'Een ♭ betekent: de toets direct links ernaast.', b: { n: [70], sl: 'treble', mol: 1 }, licht: { r: [70] } },
      { k: 'Speel ze', u: 'F, F kruis, G. Dan B, B mol, A.', doe: [65, 66, 67, 71, 70, 69] },
      { k: 'Even checken', u: 'C kruis en D mol, wat is het verschil?', o: ['Dezelfde toets', 'Een toets ertussen', 'C kruis is lager'], g: 0, uit: 'Het is dezelfde zwarte toets met twee namen.' }] },
    { t: 'Vier akkoorden', m: 3, z: 'Hiermee begeleid je heel veel popliedjes.', oef: 'reeksen', s: [
      { k: 'C, G, Am, F', u: 'Deze vier achter elkaar hoor je in heel veel popliedjes.', hoor: [[[48, 60, 64, 67], 2], [[43, 59, 62, 67], 2], [[45, 60, 64, 69], 2], [[41, 60, 65, 69], 2]], b: 'k:t-reeks' },
      { k: 'De eerste twee', u: 'C en dan G, met de G laag.', kl: [55, 69], doe: [[60, 64, 67], [59, 62, 67]] },
      { k: 'Alle vier', u: 'Kijk welke toetsen je kunt laten liggen.', kl: [55, 69], doe: [[60, 64, 67], [59, 62, 67], [60, 64, 69], [60, 65, 69]] }] },
    { t: 'Kort reizen', m: 3, z: 'Je kiest de vorm die het dichtst bij ligt.', s: [
      { k: 'Zelfde toetsen, andere volgorde', u: 'C, E, G is hetzelfde akkoord als E, G, C. Dat heet omkeren. Je hand hoeft dan minder te springen.', hoor: [[[60, 64, 67], 1.5], [[64, 67, 72], 1.5], [[67, 72, 76], 2]] },
      { k: 'Drie keer C', u: 'Klim omhoog met hetzelfde akkoord.', kl: [60, 76], doe: [[60, 64, 67], [64, 67, 72], [67, 72, 76]] },
      { k: 'Van C naar F', u: 'De C blijft liggen, de andere twee schuiven op.', doe: [[60, 64, 67], [60, 65, 69], [60, 64, 67]], v: { 60: 1, 64: 3, 67: 5, 65: 3, 69: 5 } }] }] },
  { t: 'Met gevoel', p: 'l-6', u: 'Zacht en hard, pedaal en een melodie die zingt', l: [
    { t: 'Zacht en hard', m: 2, z: 'Je kent p, f en alles ertussen.', s: [
      { k: 'Letters onder de balk', u: 'p is zacht, f is hard. Een m ervoor betekent half: mp is half zacht, mf half hard.', b: { groot: 'p  mf  f' }, hoor: [[60, 1, .25], [64, 1, .25], [67, 1, .25], [72, 2, .3], [60, 1, 1], [64, 1, 1], [67, 1, 1], [72, 2, 1]] },
      { k: 'Harder worden', u: 'Een lang teken dat opengaat betekent: steeds harder. Gaat het dicht, dan steeds zachter.', b: { wig: 1 }, hoor: [[60, .5, .2], [62, .5, .3], [64, .5, .4], [65, .5, .55], [67, .5, .7], [69, .5, .85], [71, .5, .95], [72, 2, 1]] },
      { k: 'Welke hoor je?', u: 'Luister.', hoor: [[72, .5, 1], [71, .5, .85], [69, .5, .7], [67, .5, .55], [65, .5, .4], [64, .5, .3], [62, .5, .22], [60, 2, .18]], o: ['Steeds harder', 'Steeds zachter'], g: 1, uit: 'Het begon hard en ging liggen.' }] },
    { t: 'Vast en los', m: 2, z: 'Je hoort legato en staccato.', s: [
      { k: 'Aan elkaar', u: 'Een boog over de noten betekent: vast aan elkaar. Je laat een toets pas los als de volgende klinkt. Dat heet legato.', hoor: [[60, 1.1], [62, 1.1], [64, 1.1], [65, 1.1], [67, 2]] },
      { k: 'Kort', u: 'Een stip boven of onder een noot betekent: kort en los. Dat heet staccato.', hoor: [[60, 1, .8, .12], [62, 1, .8, .12], [64, 1, .8, .12], [65, 1, .8, .12], [67, 1, .8, .12]] },
      { k: 'Probeer het', u: 'Speel deze vijf aan elkaar. Laat er nooit een gat tussen vallen.', doe: [60, 62, 64, 65, 67], v: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } },
      { k: 'Even checken', u: 'Wat betekent een stip boven een noot?', o: ['Harder', 'Kort', 'Langer'], g: 1, uit: 'Een stip naast de noot maakt hem juist langer.' }] },
    { t: 'Het pedaal', m: 3, z: 'Je weet wanneer je het pedaal wisselt.', stuk: 'prelude', s: [
      { k: 'Het rechterpedaal', u: 'Druk het in en alle tonen klinken door, ook als je loslaat. Je hiel blijft op de grond.', hoor: [[60, .5, .7, 5], [64, .5, .7, 5], [67, .5, .7, 5], [72, .5, .7, 5], [76, 3, .8, 4]] },
      { k: 'Eerst spelen, dan drukken', u: 'Speel het nieuwe akkoord, laat het pedaal even los en druk het meteen weer in. Zo loopt het door zonder te mengen.', b: { groot: 'los, druk' } },
      { k: 'Even checken', u: 'Wanneer wissel je het pedaal?', o: ['Als het akkoord verandert', 'Bij elke noot', 'Alleen aan het eind'], g: 0, uit: 'Anders klinken twee akkoorden door elkaar. In de speler zie je links wanneer je drukt.' }] },
    { t: 'De melodie zingt', m: 3, z: 'Je laat de belangrijkste noten horen.', stuk: 'ode', s: [
      { k: 'Een hand voorop', u: 'De melodie mag harder dan de begeleiding. Luister eerst hoe het niet moet, en dan hoe wel.', hoor: [[[48, 64], 1, .8], [[52, 64], 1, .8], [[55, 65], 1, .8], [[52, 67], 1.5, .8], [0, .5], [64, .02, 1], [48, .98, .3], [64, .02, 1], [52, .98, .3], [65, .02, 1], [55, .98, .3], [67, .02, 1], [52, 2, .3]] },
      { k: 'Speel deze regel', u: 'Dit is het begin van Ode an die Freude. Laat hem zingen.', doe: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62], v: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } },
      { k: 'Adem', u: 'Een zin in muziek heeft een begin en een eind, net als praten. Laat de laatste noot zachter klinken en til je hand even op.', b: 'k:l-6' }] },
    { t: 'De weg door een stuk', m: 2, z: 'Je verdwaalt niet meer in de bladmuziek.', s: [
      { k: 'Nog een keer', u: 'Een dubbele streep met twee stippen betekent: ga terug en speel het stuk ervoor nog een keer.', b: { herhaal: 1 } },
      { k: 'Twee eindes', u: 'Staat er 1 en 2 boven de laatste maten, dan speel je de eerste keer 1. De tweede keer sla je 1 over en speel je 2.', b: { groot: '1.   2.' } },
      { k: 'Terug naar het begin', u: 'D.C. is kort voor da capo: van voren af aan. Fine is het einde.', b: { groot: 'D.C. al Fine' } },
      { k: 'Even checken', u: 'Er staat D.C. al Fine. Wat doe je?', o: ['Stoppen', 'Terug naar het begin, tot Fine', 'Het laatste stukje herhalen'], g: 1, uit: 'Je begint opnieuw en stopt waar Fine staat.' }] }] }];

// woorden die je tegenkomt. h: hetzelfde als hoor bij een les
export const WOORDEN = [
  ['Akkoord', 'Drie of meer tonen tegelijk.', [[[60, 64, 67], 2]]], ['Allegro', 'Snel en levendig.'], ['Andante', 'Op wandeltempo.'], ['Adagio', 'Langzaam en rustig.'], ['Arpeggio', 'Een akkoord toon voor toon, van laag naar hoog.', [[60, .3, .7, 2], [64, .3, .7, 2], [67, .3, .7, 2], [72, 1.500, .8, 2]]], ['Bassleutel', 'Het teken voor lage noten, meestal links. De lijn tussen de stippen is de F.'],
  ['Crescendo', 'Steeds harder.', [[60, .4, .2], [62, .4, .35], [64, .4, .55], [65, .4, .75], [67, 1.500, 1]]], ['Decrescendo', 'Steeds zachter. Ook wel diminuendo.', [[67, .4, 1], [65, .4, .75], [64, .4, .5], [62, .4, .32], [60, 1.500, .2]]], ['Da capo', 'Terug naar het begin. Kort: D.C.'], ['Drieklank', 'Een akkoord van drie tonen, steeds een toets ertussen.', [[60, .5], [64, .5], [67, .5], [[60, 64, 67], 2]]], ['Fermate', 'Een boogje met een stip: houd deze noot langer aan dan er staat.'], ['Fine', 'Het einde.'], ['Forte', 'Hard. Je ziet een f.', [[[48, 60, 64, 67], 2, 1]]],
  ['Grondtoon', 'De toon waar een akkoord naar genoemd is.'], ['Groot', 'Ook majeur. Klinkt open en vrolijk.', [[[60, 64, 67], 2]]], ['Halve toon', 'De kleinste stap op de piano, naar de toets er direct naast.', [[64, .8], [65, 1.500]]], ['Hele toon', 'Twee halve tonen, dus met een toets ertussen.', [[60, .8], [62, 1.500]]], ['Herstellingsteken', 'Maakt een kruis of mol weer gewoon. Je speelt de witte toets.'], ['Interval', 'De afstand tussen twee tonen.', [[60, .8], [67, 1.500]]],
  ['Klein', 'Ook mineur. Klinkt donkerder.', [[[60, 63, 67], 2]]], ['Kruis', 'Een ♯. Speel de toets direct rechts.', [[65, .8], [66, 1.500]]], ['Kwint', 'Vijf toetsen van elkaar, zoals C en G.', [[60, .8], [67, .8], [[60, 67], 1.500]]], ['Legato', 'Vast aan elkaar, zonder gaten.', [[60, .55], [62, .55], [64, .55], [65, .55], [67, 1]]], ['Maat', 'Een groepje tellen tussen twee strepen.'], ['Mol', 'Een ♭. Speel de toets direct links.', [[71, .8], [70, 1.500]]], ['Octaaf', 'Acht toetsen van elkaar. Dezelfde letter, hoger of lager.', [[60, .8], [72, .8], [[60, 72], 1.500]]], ['Omkering', 'Hetzelfde akkoord met een andere toon onderop.', [[[60, 64, 67], 1], [[64, 67, 72], 1], [[67, 72, 76], 1.500]]],
  ['Opmaat', 'Een of meer noten voor de eerste hele maat.'], ['Piano', 'Zacht. Je ziet een p.', [[[60, 64, 67], 2, .22]]], ['Rust', 'Niet spelen, wel doortellen.'], ['Septiem', 'De vierde toon op een drieklank, zoals bij C7.', [[[60, 64, 67, 70], 2]]], ['Staccato', 'Kort en los. Een stip boven of onder de noot.', [[60, .5, .8, .12], [62, .5, .8, .12], [64, .5, .8, .12], [65, .5, .8, .12], [67, .5, .8, .12]]], ['Syncope', 'Een accent naast de tel in plaats van erop.', [[60, .5], [60, 1, 1], [60, 1, 1], [60, .5]]], ['Terts', 'Drie toetsen van elkaar, zoals C en E.', [[60, .8], [64, .8], [[60, 64], 1.500]]],
  ['Toonladder', 'Acht tonen op een rij, van een letter naar dezelfde letter.', [60, 62, 64, 65, 67, 69, 71, 72].map(p => [p, .3])], ['Toonsoort', 'De groep tonen die in een stuk hoort. Je ziet het aan de kruisen of mollen vooraan.'], ['Triool', 'Drie noten in de tijd van twee.', [[60, .333], [62, .333], [64, .333], [65, .333], [64, .333], [62, .333], [60, 1]]], ['Vioolsleutel', 'Het teken voor hoge noten, meestal rechts. De krul draait om de G.']
];
