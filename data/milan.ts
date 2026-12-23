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
    lat: 45.4642,
    lng: 9.19,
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
    lat: 45.4659,
    lng: 9.19,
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
    category: "aperitivo",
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
    lat: 45.4719,
    lng: 9.1879,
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
    category: "aperitivo",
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
    lat: 45.4582,
    lng: 9.1806,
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
    category: "aperitivo",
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
    lat: 45.4624,
    lng: 9.1757,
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
    lat: 45.4658,
    lng: 9.179,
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
    lat: 45.4659,
    lng: 9.1709,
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
    lat: 45.4648,
    lng: 9.1873,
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
    category: "aperitivo",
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
    category: "aperitivo",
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
];
