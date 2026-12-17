import type { MenuCourseFolio, MenuItem } from '../types/domain';

export const MENU_COURSES: readonly MenuCourseFolio[] = [
  {
    id: 'antipasti',
    italianTitle: 'Antipasti & Crudi',
    englishSubtitle: 'First Plates, Cold Cellar Cuts & Wood-Oven Starters',
    romanNumeral: 'I',
    courseNote:
      'Served to awaken the palate with cold-pressed Tuscan olive oil, sea salt from Trapani, and hearth-warmed sourdough.',
    vignetteMotif: 'olive',
  },
  {
    id: 'primi',
    italianTitle: 'Primi Piatti',
    englishSubtitle: 'Hand-Rolled Egg Pastas, Risotto & Wood-Fired Pizza',
    romanNumeral: 'II',
    courseNote:
      'Pasta sheets are rolled each morning on beechwood boards using pasture-raised yolks and stone-milled tipo 00 flour.',
    vignetteMotif: 'wheat',
  },
  {
    id: 'secondi',
    italianTitle: 'Secondi & Contorni',
    englishSubtitle: 'Hearth-Roasted Meats, Coastal Catch & Market Greens',
    romanNumeral: 'III',
    courseNote:
      'Finished over seasoned white oak embers and accompanied by seasonal bitter greens and braised legumes.',
    vignetteMotif: 'rosemary',
  },
  {
    id: 'dolci',
    italianTitle: 'Dolci & Caffè',
    englishSubtitle: 'Classic Regional Pastries & Roasted Espresso Bar',
    romanNumeral: 'IV',
    courseNote:
      'Prepared to order in our pastry room—cannoli shells filled at the pass and ristretto pulled from dark-roast northern blends.',
    vignetteMotif: 'espresso',
  },
  {
    id: 'vini',
    italianTitle: 'Vini & Aperitivi',
    englishSubtitle: 'Cellar Selections by the Glass & Bittersweet Aperitivi',
    romanNumeral: 'V',
    courseNote:
      'Curated from family estates across Piedmont, Tuscany, Veneto, and Sicily alongside house-infused vermouths.',
    vignetteMotif: 'amphora',
  },
] as const;

export const MENU_ITEMS: readonly MenuItem[] = [
  // I. ANTIPASTI & CRUDI (5)
  {
    id: 'burrata-con-fichi',
    name: 'Burrata di Andria con Fichi e Miele',
    regionalTag: 'Puglia',
    course: 'antipasti',
    description:
      'Hand-spun Pugliese burrata with roasted black mission figs, wildflower honey, toasted pine nuts, and sea-salted rosemary focaccia.',
    priceCents: 1900,
    dietary: ['vegetarian'],
    pairingNote: 'Franciacorta Satèn',
  },
  {
    id: 'carpaccio-di-manzo',
    name: 'Carpaccio di Manzo alla Cipriani',
    regionalTag: 'Veneto',
    course: 'antipasti',
    description:
      'Paper-thin prime Piedmontese beef tenderloin dressed with lemon emulsion, wild arugula, caper berries, and 36-month Parmigiano shards.',
    priceCents: 2200,
    dietary: ['gluten-free'],
    pairingNote: 'Barolo DOCG',
  },
  {
    id: 'crudo-di-ricciola',
    name: 'Crudo di Ricciola agli Agrumi',
    regionalTag: 'Sicilia',
    course: 'antipasti',
    description:
      'Line-caught amberjack dressed with blood orange oil, shaved fennel, Castelvetrano olives, and flaky Trapani sea salt.',
    priceCents: 2300,
    dietary: ['gluten-free'],
    pairingNote: 'Etna Bianco Superiore',
  },
  {
    id: 'carciofi-alla-romana',
    name: 'Carciofi alla Romana',
    regionalTag: 'Lazio',
    course: 'antipasti',
    description:
      'Braised baby violet artichokes stuffed with wild mint, garlic, and parsley over warm Pecorino Romano crema.',
    priceCents: 1800,
    dietary: ['vegetarian', 'gluten-free'],
    pairingNote: 'Negroni Classico 1958',
  },
  {
    id: 'suppli-al-telefono',
    name: 'Supplì al Telefono',
    regionalTag: 'Roma',
    course: 'antipasti',
    description:
      'Crisp Carnaroli rice croquettes simmered in San Marzano tomato ragù with a molten fior di latte heart.',
    priceCents: 1650,
    dietary: ['vegetarian'],
    pairingNote: 'Chianti Classico Riserva',
  },

  // II. PRIMI PIATTI (5 — includes 2 modeled 3D dishes)
  {
    id: 'tagliatelle-al-tartufo',
    name: 'Tagliatelle al Tartufo Nero',
    regionalTag: 'Umbria · Emilia',
    course: 'primi',
    description:
      'Silky hand-cut egg-yolk pasta ribbons tossed in cultured Alpine butter emulsion, 36-month Parmigiano-Reggiano, and shaved Norcia black truffle.',
    priceCents: 3400,
    dietary: ['vegetarian', 'house-made-pasta'],
    dish3dId: 'tagliatelle-al-tartufo',
    pairingNote: 'Barolo DOCG Serralunga',
  },
  {
    id: 'pizza-margherita',
    name: 'Pizza Margherita Napoletana',
    regionalTag: 'Campania',
    course: 'primi',
    description:
      '48-hour naturally leavened dough blistered at 900°F with crushed San Marzano DOP tomatoes, melted fior di latte, sweet basil, and cold-pressed olive oil.',
    priceCents: 2400,
    dietary: ['vegetarian'],
    dish3dId: 'pizza-margherita',
    pairingNote: 'Chianti Classico Riserva',
  },
  {
    id: 'tajarin-al-ragu',
    name: 'Tajarin al Ragù di Cortile',
    regionalTag: 'Piemonte',
    course: 'primi',
    description:
      'Forty-yolk Piedmontese fine egg ribbons folded with slow-braised heritage pork and veal ragù, sage butter, and aged Toma.',
    priceCents: 2900,
    dietary: ['house-made-pasta'],
    pairingNote: 'Barolo DOCG Serralunga',
  },
  {
    id: 'ravioli-di-zucca',
    name: 'Ravioli di Zucca Mantovani',
    regionalTag: 'Lombardia',
    course: 'primi',
    description:
      'Hand-pinched pasta parcels filled with roasted Mantuan squash and crushed amaretti, finished in brown butter, crispy sage, and balsamic mosto.',
    priceCents: 2700,
    dietary: ['vegetarian', 'house-made-pasta'],
    pairingNote: 'Franciacorta Satèn',
  },
  {
    id: 'risotto-allo-zafferano',
    name: 'Risotto alla Milanese',
    regionalTag: 'Lombardia',
    course: 'primi',
    description:
      'Acquerello Carnaroli rice mantecato with steeped Aquila saffron threads, dry white wine, marrow glaze, and aged Grana Padano.',
    priceCents: 2850,
    dietary: ['gluten-free'],
    pairingNote: 'Etna Bianco Superiore',
  },

  // III. SECONDI & CONTORNI (5)
  {
    id: 'bistecca-alla-fiorentina',
    name: 'Tagliata di Controfiletto alla Brace',
    regionalTag: 'Toscana',
    course: 'secondi',
    description:
      'Wood-grilled dry-aged prime striploin sliced over rosemary-infused Tuscan olive oil, charred radicchio, and roasted garlic cloves.',
    priceCents: 4600,
    dietary: ['gluten-free'],
    pairingNote: 'Brunello di Montalcino',
  },
  {
    id: 'branzino-al-forno',
    name: 'Branzino al Forno con Capperi',
    regionalTag: 'Liguria',
    course: 'secondi',
    description:
      'Hearth-roasted Mediterranean sea bass fillet with Pantelleria capers, Taggiasca olives, cherry tomatoes, and Vermentino jus.',
    priceCents: 3800,
    dietary: ['gluten-free'],
    pairingNote: 'Etna Bianco Superiore',
  },
  {
    id: 'ossobuco-alla-milanese',
    name: 'Ossobuco di Vitello alla Gremolata',
    regionalTag: 'Lombardia',
    course: 'secondi',
    description:
      'Braised veal shank simmered six hours with root vegetables and dry white wine, crowned with bright lemon-zest gremolata.',
    priceCents: 4200,
    dietary: ['gluten-free'],
    pairingNote: 'Barolo DOCG Serralunga',
  },
  {
    id: 'melanzane-alla-parmigiana',
    name: 'Melanzane alla Parmigiana al Forno',
    regionalTag: 'Campania',
    course: 'secondi',
    description:
      'Baked layers of lightly charred heirloom eggplant, slow-simmered San Marzano sugo, smoked provola, fresh basil, and Parmigiano crust.',
    priceCents: 2800,
    dietary: ['vegetarian', 'gluten-free'],
    pairingNote: 'Chianti Classico Riserva',
  },
  {
    id: 'pollo-al-mattone',
    name: 'Pollo al Mattone con Erbe',
    regionalTag: 'Toscana',
    course: 'secondi',
    description:
      'Brick-pressed half pasture-raised chicken roasted crisp under terracotta with rosemary, lemon thyme, and braised cannellini beans.',
    priceCents: 3300,
    dietary: ['gluten-free'],
    pairingNote: 'Chianti Classico Riserva',
  },

  // IV. DOLCI & CAFFÈ (4 — includes 2 modeled 3D dishes)
  {
    id: 'tiramisu-della-casa',
    name: 'Tiramisù della Casa',
    regionalTag: 'Veneto',
    course: 'dolci',
    description:
      'House-baked savoiardi steeped in dark ristretto and Marsala Superiore, layered with whipped mascarpone zabaglione and bitter Dutch-process cocoa.',
    priceCents: 1500,
    dietary: ['vegetarian'],
    dish3dId: 'tiramisu-della-casa',
    pairingNote: 'Amaro Nonino Quintessentia',
  },
  {
    id: 'espresso-cannolo',
    name: 'Espresso & Cannolo Siciliano',
    regionalTag: 'Sicilia',
    course: 'dolci',
    description:
      'Blistered Marsala-wine pastry shell filled to order with sweet sheep’s-milk ricotta, Bronte pistachios, and candied orange peel beside a tiger-crema ristretto.',
    priceCents: 1300,
    dietary: ['vegetarian'],
    dish3dId: 'espresso-cannolo',
    pairingNote: 'Marsala Superiore Riserva',
  },
  {
    id: 'panna-cotta-al-miele',
    name: 'Panna Cotta alla Vaniglia e Amarene',
    regionalTag: 'Piemonte',
    course: 'dolci',
    description:
      'Silky Piedmontese cream custard infused with Madagascar vanilla bean and topped with wild Fabbri amarena cherries in syrup.',
    priceCents: 1350,
    dietary: ['vegetarian', 'gluten-free'],
    pairingNote: 'Franciacorta Satèn',
  },
  {
    id: 'affogato-al-caffe',
    name: 'Affogato al Caffè e Nocciola',
    regionalTag: 'Piemonte',
    course: 'dolci',
    description:
      'Fior di latte gelato drowned tableside in hot double espresso with toasted Piedmont hazelnuts.',
    priceCents: 1200,
    dietary: ['vegetarian', 'gluten-free'],
    pairingNote: 'Amaro Nonino Quintessentia',
  },

  // V. VINI & APERITIVI (5)
  {
    id: 'barolo-serralunga',
    name: 'Barolo DOCG, Serralunga d’Alba 2019',
    regionalTag: 'Piemonte',
    course: 'vini',
    description:
      'Nebbiolo aged in Slavonian oak botte—dried rose petal, sour cherry, forest truffle, and noble fine-grained tannins.',
    priceCents: 2400,
    dietary: ['vegetarian', 'gluten-free'],
  },
  {
    id: 'chianti-classico-riserva',
    name: 'Chianti Classico Riserva DOCG 2020',
    regionalTag: 'Toscana',
    course: 'vini',
    description:
      'High-elevation Sangiovese showing crushed Marasca cherry, wild thyme, roasted espresso bean, and bright Tuscan acidity.',
    priceCents: 1800,
    dietary: ['vegetarian', 'gluten-free'],
  },
  {
    id: 'etna-bianco-superiore',
    name: 'Etna Bianco Superiore DOC 2022',
    regionalTag: 'Sicilia',
    course: 'vini',
    description:
      'Volcanic Carricante from Milo slopes with white peach, lemon blossom, crushed pumice minerality, and saline finish.',
    priceCents: 1700,
    dietary: ['vegetarian', 'gluten-free'],
  },
  {
    id: 'negroni-classico-1958',
    name: 'Negroni Classico 1958',
    regionalTag: 'Firenze',
    course: 'vini',
    description:
      'Equal-parts dry gin, Torino sweet vermouth, and bitter red aperitivo stirred over hand-carved crystal ice with flamed orange peel.',
    priceCents: 1600,
    dietary: ['vegetarian', 'gluten-free'],
  },
  {
    id: 'amaro-nonino-digestivo',
    name: 'Amaro Nonino Quintessentia',
    regionalTag: 'Friuli',
    course: 'vini',
    description:
      'Grappa-based Alpine herbal digestivo aged in barrique—candied bitter orange, saffron, and warm baking spice.',
    priceCents: 1450,
    dietary: ['vegetarian', 'gluten-free'],
  },
] as const;

export const MENU_ITEM_BY_ID: ReadonlyMap<string, MenuItem> = new Map(
  MENU_ITEMS.map((item) => [item.id, item]),
);
