/*
  ARCHIVIO — contenuti dell'hub.

  Per aggiungere una pagina:
  1. crea il file dentro /pagine (copia pagine/_modello.html)
  2. aggiungi un oggetto in fondo a HUB.items
  3. in index.html alza il numero ?v= di data.js (es. ?v=3 → ?v=4), così il browser non usa la versione vecchia

  Le card si ordinano per data: le più recenti in alto.
  A parità di data, la voce scritta più in basso qui sotto va prima.

  Campi:
    id          identificativo unico, senza spazi (usato nell'URL: #voce=id)
    title       titolo della card
    category    categoria libera (es. Ricetta, Guida, Nota): compare da sola nei filtri
    subtitle    riga in corsivo sotto il titolo (facoltativa)
    date        data di aggiunta, AAAA-MM-GG
    url         percorso della pagina, oppure un link esterno; vuoto = pagina non ancora creata
    description testo mostrato nel pannello di dettaglio
    tags        lista di etichette (servono per filtri e ricerca)
    soloIt      true se la pagina esiste solo in italiano (niente nome.en.html e nome.es.html)
    related     lista di id di altre voci collegate
*/
window.HUB = {
  title: "Archivio",

  items: [
    {
      id: "burfi-cocco-pistacchio",
      title: "Burfi al cocco e pistacchio",
      category: "Ricetta",
      subtitle: "Dolce indiano · 45 min",
      date: "2026-10-23",
      url: "pagine/ricette/burfi-cocco-pistacchio.html",
      description: "Nariyal barfi di Hebbar's Kitchen, tradotto, meno dolce e con granella di pistacchio in superficie. Dosi calcolate sulla pirofila IKEA che scegli.",
      tags: ["Dolce", "India", "Cocco", "Pistacchio", "Senza forno"],
      related: []
    },
    {
      id: "lemon-rolls-cambrea",
      title: "Lemon rolls · Cambrea Bakes",
      category: "Ricetta",
      subtitle: "Girelle al limone · 2 h 30",
      date: "2026-10-28",
      url: "pagine/ricette/lemon-rolls-cambrea.html",
      description: "Impasto col tangzhong, morbidissimo, ripieno di burro, zucchero di canna e lemon curd, frosting al formaggio cremoso. Più ricca e lunga di quella di Chelsweets.",
      tags: ["Dolce", "Lievitati", "Limone", "Forno", "Weekend"],
      related: ["lemon-rolls-chelsweets", "blueberry-cinnamon-rolls"]
    },
    {
      id: "lemon-rolls-chelsweets",
      title: "Lemon rolls · Chelsweets",
      category: "Ricetta",
      subtitle: "Girelle al limone · 1 h 30",
      date: "2026-10-28",
      url: "pagine/ricette/lemon-rolls-chelsweets.html",
      description: "Girelle soffici con semi di papavero, ripieno di zucchero e scorza di limone e glassa al succo. Lievitazione veloce nel forno spento.",
      tags: ["Dolce", "Lievitati", "Limone", "Forno", "Colazione"],
      related: ["lemon-rolls-cambrea", "blueberry-cinnamon-rolls"]
    },
    {
      id: "blueberry-cinnamon-rolls",
      title: "Blueberry cinnamon rolls",
      category: "Ricetta",
      subtitle: "Girelle ai mirtilli e cannella · 2 h 20",
      date: "2026-10-28",
      url: "pagine/ricette/blueberry-cinnamon-rolls.html",
      description: "Girelle alla cannella con salsa di mirtilli fatta in casa e glassa al limone. In fondo alla pagina: come sostituire la cannella.",
      tags: ["Dolce", "Lievitati", "Mirtilli", "Cannella", "Forno", "Colazione"],
      related: ["lemon-rolls-chelsweets", "lemon-rolls-cambrea"]
    },
    {
      id: "zuppa-fagioli-ditaloni",
      title: "Zuppa di fagioli con ditaloni",
      category: "Ricetta",
      subtitle: "Primo · 1 h",
      date: "2026-10-29",
      url: "pagine/ricette/zuppa-fagioli-ditaloni.html",
      description: "La pasta e fagioli di casa: borlotti (o borlotti e cannellini), patata, brodo e un po' di pomodoro, frullata col minipimer. Scegli le porzioni e le dosi si ricalcolano.",
      tags: ["Primo", "Zuppa", "Legumi", "Pasta", "Inverno"],
      related: ["zuppa-pollo-cremosa"]
    },
    {
      id: "curry-merluzzo-cocco",
      title: "Merluzzo al curry e cocco",
      category: "Ricetta",
      subtitle: "Pesce · 35 min",
      date: "2026-10-29",
      url: "pagine/ricette/curry-merluzzo-cocco.html",
      description: "Filetti di merluzzo in sugo di curry rosso e latte di cocco, con peperone e taccole. Porzioni regolabili e note per il pesce surgelato.",
      tags: ["Pesce", "Merluzzo", "Curry", "Cocco", "Veloce"],
      related: ["merluzzo-thai-cocco", "curry-pesce-cocco-lime", "merluzzo-brodo-cocco-lime"]
    },
    {
      id: "merluzzo-thai-cocco",
      title: "Merluzzo thai al cocco",
      category: "Ricetta",
      subtitle: "Pesce · 30 min",
      date: "2026-10-29",
      url: "pagine/ricette/merluzzo-thai-cocco.html",
      description: "Merluzzo in padella con latte di cocco, curry rosso thai e lime, da servire con riso o noodles. Porzioni regolabili e note per il pesce surgelato.",
      tags: ["Pesce", "Merluzzo", "Thai", "Cocco", "Veloce"],
      related: ["curry-merluzzo-cocco", "curry-pesce-cocco-lime", "merluzzo-brodo-cocco-lime"]
    },
    {
      id: "curry-pesce-cocco-lime",
      title: "Curry di pesce al cocco e lime",
      category: "Ricetta",
      subtitle: "Pesce e riso jasmine · 30 min",
      date: "2026-10-29",
      url: "pagine/ricette/curry-pesce-cocco-lime.html",
      description: "Pesce bianco in un curry leggero al cocco e lime, servito sul riso jasmine. Porzioni regolabili e note per il pesce surgelato.",
      tags: ["Pesce", "Curry", "Cocco", "Lime", "Riso"],
      related: ["curry-merluzzo-cocco", "merluzzo-thai-cocco", "merluzzo-brodo-cocco-lime"]
    },
    {
      id: "merluzzo-brodo-cocco-lime",
      title: "Merluzzo in brodo di cocco e lime",
      category: "Ricetta",
      subtitle: "Pesce · 30 min",
      date: "2026-10-29",
      url: "pagine/ricette/merluzzo-brodo-cocco-lime.html",
      description: "Merluzzo cotto in un brodo di cocco, lime e citronella con pak choi, zenzero fritto e peperoncino al lime. Porzioni regolabili e note per il pesce surgelato.",
      tags: ["Pesce", "Merluzzo", "Cocco", "Lime", "Senza glutine"],
      related: ["curry-merluzzo-cocco", "merluzzo-thai-cocco", "curry-pesce-cocco-lime"]
    },
    {
      id: "branzino-salsa-limone",
      title: "Branzino con salsa cremosa al limone",
      category: "Ricetta",
      subtitle: "Pesce · 25 min",
      date: "2026-10-29",
      url: "pagine/ricette/branzino-salsa-limone.html",
      description: "Filetti di branzino con la pelle croccante e salsa di burro, panna e limone (da Mary Berry Recipes). Porzioni regolabili e note per il pesce surgelato.",
      tags: ["Pesce", "Branzino", "Limone", "Veloce", "Secondo"],
      related: []
    },
    {
      id: "pizza-teglia-simo",
      title: "Pizza in teglia di Massimo (Simo)",
      category: "Ricetta",
      subtitle: "Pizza · lievitazione corta o lunga",
      date: "2026-10-30",
      url: "pagine/ricette/pizza-teglia-simo.html",
      description: "La ricetta del cugino Massimo (Simo) per una teglia di casa: farina 0 e semola, idratazione 70%, acqua e ghiaccio. Due pulsanti per la lievitazione corta (2–4 ore) o lunga in frigo (24–48 ore), dosi per numero di teglie.",
      tags: ["Pizza", "Lievitati", "Forno", "Di famiglia"],
      related: ["pizza-teglia-romana"]
    },
    {
      id: "pizza-teglia-romana",
      title: "Pizza romana in teglia",
      category: "Ricetta",
      subtitle: "Pizza · @the_romano_baker",
      date: "2026-10-30",
      url: "pagine/ricette/pizza-teglia-romana.html",
      description: "L'impasto del reel di @the_romano_baker: idratazione 67%, miele e pirlatura sulla semola. Due pulsanti per la lievitazione corta o lunga in frigo, dosi per numero di teglie.",
      tags: ["Pizza", "Lievitati", "Forno", "Romana"],
      related: ["pizza-teglia-simo"]
    },
    {
      id: "pane-ticinese",
      title: "Pane ticinese (tipo Migros)",
      category: "Ricetta",
      subtitle: "Pane · ~2 h 30",
      date: "2026-10-31",
      url: "pagine/ricette/pane-ticinese.html",
      description: "Pane bianco morbido fatto di panetti ovali uniti in fila, col solco chiaro al centro, come quello della Migros. Scegli quanti filoni fare e le dosi si ricalcolano.",
      tags: ["Pane", "Lievitati", "Forno", "Svizzera"],
      related: ["pizza-teglia-simo", "pizza-teglia-romana"]
    },
    {
      id: "pizza-teglia-claude",
      title: "Pizza in teglia Claude",
      category: "Ricetta",
      subtitle: "Pizza · 24 ore in frigo",
      date: "2026-10-31",
      url: "pagine/ricette/pizza-teglia-claude.html",
      description: "Impasto al 75% di idratazione con 24 ore di lievitazione quasi tutte in frigo: pizza alta, soffice dentro e croccante sotto. Scegli quante teglie fare e le dosi si ricalcolano.",
      tags: ["Pizza", "Lievitati", "Forno"],
      related: ["pizza-teglia-simo", "pizza-teglia-romana"]
    },
    {
      id: "torta-limone-papavero-ottolenghi",
      title: "Torta al limone e semi di papavero",
      category: "Ricetta",
      subtitle: "Ottolenghi & Helen Goh · plumcake",
      date: "2026-11-02",
      url: "pagine/ricette/torta-limone-papavero-ottolenghi.html",
      description: "Il plumcake al limone e papavero dal libro «Sweet» di Ottolenghi e Helen Goh, con glassa al limone stesa a caldo. Scegli quanti plumcake fare e le dosi si ricalcolano; in fondo, le alternative alla panna acida.",
      tags: ["Dolce", "Limone", "Forno", "Colazione"],
      related: ["lemon-rolls-chelsweets", "lemon-rolls-cambrea"]
    },
    {
      id: "zuppa-pollo-cremosa",
      title: "Zuppa di pollo cremosa",
      category: "Ricetta",
      subtitle: "Cucina facile con Elena · 45 min",
      date: "2026-11-08",
      url: "pagine/ricette/zuppa-pollo-cremosa.html",
      description: "Verdure e petto di pollo cotti insieme in pentola, verdure frullate col brodo e pollo sfilacciato. Scegli le porzioni e le dosi si ricalcolano.",
      tags: ["Zuppa", "Pollo", "Inverno", "Facile"],
      related: ["zuppa-fagioli-ditaloni"]
    },
    {
      id: "pancake-yogurt-greco",
      title: "Pancake allo yogurt greco",
      category: "Ricetta",
      subtitle: "Colazione · 20 min",
      date: "2026-12-09",
      url: "pagine/ricette/pancake-yogurt-greco.html",
      description: "Pancake alti e soffici con lo yogurt greco, dalle ricette di Feel Good Foodie e Laura Fuentes. Scrivi quanti grammi di yogurt hai: le dosi si ricalcolano e vedi quanti pancake ti escono.",
      tags: ["Dolce", "Colazione", "Yogurt", "Padella", "Veloce"],
      related: ["banana-bread"]
    },
    {
      id: "banana-bread",
      title: "Banana bread",
      category: "Ricetta",
      subtitle: "Dolce · 55 min",
      date: "2026-12-07",
      url: "pagine/ricette/banana-bread.html",
      description: "Il plumcake americano di Tavolartegusto con le banane mature. Quattro versioni con un tocco: classico, con gocce di cioccolato, con frutta secca o con entrambe come l'originale. Scegli quanti stampi fare e le dosi si ricalcolano.",
      tags: ["Dolce", "Banana", "Forno", "Colazione", "Cioccolato", "Frutta secca"],
      related: ["torta-limone-papavero-ottolenghi"]
    },
    {
      id: "pizza-teglia-1kg",
      title: "Pizza margherita in teglia (1 kg)",
      category: "Ricetta",
      subtitle: "Ricetta di TUC · 2 teglie · 18–24 ore in frigo",
      date: "2026-12-08",
      url: "pagine/ricette/pizza-teglia-1kg.html",
      description: "Margherita per due teglie da 30×40 cm con 1 kg di farina: impasto al 70% maturato in frigo, prima cottura col solo pomodoro e mozzarella a metà. Passaggi spiegati uno per uno; scegli quante teglie fare e le dosi si ricalcolano.",
      tags: ["Pizza", "Lievitati", "Forno", "Weekend"],
      related: ["pizza-teglia-claude", "pizza-teglia-simo", "pizza-teglia-romana"]
    },
    {
      id: "torta-della-nonna",
      title: "Torta della nonna di Clubbo",
      category: "Ricetta",
      subtitle: "Ricetta di TUC · frolla, crema e pinoli",
      date: "2026-12-08",
      url: "pagine/ricette/torta-della-nonna.html",
      description: "La torta della nonna di Clubbo: guscio di frolla al limone, crema con latte e panna, pinoli in superficie e zucchero a velo. Frolla, crema e montaggio spiegati passo passo.",
      tags: ["Dolce", "Di famiglia", "Forno", "Crema", "Pinoli"],
      related: ["torta-limone-papavero-ottolenghi"]
    },
    {
      id: "merluzzo-cartoccio-patate",
      title: "Merluzzo al cartoccio con patate e pomodorini",
      category: "Ricetta",
      subtitle: "Ricetta di TUC · 40 min · fresco o surgelato",
      date: "2026-12-08",
      url: "pagine/ricette/merluzzo-cartoccio-patate.html",
      description: "Filetti di merluzzo in forno nella carta, su un letto di patate con pomodorini e origano. Tre pulsanti: pesce fresco, surgelato scongelato prima, o direttamente dal freezer; porzioni regolabili.",
      tags: ["Pesce", "Merluzzo", "Forno", "Facile", "Secondo"],
      related: ["curry-merluzzo-cocco", "merluzzo-thai-cocco", "merluzzo-brodo-cocco-lime"]
    },
    {
      id: "pane-in-cassetta",
      title: "Pane in cassetta morbidissimo",
      category: "Ricetta",
      subtitle: "Pane · shokupan giapponese · ~3 h",
      date: "2026-12-08",
      url: "pagine/ricette/pane-in-cassetta.html",
      description: "Il pane al latte giapponese di Stefano Cavada: tangzhong, tre rotoli affiancati nello stampo, pane alto e soffice per giorni. Scegli lo stampo (28×14 originale o 21×11,5×11) e se impastare con la planetaria o a mano. Tra le risorse il video dello shokupan di @ilpugliesechecucina.",
      tags: ["Pane", "Lievitati", "Forno", "Colazione"],
      related: ["pane-ticinese", "lemon-rolls-cambrea"]
    },
    {
      id: "santo-stefano-2026",
      title: "Menù di Santo Stefano 2026",
      category: "Menù",
      subtitle: "26 dicembre · 16 persone",
      date: "2026-12-21",
      url: "pagine/ricette/santo-stefano-2026.html",
      soloIt: true,
      description: "Hugo, sette antipasti, roselline allo zafferano su ragù e palline di Natale al cioccolato. Con il contatore delle persone, le ricette di ogni piatto, le cose da fare giorno per giorno, la lista della spesa e l'attrezzatura.",
      tags: ["Natale", "Antipasto", "Primo", "Dolce", "Senza glutine"],
      related: ["natale-2026"]
    },
    {
      id: "natale-2026",
      title: "Menù di Natale 2026",
      category: "Menù",
      subtitle: "25 dicembre · 14 persone",
      date: "2026-12-21",
      url: "pagine/ricette/natale-2026.html",
      soloIt: true,
      description: "Spritz veneziano, sette antipasti, lasagne, carne e panettone con due creme. Con il contatore delle persone, le ricette di ogni piatto, le cose da fare giorno per giorno, la lista della spesa e l'attrezzatura.",
      tags: ["Natale", "Antipasto", "Primo", "Dolce", "Senza glutine"],
      related: ["santo-stefano-2026"]
    }
  ]
};
