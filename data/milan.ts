import type { Neighborhood, Place } from "@/lib/types";

export const MILAN_NEIGHBORHOODS: Neighborhood[] = [
  {
    id: "centro-storico",
    name: "Centro Storico",
    tagline: "Marble spires, banking parlours & quiet cloisters",
    center: [9.19, 45.4642],
    description:
      "Milan's historic core unfolds radially from Piazza del Duomo, where Gothic ambition meets Rationalist geometry and nineteenth-century arcade life.",
    localTip:
      "Step two streets off Corso Vittorio Emanuele into the Via Laghetto lanes — the crowd vanishes inside five minutes.",
  },
  {
    id: "brera",
    name: "Brera",
    tagline: "Cobblestones, pigment shops & late-afternoon courtyards",
    center: [9.1878, 45.4722],
    description:
      "Once Milan's bohemian quarter around its 18th-century academy and botanical garden, Brera still rewards slow walking under wrought-iron balconies.",
    localTip:
      "Visit the courtyard of Palazzo Brera before exploring the streets around Via Fiori Chiari.",
  },
  {
    id: "navigli",
    name: "Navigli",
    tagline: "Canal locks, brick workshops & dusk aperitivo",
    center: [9.1745, 45.452],
    description:
      "Built to haul marble from Lake Maggiore to the Duomo, Milan's surviving canals preserve a rare waterside rhythm of artisans, bookshops, and golden-hour terraces.",
    localTip:
      "Duck through the unmarked archway at Vicolo dei Lavandai to see the stone washbasins used until the 1950s.",
  },
  {
    id: "cinque-vie",
    name: "5 Vie & Sant'Ambrogio",
    tagline: "Roman ruins, goldsmiths & brick basilicas",
    center: [9.1806, 45.4622],
    description:
      "Milan's oldest inhabited street grid hides Roman columns, medieval courtyards, and family-run workshops between Via Torino and Sant'Ambrogio.",
    localTip:
      "Go in the late morning when courtyard gates stand open for deliveries and you can glimpse private ivy-draped loggias.",
  },
  {
    id: "porta-venezia",
    name: "Porta Venezia",
    tagline: "Liberty facades, botanical gardens & global kitchens",
    center: [9.2055, 45.4748],
    description:
      "A grand, leafy district where Milan's Art Nouveau (Stile Liberty) architecture meets Eritrean dining rooms, natural-wine bars, and public parks.",
    localTip:
      "Walk Via Malpighi and Via Castel Morrone looking up at the floral ceramic and wrought-iron facades.",
  },
  {
    id: "isola",
    name: "Isola",
    tagline: "Former rail yards turned vertical forest & neighborhood osterias",
    center: [9.1886, 45.4875],
    description:
      "Cut off from central Milan by railway lines until recently, Isola keeps an independent village feel right beneath the skyscrapers of Porta Nuova.",
    localTip:
      "Pair a walk under Bosco Verticale with a slow espresso or aperitivo along Via Thaon di Revel.",
  },
];

export const CURATED_MILAN_PLACES: Place[] = [
  // --- Centro Storico ---
  {
    id: "duomo-di-milano",
    name: "Duomo di Milano",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.46417,
    lng: 9.19161,
    shortBrief: "Italy's largest Gothic cathedral — nearly six centuries of pink Candoglia marble.",
    history:
      "Commissioned in 1386 by Gian Galeazzo Visconti, the Duomo replaced two older basilicas and relied on a dedicated canal network to float Candoglia marble straight from the Alps. Napoleon pushed the facade to completion in 1805, and its final bronze door was only hung in 1965.",
    culturalNote:
      "Walk the rooftop terraces for the forest of 135 spires and the golden Madonnina statue, long kept as the city's highest symbolic point.",
    bestTime: "Early morning (8:00–9:30) or just before sunset",
    wikiTitle: "Milan Cathedral",
    source: "curated",
  },
  {
    id: "galleria-vittorio-emanuele",
    name: "Galleria Vittorio Emanuele II",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.46568,
    lng: 9.19003,
    shortBrief: "The glass-and-iron 'living room of Milan' linking Duomo to La Scala.",
    history:
      "Designed by Giuseppe Mengoni in 1865 as a monument to newly unified Italy, the Galleria introduced iron-and-glass arcade architecture to Milan. Tragically, Mengoni fell to his death from its scaffolding days before the 1877 inauguration.",
    culturalNote:
      "Look up at the four mosaic lunettes representing continents, and notice the brass floor mosaics beneath the octagon — the Milanese call this piazza 'il salotto di Milano'.",
    bestTime: "Blue hour when the iron dome glows warm",
    wikiTitle: "Galleria Vittorio Emanuele II",
    source: "curated",
  },
  {
    id: "san-bernardino-alle-ossa",
    name: "San Bernardino alle Ossa",
    category: "hidden",
    neighborhood: "Centro Storico",
    lat: 45.4627,
    lng: 9.1956,
    shortBrief: "An understated church hiding a baroque ossuary lined with human bones.",
    history:
      "In 1210, when the nearby hospital cemetery ran out of space, a separate chamber was built to house bones. Rebuilt in the 17th and 18th centuries, the chapel walls are arranged in geometric baroque patterns under a striking Sebastiano Ricci ceiling fresco.",
    culturalNote:
      "Step inside the small side corridor immediately on the right as you enter; it's quiet, free, and almost always uncrowded.",
    bestTime: "Weekday late morning",
    wikiTitle: "San Bernardino alle Ossa",
    source: "curated",
  },
  {
    id: "villa-necchi-campiglio",
    name: "Villa Necchi Campiglio",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.4682,
    lng: 9.2016,
    shortBrief: "A 1930s Rationalist villa frozen in time behind a hidden garden wall.",
    history:
      "Built between 1932 and 1935 by architect Piero Portaluppi for the industrialist Necchi sisters, the villa features Milan's first private heated swimming pool, secret sliding doors, and a calm walled lawn just blocks from Via Montenapoleone.",
    culturalNote:
      "Even if you skip the interior tour, the garden café makes a quiet pause from the city traffic.",
    bestTime: "Mid-morning",
    wikiTitle: "Villa Necchi Campiglio",
    source: "curated",
  },
  {
    id: "pasticceria-marchesi-montenapoleone",
    name: "Pasticceria Marchesi (Via Santa Maria alla Porta)",
    category: "food",
    neighborhood: "5 Vie & Sant'Ambrogio",
    lat: 45.4651,
    lng: 9.1803,
    shortBrief: "Historic 1824 Milanese pastry house still serving at its original wood counter.",
    history:
      "Founded in 1824 inside an 18th-century palazzo, Marchesi helped define Milan's standing-espresso and panettone culture long before modern fashion houses took notice.",
    culturalNote:
      "Order an espresso and a cannoncino at the bar — standing at the counter is the classic Milanese morning ritual.",
    address: "Via Santa Maria alla Porta 11/a",
    bestTime: "8:00–10:00",
    source: "curated",
  },
  {
    id: "camparino-in-galleria",
    name: "Camparino in Galleria",
    category: "food",
    neighborhood: "Centro Storico",
    lat: 45.4648,
    lng: 9.1897,
    shortBrief: "Birthplace of the Milanese aperitivo ritual since 1915.",
    history:
      "Opened by Davide Campari in 1915 directly opposite the Duomo, its Art Nouveau mosaics and seltzer-on-tap marble bar turned bitter aperitifs into Milan's defining early-evening ceremony.",
    culturalNote:
      "Stand at the ground-floor Bar di Passo for a Campari Seltz served from the century-old refrigerated fountain.",
    address: "Piazza del Duomo 21",
    bestTime: "17:30–19:00",
    wikiTitle: "Caffè Camparino",
    source: "curated",
  },
  {
    id: "luini-panzerotti",
    name: "Luini Panzerotti",
    category: "food",
    neighborhood: "Centro Storico",
    lat: 45.4666,
    lng: 9.1912,
    shortBrief: "Puglian fried dough pockets adopted as Milan's favorite quick lunch.",
    history:
      "In 1949, Giuseppina Luini moved north from Puglia and opened a small bakery off the Duomo selling panzerotti stuffed with tomato and mozzarella. It quickly became an institution for students, office workers, and couriers.",
    culturalNote:
      "Expect a short line that moves very fast; grab one classic fried tomato-mozzarella and eat it walking toward Piazza della Scala.",
    address: "Via Santa Radegonda 16",
    bestTime: "11:45 before the lunch rush",
    source: "curated",
  },

  // --- Brera ---
  {
    id: "pinacoteca-di-brera",
    name: "Pinacoteca di Brera",
    category: "museums",
    neighborhood: "Brera",
    lat: 45.47224,
    lng: 9.18841,
    shortBrief: "Masterpieces of northern Italian Renaissance painting in a former Jesuit college.",
    history:
      "Assembled under Napoleon as a national teaching gallery for the Brera Academy of Fine Arts, the collection brings together Mantegna's foreshortened 'Lamentation of Christ', Raphael's 'Marriage of the Virgin', and Caravaggio's 'Supper at Emmaus'.",
    culturalNote:
      "Spend ten quiet minutes in the central neoclassical courtyard with Canova's bronze statue of Napoleon before heading upstairs.",
    address: "Via Brera 28",
    bestTime: "Thursday late afternoon",
    wikiTitle: "Pinacoteca di Brera",
    source: "curated",
  },
  {
    id: "orto-botanico-brera",
    name: "Orto Botanico di Brera",
    category: "parks",
    neighborhood: "Brera",
    lat: 45.4728,
    lng: 9.1874,
    shortBrief: "An 18th-century university botanical garden tucked behind Palazzo Brera.",
    history:
      "Established in 1775 under Empress Maria Theresa of Austria to train pharmacists and botanists, the walled garden preserves historic ginkgo biloba trees, stone water basins, and medicinal herb beds.",
    culturalNote:
      "Enter directly through the corridor at the back of the Brera courtyard — most passersby never realize a forest sits behind the palazzo walls.",
    address: "Via Brera 28",
    bestTime: "Late afternoon light",
    wikiTitle: "Orto Botanico di Brera",
    source: "curated",
  },
  {
    id: "bar-jamaica",
    name: "Bar Jamaica",
    category: "food",
    neighborhood: "Brera",
    lat: 45.4723,
    lng: 9.1871,
    shortBrief: "Milan's legendary artists' café since 1911.",
    history:
      "For decades, painters, poets, and photographers from the neighboring academy gathered here — including Lucio Fontana and Piero Manzoni — sketching on napkins and trading canvases for espresso.",
    culturalNote:
      "Skip the dinner hype and come for an early Negroni Sbagliato at the outdoor pavement tables.",
    address: "Via Brera 32",
    bestTime: "18:00",
    source: "curated",
  },
  {
    id: "trattoria-torre-di-pisa",
    name: "Trattoria Torre di Pisa",
    category: "food",
    neighborhood: "Brera",
    lat: 45.4714,
    lng: 9.1842,
    shortBrief: "Classic, wood-paneled Brera trattoria loved by locals since 1959.",
    history:
      "Opened by Tuscan transplants who made Brera home, it retains white tablecloths, brisk waiter banter, and a loyal neighborhood crowd.",
    culturalNote:
      "Book ahead on weekends; their simple seasonal pastas and Tuscan classics reflect how Brera ate before the boutiques arrived.",
    address: "Via Fiori Chiari 21/5",
    bestTime: "19:30 first seating",
    source: "curated",
  },

  // --- Navigli ---
  {
    id: "vicolo-dei-lavandai",
    name: "Vicolo dei Lavandai",
    category: "hidden",
    neighborhood: "Navigli",
    lat: 45.4519,
    lng: 9.1743,
    shortBrief: "Preserved 18th-century stone wash-alley running alongside the Naviglio Grande.",
    history:
      "Named after the men of the Confraternita dei Lavandai who scrubbed Milan's laundry over stone troughs fed by canal water, the alley stayed in active use well into the mid-20th century.",
    culturalNote:
      "Stop by the wooden shed at the top of the stones where soap and scrubbing boards used to be stored.",
    address: "Alzaia Naviglio Grande 14",
    bestTime: "Early morning before the café chairs go out",
    wikiTitle: "Naviglio Grande",
    source: "curated",
  },
  {
    id: "al-pont-de-ferr",
    name: "Al Pont de Ferr",
    category: "food",
    neighborhood: "Navigli",
    lat: 45.4514,
    lng: 9.1718,
    shortBrief: "Canal-side osteria that helped modernize Milanese dining.",
    history:
      "Sitting beside the historic iron footbridge over Naviglio Grande, this long-running dining room blended old Lombard tavern warmth with a sharp wine cellar and inventive seasonal dishes.",
    culturalNote:
      "Ask the staff about wines from small Lombard hills like Oltrepò Pavese or Valtellina.",
    address: "Ripa di Porta Ticinese 55",
    bestTime: "Evening along the canal",
    source: "curated",
  },
  {
    id: "colonne-di-san-lorenzo",
    name: "Colonne di San Lorenzo",
    category: "history",
    neighborhood: "Navigli",
    lat: 45.45823,
    lng: 9.18104,
    shortBrief: "Sixteen standing Roman marble columns framing an ancient basilica square.",
    history:
      "Likely salvaged in the 4th century from a destroyed Roman temple or bathhouse, the Corinthian columns mark one of Milan's rarest intact links to its era as Mediolanum, capital of the Western Roman Empire.",
    culturalNote:
      "Behind the basilica, Parco delle Basiliche connects San Lorenzo to Sant'Eustorgio along a leafy path.",
    bestTime: "Dusk when the square fills with conversation",
    wikiTitle: "Colonne di San Lorenzo",
    source: "curated",
  },
  {
    id: "mag-cafe-navigli",
    name: "MAG Café",
    category: "food",
    neighborhood: "Navigli",
    lat: 45.4516,
    lng: 9.1729,
    shortBrief: "Intimate, travel-themed cocktail bar overlooking the Naviglio Grande.",
    history:
      "Part of the neighborhood's craft cocktail revival, MAG pairs vintage suitcases and dim brass lighting with rotating seasonal drink menus printed like small travel journals.",
    culturalNote:
      "Arrive before 19:00 if you want a seat facing the water; otherwise lean along the stone quay with your glass.",
    address: "Ripa di Porta Ticinese 43",
    bestTime: "18:00–20:00",
    source: "curated",
  },

  // --- 5 Vie & Sant'Ambrogio ---
  {
    id: "basilica-di-sant-ambrogio",
    name: "Basilica di Sant'Ambrogio",
    category: "history",
    neighborhood: "5 Vie & Sant'Ambrogio",
    lat: 45.46238,
    lng: 9.17585,
    shortBrief: "Milan's spiritual heart and a masterpiece of Lombard Romanesque brick.",
    history:
      "Originally consecrated by Saint Ambrose in 379 AD, the current ochre-brick basilica and its sweeping colonnaded atrium rose in the late 11th century, setting the blueprint for Romanesque churches across northern Italy.",
    culturalNote:
      "Notice the two asymmetrical bell towers: the shorter Monks' Tower (9th century) and the taller Canons' Tower (12th century). Inside, don't miss the golden Carolingian altar.",
    address: "Piazza Sant'Ambrogio 15",
    bestTime: "Morning light inside the atrium",
    wikiTitle: "Basilica of Sant'Ambrogio",
    source: "curated",
  },
  {
    id: "san-maurizio-monastero-maggiore",
    name: "San Maurizio al Monastero Maggiore",
    category: "art",
    neighborhood: "5 Vie & Sant'Ambrogio",
    lat: 45.46541,
    lng: 9.17896,
    shortBrief: "Often called Milan's Sistine Chapel — an unassuming door hiding vivid frescoes.",
    history:
      "Built in 1503 for Benedictine nuns of the noble Monastero Maggiore, the church is divided into two halves: one for the public and an inner choir for the cloistered nuns, every inch painted by Bernardino Luini and his school.",
    culturalNote:
      "Walk through the central partition wall to see the cloistered nuns' choir — the blue skies and biblical scenes look astonishingly fresh.",
    address: "Corso Magenta 15",
    bestTime: "Weekday midday",
    wikiTitle: "San Maurizio al Monastero Maggiore",
    source: "curated",
  },
  {
    id: "santa-maria-delle-grazie",
    name: "Santa Maria delle Grazie",
    category: "art",
    neighborhood: "5 Vie & Sant'Ambrogio",
    lat: 45.46671,
    lng: 9.16962,
    shortBrief: "Bramante's luminous Renaissance tribune and home of Da Vinci's Last Supper.",
    history:
      "Completed in the late 15th century under Duke Ludovico Sforza, the convent refectory houses Leonardo da Vinci's experimental mural 'The Last Supper' (1495–1498). Even without a refectory ticket, Bramante's brick-and-terracotta dome and quiet cloister are free to visit.",
    culturalNote:
      "Tickets for The Last Supper sell out weeks ahead, so plan early — but walk into the church cloister anyway for one of Milan's calmest Renaissance spaces.",
    address: "Piazza di Santa Maria delle Grazie",
    bestTime: "Late afternoon",
    wikiTitle: "Santa Maria delle Grazie, Milan",
    source: "curated",
  },
  {
    id: "piazza-dei-mercanti",
    name: "Piazza dei Mercanti",
    category: "hidden",
    neighborhood: "Centro Storico",
    lat: 45.46463,
    lng: 9.18769,
    shortBrief: "A tucked-away medieval civic square two steps from Piazza del Duomo.",
    history:
      "From the 13th century, this enclosed courtyard served as Milan's political and commercial heart, anchored by the arched Palazzo della Ragione and the Loggia degli Osii where public decrees were read.",
    culturalNote:
      "Test the famous whisper acoustics beneath the stone arches of the Palazzo della Ragione — stand at opposite diagonal pillars and speak softly.",
    bestTime: "Early evening",
    wikiTitle: "Piazza dei Mercanti, Milan",
    source: "curated",
  },

  // --- Porta Venezia ---
  {
    id: "giardini-indro-montanelli",
    name: "Giardini Pubblici Indro Montanelli",
    category: "parks",
    neighborhood: "Porta Venezia",
    lat: 45.4733,
    lng: 9.2007,
    shortBrief: "Milan's oldest public park, designed in 1784 with shaded alleys and ponds.",
    history:
      "Opened in the late 18th century on former convent grounds, the park became a stage for Milanese civic life, now framing the Natural History Museum, Planetarium, and neoclassical Palazzo Dugnani.",
    culturalNote:
      "Enter from Via Palestro to combine the park with a glimpse of Villa Reale's serene lakeside garden next door.",
    bestTime: "Sunday morning stroll",
    wikiTitle: "Giardini Pubblici Indro Montanelli",
    source: "curated",
  },
  {
    id: "casa-galimberti",
    name: "Casa Galimberti",
    category: "hidden",
    neighborhood: "Porta Venezia",
    lat: 45.4754,
    lng: 9.2063,
    shortBrief: "A jaw-dropping explosion of ceramic tiles and Art Nouveau wrought iron.",
    history:
      "Built between 1903 and 1905 by Giovanni Battista Bossi, Casa Galimberti stands out as one of Italy's finest surviving Stile Liberty apartment buildings, covered in hand-painted ceramic figures and floral ironwork.",
    culturalNote:
      "Stand across Via Malpighi to catch the full facade in morning sunlight — no ticket required.",
    address: "Via Marcello Malpighi 3",
    bestTime: "Morning sun",
    wikiTitle: "Casa Galimberti",
    source: "curated",
  },
  {
    id: "bar-basso",
    name: "Bar Basso",
    category: "food",
    neighborhood: "Porta Venezia",
    lat: 45.4758,
    lng: 9.2179,
    shortBrief: "Where the Negroni Sbagliato was accidentally invented.",
    history:
      "Legend holds that in the early 1970s bartender Mirko Stocchetto reached for prosecco instead of gin while mixing a Negroni — creating the lighter, sparkling 'Sbagliato' ('mistaken') Negroni now ordered across the world.",
    culturalNote:
      "The drinks arrive in oversized hand-cut glasses with a giant cube of ice; it turns into a joyful street gathering during Milan Design Week.",
    address: "Via Plinio 39",
    bestTime: "18:30–20:30",
    source: "curated",
  },
  {
    id: "trattoria-trippa",
    name: "Trippa",
    category: "food",
    neighborhood: "Porta Venezia",
    lat: 45.4519,
    lng: 9.2096,
    shortBrief: "A soulful modern trattoria celebrating humble Italian ingredients.",
    history:
      "Chefs Diego Rossi and Pietro Caroli transformed a vintage Porta Romana/Porta Venezia neighborhood bar into one of Milan's most respected modern trattorias — rooted in offal, heritage vegetables, and honest stock cooking.",
    culturalNote:
      "Menu changes daily on a blackboard; reserve well in advance if you want a table.",
    address: "Via Giorgio Vasari 1",
    bestTime: "Dinner (reserve ahead)",
    source: "curated",
  },

  // --- Isola ---
  {
    id: "bosco-verticale",
    name: "Bosco Verticale",
    category: "art",
    neighborhood: "Isola",
    lat: 45.4857,
    lng: 9.19,
    shortBrief: "Two residential towers wrapped in hundreds of living trees and shrubs.",
    history:
      "Completed in 2014 by Boeri Studio, the Vertical Forest reshaped Milan's post-industrial Porta Nuova skyline by turning structural balconies into urban habitats that shelter birds and filter city air.",
    culturalNote:
      "View it from the center of Biblioteca degli Alberi park so you can watch the towers' foliage change with the seasons.",
    bestTime: "Late afternoon",
    wikiTitle: "Bosco Verticale",
    source: "curated",
  },
  {
    id: "frida-isola",
    name: "Frida",
    category: "food",
    neighborhood: "Isola",
    lat: 45.4883,
    lng: 9.1886,
    shortBrief: "Beloved courtyard bar reflecting Isola's relaxed, unpolished neighborhood spirit.",
    history:
      "Housed in a former workshop courtyard along Via Pollaiuolo, Frida became a cornerstone of Isola's creative revival before the glass towers rose next door.",
    culturalNote:
      "Follow the narrow entrance straight back to the leafy brick courtyard — ideal for a slow drink with locals.",
    address: "Via Antonio Pollaiuolo 3",
    bestTime: "18:30",
    source: "curated",
  },
  {
    id: "pasticceria-cova-or-pavie",
    name: "Pasticceria Sissi",
    category: "food",
    neighborhood: "Porta Venezia",
    lat: 45.4694,
    lng: 9.2127,
    shortBrief: "Neighborhood bakery famous for warm croissants filled to order.",
    history:
      "Long favored by Piazza Risorgimento regulars, Sissi bakes through the morning and pipes custard, pistachio, or jam straight into flaky brioche when you point at them.",
    culturalNote:
      "Grab a seat in the small tiled courtyard garden if the counter is full.",
    address: "Piazza Risorgimento 6",
    bestTime: "8:30–10:30",
    source: "curated",
  },

  // --- Additional verified Milan Museums, Art & Design & Parks ---
  {
    id: "castello-sforzesco",
    name: "Castello Sforzesco",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.47030,
    lng: 9.17809,
    shortBrief: "Renaissance citadel of the Sforza dukes housing seven civic museums.",
    history:
      "Originally built as a 14th-century Visconti fortress, the castle was rebuilt by Francesco Sforza in the 1450s with help from Leonardo da Vinci and Bramante. Today its sprawling courtyards are free to walk through and host collections including Michelangelo's final sculpture, the Rondanini Pietà.",
    culturalNote:
      "Walk straight through the central Filarete Tower archway toward Parco Sempione for the calmest afternoon stroll.",
    address: "Piazza Castello",
    bestTime: "Late afternoon",
    wikiTitle: "Sforza Castle",
    source: "curated",
  },
  {
    id: "parco-sempione",
    name: "Parco Sempione",
    category: "parks",
    neighborhood: "Centro Storico",
    lat: 45.4722,
    lng: 9.1726,
    shortBrief: "Milan's grand central park stretching from Castello Sforzesco to Arco della Pace.",
    history:
      "Laid out in the 1890s in the English landscape style on the castle's former military parade grounds, Parco Sempione links the historic fortress to the neoclassical Arch of Peace.",
    culturalNote:
      "Follow the curving paths to the iron Ponte delle Sirenette bridge for a quiet look over the duck pond.",
    bestTime: "Morning jog or golden hour",
    wikiTitle: "Parco Sempione",
    source: "curated",
  },
  {
    id: "museo-del-novecento",
    name: "Museo del Novecento",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.46339,
    lng: 9.19023,
    shortBrief: "20th-century Italian art inside the Palazzo dell'Arengario overlooking the Duomo.",
    history:
      "Opened in 2010 inside a 1930s Rationalist palazzo, the museum traces Italian modernism from Futurism and Boccioni to Lucio Fontana's slashed canvases.",
    culturalNote:
      "The spiral ramp winds up to a giant window framed directly across from the Duomo facade.",
    address: "Piazza del Duomo 8",
    bestTime: "Late afternoon",
    wikiTitle: "Museo del Novecento",
    source: "curated",
  },
  {
    id: "triennale-milano",
    name: "Triennale Milano",
    category: "art",
    neighborhood: "Centro Storico",
    lat: 45.4721,
    lng: 9.1737,
    shortBrief: "Italy's premier design, architecture, and contemporary art museum.",
    history:
      "Housed in Giovanni Muzio's 1933 Palazzo dell'Arte on the edge of Parco Sempione, Triennale anchors Milan's global design culture and preserves the Italian Design Museum.",
    culturalNote:
      "Even between exhibitions, the shaded terrace overlooking Parco Sempione is worth a stop.",
    address: "Viale Emilio Alemagna 6",
    bestTime: "Midday",
    wikiTitle: "Triennale di Milano",
    source: "curated",
  },
  {
    id: "fondazione-prada",
    name: "Fondazione Prada",
    category: "art",
    neighborhood: "Porta Romana",
    lat: 45.4437,
    lng: 9.2051,
    shortBrief: "Contemporary art campus inside a transformed 1910 gin distillery.",
    history:
      "Reimagined by Rem Koolhaas's OMA studio, the complex pairs raw industrial warehouses with a 24-karat gold-leaf Haunted House tower and Bar Luce, designed by film director Wes Anderson.",
    culturalNote:
      "Drop into Bar Luce for a nostalgic 1950s Milanese café experience designed around classic pinball machines and pastel terrazzo.",
    address: "Largo Isarco 2",
    bestTime: "Weekday afternoon",
    wikiTitle: "Fondazione Prada",
    source: "curated",
  },
  {
    id: "mudec-milano",
    name: "MUDEC — Museum of Cultures",
    category: "museums",
    neighborhood: "Navigli",
    lat: 45.4517,
    lng: 9.1613,
    shortBrief: "World cultures and major touring art exhibitions in a former industrial steelworks.",
    history:
      "Designed by David Chipperfield inside the former Ansaldo factory district, MUDEC centers on a flowing, cloud-like glass atrium surrounded by ethnographic and contemporary galleries.",
    culturalNote:
      "The ground-floor atrium and bookshop are open to enter freely even without an exhibition ticket.",
    address: "Via Tortona 56",
    bestTime: "Afternoon",
    wikiTitle: "Museo delle Culture",
    source: "curated",
  },
  {
    id: "pinacoteca-ambrosiana",
    name: "Pinacoteca Ambrosiana",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.4634,
    lng: 9.1858,
    shortBrief: "Historic 1618 gallery housing Caravaggio, Raphael, and Leonardo's Codex Atlanticus.",
    history:
      "Founded by Cardinal Federico Borromeo alongside one of Europe's first public libraries, the Ambrosiana holds Raphael's cartoon for 'The School of Athens' and Leonardo da Vinci's notebooks.",
    culturalNote:
      "Pair it with a quiet walk around the corner to Piazza degli Affari and Piazza dei Mercanti.",
    address: "Piazza Pio XI 2",
    bestTime: "Morning",
    wikiTitle: "Biblioteca Ambrosiana",
    source: "curated",
  },
  {
    id: "museo-poldi-pezzoli",
    name: "Museo Poldi Pezzoli",
    category: "museums",
    neighborhood: "Brera",
    lat: 45.4686,
    lng: 9.1918,
    shortBrief: "An intimate aristocratic house museum filled with Renaissance gems and armor.",
    history:
      "Bequeathed to the city in 1881 by collector Gian Giacomo Poldi Pezzoli, the palazzo preserves period rooms displaying Pollaiuolo's 'Portrait of a Woman', Botticelli, and Bellini.",
    culturalNote:
      "Much quieter than Brera or the Duomo — ideal for unhurried viewing.",
    address: "Via Alessandro Manzoni 12",
    bestTime: "Weekday morning",
    wikiTitle: "Museo Poldi Pezzoli",
    source: "curated",
  },
  {
    id: "gallerie-d-italia",
    name: "Gallerie d'Italia — Piazza Scala",
    category: "art",
    neighborhood: "Centro Storico",
    lat: 45.4676,
    lng: 9.1897,
    shortBrief: "19th- and 20th-century Lombard art inside historic banking palazzi.",
    history:
      "Spanning the neoclassical Palazzo Anguissola and former Banca Commerciale Italiana vaults, the museum showcases Canova, Hayez, Boccioni, and Italian postwar masters.",
    culturalNote:
      "Walk through the inner garden courtyard connecting Via Manzoni to Piazza della Scala.",
    address: "Piazza della Scala 6",
    bestTime: "Late afternoon",
    wikiTitle: "Gallerie d'Italia",
    source: "curated",
  },
  {
    id: "biblioteca-degli-alberi",
    name: "BAM — Biblioteca degli Alberi",
    category: "parks",
    neighborhood: "Isola",
    lat: 45.4847,
    lng: 9.1917,
    shortBrief: "Contemporary botanical park linking Porta Nuova's towers to Isola.",
    history:
      "Opened in 2018 by Dutch landscape architect Petra Blaisse, this open, fence-free park weaves circular tree groves, wildflower meadows, and linear walking paths between skyscrapers.",
    culturalNote:
      "Bring a coffee from Isola and watch sunset reflect off the Bosco Verticale towers.",
    address: "Via Gaetano de Castilla 28",
    bestTime: "Sunset",
    wikiTitle: "Biblioteca degli Alberi",
    source: "curated",
  },
  {
    id: "gam-villa-reale",
    name: "GAM — Galleria d'Arte Moderna",
    category: "museums",
    neighborhood: "Porta Venezia",
    lat: 45.4724,
    lng: 9.1996,
    shortBrief: "19th-century sculpture and painting inside Napoleon's former Milan villa.",
    history:
      "Set in the neoclassical Villa Reale, the museum displays Canova, Segantini, Pellizza da Volpedo's 'The Fourth Estate', and works by Van Gogh, Picasso, and Modigliani.",
    culturalNote:
      "The villa's private English garden out back is one of Milan's most serene green pockets.",
    address: "Via Palestro 16",
    bestTime: "Morning",
    wikiTitle: "Villa Reale, Milan",
    source: "curated",
  },
  {
    id: "scienza-e-tecnologia",
    name: "Museo Nazionale Scienza e Tecnologia",
    category: "museums",
    neighborhood: "5 Vie & Sant'Ambrogio",
    lat: 45.4628,
    lng: 9.1707,
    shortBrief: "Italy's largest science museum inside a 16th-century Benedictine monastery.",
    history:
      "Housed in the cloisters of San Vittore al Corpo since 1953, the museum spans wooden models of Leonardo da Vinci's inventions, historic steam locomotives, and a full submarine in the courtyard.",
    culturalNote:
      "Give yourself at least two hours — the Leonardo galleries and rail pavilion are highlights.",
    address: "Via San Vittore 21",
    bestTime: "Morning",
    wikiTitle: "Museo Nazionale Scienza e Tecnologia Leonardo da Vinci",
    source: "curated",
  },
  {
    id: "palazzo-reale-milano",
    name: "Palazzo Reale",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.46290,
    lng: 9.19087,
    shortBrief: "Milan's former royal palace, now a landmark exhibition venue beside the Duomo.",
    history:
      "Home to Milan's rulers from the Middle Ages through the Habsburgs and Napoleon, Palazzo Reale hosts major international art retrospectives across its neoclassical halls.",
    culturalNote:
      "Check the ground-floor courtyard — even without a ticket it gives one of the calmest views back toward the Duomo spires.",
    address: "Piazza del Duomo 12",
    bestTime: "Weekday morning",
    wikiTitle: "Royal Palace of Milan",
    source: "curated",
  },
  {
    id: "grande-museo-del-duomo",
    name: "Grande Museo del Duomo",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.4634,
    lng: 9.192,
    shortBrief: "Original medieval sculptures, stained glass, and wooden cathedral models.",
    history:
      "Housed inside the ground floor of Palazzo Reale, the museum tells the 600-year engineering story behind building the Duomo from Alpine Candoglia marble.",
    culturalNote:
      "Combined Duomo tickets often include entry here — worth 45 quiet minutes before heading onto the rooftops.",
    address: "Piazza del Duomo 12",
    bestTime: "Late morning",
    wikiTitle: "Museo del Duomo di Milano",
    source: "curated",
  },
  {
    id: "museo-teatrale-alla-scala",
    name: "Museo Teatrale alla Scala",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.4673,
    lng: 9.1893,
    shortBrief: "Opera memorabilia, composers' manuscripts, and a look inside La Scala's red boxes.",
    history:
      "Opened in 1913 beside the world-famous 1778 opera house, the museum preserves Verdi and Puccini artifacts, historic costumes, and portraits of legendary conductors.",
    culturalNote:
      "If no rehearsal is underway, step into the gallery's third-tier box for a direct view of the chandeliered auditorium.",
    address: "Largo Antonio Ghiringhelli 1",
    bestTime: "Morning",
    wikiTitle: "Museo Teatrale alla Scala",
    source: "curated",
  },
  {
    id: "casa-degli-omenoni",
    name: "Casa degli Omenoni",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.46737,
    lng: 9.19182,
    shortBrief: "16th-century Mannerist palazzo guarded by eight colossal carved stone figures.",
    history:
      "Built around 1565 by imperial sculptor Leone Leoni as his personal residence and studio, the facade is famous for its eight monumental 'omenoni' ('big men') carved by Antonio Abondio representing defeated tribes.",
    culturalNote:
      "Stand across narrow Via degli Omenoni to take in the full rhythm of the carved figures and classical cornice.",
    address: "Via degli Omenoni 3",
    bestTime: "Late morning light",
    wikiTitle: "Casa degli Omenoni",
    source: "curated",
  },
  {
    id: "palazzo-belgioioso",
    name: "Palazzo Belgioioso",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.46770,
    lng: 9.19252,
    shortBrief: "Piermarini's grand 18th-century neoclassical palazzo framing Piazza Belgioioso.",
    history:
      "Designed by Giuseppe Piermarini (the architect of Teatro alla Scala) between 1772 and 1781, Palazzo Belgioioso became a model for Milanese Enlightenment architecture.",
    culturalNote:
      "Pair this quiet piazza with Via degli Omenoni and Casa Manzoni just steps apart.",
    address: "Piazza Belgioioso 2",
    bestTime: "Anytime — always quiet",
    wikiTitle: "Palazzo Belgioioso",
    source: "curated",
  },
  {
    id: "chiesa-di-san-fedele",
    name: "Chiesa di San Fedele",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.46671,
    lng: 9.19150,
    shortBrief: "16th-century Jesuit church treasured for its acoustics and serene nave.",
    history:
      "Commissioned in 1569 by Cardinal Carlo Borromeo and designed by Pellegrino Tibaldi, the church became the parish of writer Alessandro Manzoni and later inspired Counter-Reformation architecture across Italy.",
    culturalNote:
      "Step inside for a peaceful break just two minutes behind the Duomo and Galleria.",
    address: "Piazza San Fedele 4",
    bestTime: "Morning or early afternoon",
    wikiTitle: "San Fedele, Milan",
    source: "curated",
  },
  {
    id: "casa-manzoni",
    name: "Casa Manzoni",
    category: "museums",
    neighborhood: "Centro Storico",
    lat: 45.46781,
    lng: 9.19208,
    shortBrief: "Historic townhouse museum where novelist Alessandro Manzoni wrote 'The Betrothed'.",
    history:
      "Manzoni lived here from 1814 until his death in 1873, turning the terracotta-clad palazzo off Piazza Belgioioso into a salon for Milanese writers and thinkers of the Risorgimento.",
    culturalNote:
      "Peek into the quiet courtyard and original study desk kept as it stood in the 19th century.",
    address: "Via Gerolamo Morone 1",
    bestTime: "Weekday afternoon",
    wikiTitle: "Casa Manzoni",
    source: "curated",
  },
  // --- Expanded Milan Art & Design ---
  {
    id: "adi-design-museum",
    name: "ADI Design Museum",
    category: "art",
    neighborhood: "Isola",
    lat: 45.48195,
    lng: 9.17638,
    shortBrief: "Home of the historic Compasso d'Oro collection celebrating Italian industrial design.",
    history:
      "Opened in 2021 inside a restored 1930s tram depot near Piazza Compasso d'Oro, the museum preserves over 2,300 iconic everyday objects from Olivetti typewriters to Vespa scooters.",
    culturalNote:
      "Look for the chronological wall showing how post-war Italian engineers turned industrial constraints into timeless forms.",
    address: "Piazza Compasso d'Oro 1",
    bestTime: "Weekday afternoon",
    wikiTitle: "ADI Design Museum",
    source: "curated",
  },
  {
    id: "pirelli-hangarbicocca",
    name: "Pirelli HangarBicocca",
    category: "art",
    neighborhood: "Bicocca",
    lat: 45.52056,
    lng: 9.21944,
    shortBrief: "Monumental contemporary art inside a former Pirelli locomotive factory — always free.",
    history:
      "Converted in 2004 from a 1900s industrial plant in northern Milan, its soaring concrete naves host Anselm Kiefer's permanent seven-tower installation 'The Seven Heavenly Palaces'.",
    culturalNote:
      "Admission is permanently free — take the M5 metro to Ponale and give yourself at least an hour.",
    address: "Via Chiese 2",
    bestTime: "Late afternoon",
    wikiTitle: "Pirelli HangarBicocca",
    source: "curated",
  },
  {
    id: "pac-milano",
    name: "PAC — Padiglione d'Arte Contemporanea",
    category: "art",
    neighborhood: "Porta Venezia",
    lat: 45.47202,
    lng: 9.20013,
    shortBrief: "Light-filled contemporary art pavilion designed by Ignazio Gardella.",
    history:
      "Built in 1954 on the grounds of the bombed former stables of Villa Reale, PAC has long been Milan's flagship space for bold solo exhibitions of Italian and international artists.",
    culturalNote:
      "Step across the garden wall afterward into Villa Reale's quiet park.",
    address: "Via Palestro 14",
    bestTime: "Midday",
    wikiTitle: "Padiglione d'Arte Contemporanea",
    source: "curated",
  },
  {
    id: "casa-boschi-di-stefano",
    name: "Casa Museo Boschi Di Stefano",
    category: "art",
    neighborhood: "Porta Venezia",
    lat: 45.47779,
    lng: 9.21023,
    shortBrief: "A 1930s modernist apartment packed floor-to-ceiling with Italian 20th-century art.",
    history:
      "Inside an architectural gem by Piero Portaluppi, collectors Antonio Boschi and Marieda Di Stefano lived surrounded by over 300 works by Fontana, De Chirico, Morandi, and Sironi.",
    culturalNote:
      "Free entry and rarely crowded — feels like being invited into a Milanese collector's private home.",
    address: "Via Giorgio Jan 15",
    bestTime: "Afternoon",
    wikiTitle: "Casa Museo Boschi Di Stefano",
    source: "curated",
  },
  {
    id: "fondazione-castiglioni",
    name: "Fondazione Achille Castiglioni",
    category: "art",
    neighborhood: "Centro Storico",
    lat: 45.46949,
    lng: 9.18035,
    shortBrief: "The untouched working studio of Italy's legendary industrial design master.",
    history:
      "For forty years Achille Castiglioni prototyped the Arco lamp, Mezzadro tractor stool, and dozens of design icons in these rooms overlooking Piazza Castello.",
    culturalNote:
      "Tours run by appointment and are often led with witty stories from people who worked directly beside him.",
    address: "Piazza Castello 27",
    bestTime: "Book a morning tour",
    wikiTitle: "Achille Castiglioni",
    source: "curated",
  },
  {
    id: "rossana-orlandi",
    name: "Galleria Rossana Orlandi",
    category: "art",
    neighborhood: "Magenta",
    lat: 45.46591,
    lng: 9.16705,
    shortBrief: "Labyrinthine design gallery inside a former tie factory in quiet Magenta.",
    history:
      "Founded by visionary talent scout Rossana Orlandi in 2002, its ivy-covered courtyards and brick workshops launched generations of experimental furniture and collectible design.",
    culturalNote:
      "Free to browse year-round — check the rear courtyard garden for sculptural outdoor pieces.",
    address: "Via Matteo Bandello 14",
    bestTime: "Afternoon",
    source: "curated",
  },
  {
    id: "nilufar-gallery",
    name: "Nilufar Gallery",
    category: "art",
    neighborhood: "Brera",
    lat: 45.47015,
    lng: 9.19421,
    shortBrief: "Iconic collectible design gallery bridging vintage carpets and avant-garde furniture.",
    history:
      "Curated by Nina Yashar on Via della Spiga, Nilufar blends mid-century Italian masters like Gio Ponti and Carlo Mollino with bold contemporary editions.",
    culturalNote:
      "Even as a casual walk-through, it's a masterclass in Milanese interior composition.",
    address: "Via della Spiga 32",
    bestTime: "Weekday afternoon",
    source: "curated",
  },
  {
    id: "fabbrica-del-vapore",
    name: "Fabbrica del Vapore",
    category: "art",
    neighborhood: "Sarpi",
    lat: 45.48136,
    lng: 9.17311,
    shortBrief: "Historic 1899 tram-car factory reborn as an open creative and exhibition hub.",
    history:
      "Once the Carminati & Toselli industrial works, this sprawling brick complex now houses independent studios, youth collectives, installations, and seasonal markets.",
    culturalNote:
      "Pair it with a wander down nearby Via Paolo Sarpi for Milan's vibrant Chinatown street food.",
    address: "Via Giulio Cesare Procaccini 4",
    bestTime: "Weekend afternoon",
    wikiTitle: "Fabbrica del Vapore",
    source: "curated",
  },
  {
    id: "base-milano",
    name: "BASE Milano",
    category: "art",
    neighborhood: "Navigli",
    lat: 45.45193,
    lng: 9.16364,
    shortBrief: "Former steelworks turned cultural center for design, music, and creative work.",
    history:
      "Occupying part of the historic ex-Ansaldo industrial complex in Tortona, BASE anchors Milan Design Week and hosts exhibitions, film nights, and workshops year-round.",
    culturalNote:
      "Stop inside the sunlit courtyard café even when no exhibition is on.",
    address: "Via Bergognone 34",
    bestTime: "Late afternoon",
    source: "curated",
  },
  {
    id: "fondazione-luigi-rovati",
    name: "Fondazione Luigi Rovati",
    category: "art",
    neighborhood: "Porta Venezia",
    lat: 45.47189,
    lng: 9.20288,
    shortBrief: "Etruscan antiquities displayed beneath futuristic underground limestone domes.",
    history:
      "Reimagined by Mario Cucinella Architects beneath a historic Corso Venezia palazzo, the museum pairs ancient artifacts with works by Picasso, Rothko, and Lucio Fontana.",
    culturalNote:
      "Don't miss the tranquil walled garden at the back of the palazzo.",
    address: "Corso Venezia 52",
    bestTime: "Morning",
    source: "curated",
  },
  {
    id: "teatro-alla-scala",
    name: "Teatro alla Scala",
    category: "art",
    neighborhood: "Centro Storico",
    lat: 45.46736,
    lng: 9.18963,
    shortBrief: "One of the world's most celebrated opera houses since 1778.",
    history:
      "Designed by Giuseppe Piermarini after a fire destroyed the old Ducal Theatre, La Scala premiered masterpieces by Verdi, Rossini, Bellini, and Puccini.",
    culturalNote:
      "Its understated neoclassical facade hides one of the most opulent gilded auditoriums in Europe.",
    address: "Via Filodrammatici 2",
    bestTime: "Evening lights on Piazza della Scala",
    wikiTitle: "La Scala",
    source: "curated",
  },
  {
    id: "torre-velasca",
    name: "Torre Velasca",
    category: "art",
    neighborhood: "Centro Storico",
    lat: 45.46005,
    lng: 9.19031,
    shortBrief: "Milan's unforgettable mushroom-shaped modernist skyscraper from 1958.",
    history:
      "Designed by studio BBPR as a postwar homage to medieval Lombard watchtowers, its cantilevered upper floors sparked fierce architectural debate that endures today.",
    culturalNote:
      "Look up from Piazza Velasca to see the rhythmic structural ribs casting crisp shadows.",
    address: "Piazza Velasca 5",
    bestTime: "Afternoon sun",
    wikiTitle: "Torre Velasca",
    source: "curated",
  },
  {
    id: "fondazione-stelline",
    name: "Fondazione Stelline",
    category: "art",
    neighborhood: "Magenta",
    lat: 45.46595,
    lng: 9.17266,
    shortBrief: "Contemporary art and cultural cloister directly across from The Last Supper.",
    history:
      "Once a historic Renaissance orphanage for young girls ('stelline', little stars), its restored brick cloisters now host rotating photography and contemporary art shows.",
    culturalNote:
      "Walk through the airy courtyard gardens between Santa Maria delle Grazie and Corso Magenta.",
    address: "Corso Magenta 61",
    bestTime: "Afternoon",
    source: "curated",
  },
  {
    id: "palazzo-della-permanente",
    name: "Palazzo della Permanente",
    category: "art",
    neighborhood: "Brera",
    lat: 45.47502,
    lng: 9.19639,
    shortBrief: "Historic 1886 artists' society gallery hosting contemporary art and design shows.",
    history:
      "Built by architect Luca Beltrami for Milan's Society for Fine Arts, it championed Lombard painters and sculptors from the late 19th century through postwar modernism.",
    culturalNote:
      "Right beside Giardini Indro Montanelli — easy to pair with a park walk.",
    address: "Via Filippo Turati 34",
    bestTime: "Weekday afternoon",
    wikiTitle: "Palazzo della Permanente",
    source: "curated",
  },
  {
    id: "teatro-franco-parenti",
    name: "Teatro Franco Parenti & Bagni Misteriosi",
    category: "art",
    neighborhood: "Porta Romana",
    lat: 45.45354,
    lng: 9.20892,
    shortBrief: "Experimental theater linked to restored 1930s Art Deco swimming pools.",
    history:
      "Founded in 1972 and later reunited with the historic Caimi pools ('Bagni Misteriosi'), the complex hosts avant-garde stage work, cinema nights, and summer swims.",
    culturalNote:
      "In warmer months, the reflecting pools turn into one of Milan's most magical evening venues.",
    address: "Via Pier Lombardo 14",
    bestTime: "Evening",
    wikiTitle: "Teatro Franco Parenti",
    source: "curated",
  },
  {
    id: "fondazione-ica",
    name: "Fondazione ICA Milano",
    category: "art",
    neighborhood: "Porta Romana",
    lat: 45.44267,
    lng: 9.21118,
    shortBrief: "Independent contemporary art institute tucked in Milan's emerging southern art district.",
    history:
      "Housed in a repurposed industrial warehouse near Fondazione Prada, ICA stages research-driven exhibitions, artist talks, and film screenings.",
    culturalNote:
      "Easily combined with Fondazione Prada on foot in under 10 minutes.",
    address: "Via Orobia 26",
    bestTime: "Afternoon",
    source: "curated",
  },
  // --- Additional verified Milan Parks & Hidden Corners ---
  {
    id: "giardini-della-guastalla",
    name: "Giardini della Guastalla",
    category: "parks",
    neighborhood: "Centro Storico",
    lat: 45.46016,
    lng: 9.19728,
    shortBrief: "Milan's oldest surviving garden (1555) built around a baroque stone fishpond.",
    history:
      "Commissioned by Countess Ludovica Torelli in 1555, this intimate walled park features a grand marble peschiera basin, centuries-old beech trees, and a serene neoclassical tempietto.",
    culturalNote:
      "Much quieter than Indro Montanelli or Sempione — ideal for reading on a bench between Duomo and Porta Romana.",
    address: "Via Francesco Sforza",
    bestTime: "Mid-morning",
    wikiTitle: "Giardini della Guastalla",
    source: "curated",
  },
  {
    id: "parco-delle-basiliche",
    name: "Parco delle Basiliche",
    category: "parks",
    neighborhood: "Navigli",
    lat: 45.45735,
    lng: 9.18061,
    shortBrief: "Leafy green corridor linking the ancient basilicas of San Lorenzo and Sant'Eustorgio.",
    history:
      "Designed after WWII to reconnect two of Milan's oldest Romanesque-paleochristian churches, the park offers wide lawns framed by medieval apses and ancient brick.",
    culturalNote:
      "Cut straight through here on foot when walking from Centro Storico down to the Navigli canals.",
    address: "Piazza della Vetra",
    bestTime: "Late afternoon",
    wikiTitle: "Parco delle Basiliche",
    source: "curated",
  },
  {
    id: "parco-citylife",
    name: "Parco CityLife",
    category: "parks",
    neighborhood: "CityLife",
    lat: 45.47782,
    lng: 9.15636,
    shortBrief: "Contemporary landscape park beneath the twisting towers of Zaha Hadid, Isozaki, and Libeskind.",
    history:
      "Created on the former Fiera Milano exhibition grounds, CityLife blends sweeping grassy mounds, bike paths, and outdoor art installations with Milan's boldest 21st-century architecture.",
    culturalNote:
      "Arrive near sunset to see the curved glass towers mirror the western sky.",
    address: "Piazza Tre Torri",
    bestTime: "Sunset",
    wikiTitle: "CityLife (Milan)",
    source: "curated",
  },
  {
    id: "giardino-perego",
    name: "Giardino Perego",
    category: "parks",
    neighborhood: "Brera",
    lat: 45.47302,
    lng: 9.19312,
    shortBrief: "A tucked-away noble pocket garden right behind Via Brera.",
    history:
      "Once the private English garden of the 18th-century Perego di Cremnago palace, it opened to the public in 1941 while keeping its stone balustrades and shaded paths.",
    culturalNote:
      "Enter from Via dei Giardini for one of central Milan's best-kept quiet pauses.",
    address: "Via dei Giardini",
    bestTime: "Afternoon",
    wikiTitle: "Giardino Perego",
    source: "curated",
  },
  {
    id: "santa-maria-presso-san-satiro",
    name: "Santa Maria presso San Satiro",
    category: "hidden",
    neighborhood: "Centro Storico",
    lat: 45.46284,
    lng: 9.18778,
    shortBrief: "Bramante's astonishing Renaissance optical-illusion choir painted in false perspective.",
    history:
      "When Via del Falcone blocked Architect Donato Bramante from building a deep apse in 1482, he sculpted a 97-centimeter stucco relief that tricks the eye into seeing a towering vaulted nave.",
    culturalNote:
      "Walk straight down the center aisle first, then step sideways to watch the 3D illusion flatten before your eyes.",
    address: "Via Torino 17/19",
    bestTime: "Morning",
    wikiTitle: "Santa Maria presso San Satiro",
    source: "curated",
  },
  {
    id: "cimitero-monumentale",
    name: "Cimitero Monumentale",
    category: "hidden",
    neighborhood: "Sarpi",
    lat: 45.48581,
    lng: 9.17908,
    shortBrief: "Open-air museum of dramatic 19th- and 20th-century sculpture and family mausoleums.",
    history:
      "Opened in 1866 as a civic showcase of Milanese architects and sculptors, its avenues hold marble pyramids, bronze angels, and the grand Famedio honoring Alessandro Manzoni and Giuseppe Verdi.",
    culturalNote:
      "Completely free to enter and peacefully quiet — pick up a free map at the main entrance.",
    address: "Piazzale Cimitero Monumentale",
    bestTime: "Morning light",
    wikiTitle: "Cimitero Monumentale di Milano",
    source: "curated",
  },
  {
    id: "casa-campanini",
    name: "Casa Campanini",
    category: "hidden",
    neighborhood: "Porta Venezia",
    lat: 45.46825,
    lng: 9.20636,
    shortBrief: "Sculptural Art Nouveau masterpiece guarded by towering caryatids and floral iron gates.",
    history:
      "Built in 1906 by Alfredo Campanini as his private family home, its entrance portal framed by monumental stone women and forged-iron cherry blossoms is a highlight of Milan's Stile Liberty.",
    culturalNote:
      "Look just inside the wrought-iron gate for the polychrome stained-glass skylight and frescoed atrium.",
    address: "Via Vincenzo Bellini 11",
    bestTime: "Morning",
    wikiTitle: "Casa Campanini",
    source: "curated",
  },
  {
    id: "palazzo-berri-meregalli",
    name: "Palazzo Berri-Meregalli",
    category: "hidden",
    neighborhood: "Porta Venezia",
    lat: 45.46941,
    lng: 9.20552,
    shortBrief: "Eclectic Liberty-Gothic palace with a hidden gold-mosaic ceiling and angel sculpture.",
    history:
      "Completed in 1913 by Giulio Ulisse Arata, the palace combines Romanesque stone, Venetian mosaics, and Art Nouveau ironwork — including Adolfo Wildt's haunting marble 'Victory' inside the lobby.",
    culturalNote:
      "If the heavy wooden front door stands ajar during weekday hours, pause quietly inside the entrance vestibule.",
    address: "Via Cappuccini 8",
    bestTime: "Weekday morning",
    wikiTitle: "Palazzo Berri-Meregalli",
    source: "curated",
  },
  {
    id: "ca-granda-statale",
    name: "Ca' Granda (Cortile d'Onore)",
    category: "history",
    neighborhood: "Centro Storico",
    lat: 45.46025,
    lng: 9.19453,
    shortBrief: "Monumental Renaissance terracotta cloisters built as Milan's historic hospital.",
    history:
      "Founded in 1456 by Duke Francesco Sforza and designed by Filarete, the sprawling complex now serves as the University of Milan's main campus while keeping its arcaded courtyards open to visitors.",
    culturalNote:
      "Walk freely straight through the grand entrance portal into the sunlit double-tiered brick cloister.",
    address: "Via Festa del Perdono 7",
    bestTime: "Weekday afternoon",
    wikiTitle: "Ca' Granda",
    source: "curated",
  },
];
