import type { Dish3DId, Dish3DMetadata } from '../types/domain';

export const DISH_ORDER: readonly Dish3DId[] = [
  'tagliatelle-al-tartufo',
  'pizza-margherita',
  'tiramisu-della-casa',
  'espresso-cannolo',
] as const;

export const DISHES_3D: Record<Dish3DId, Dish3DMetadata> = {
  'tagliatelle-al-tartufo': {
    id: 'tagliatelle-al-tartufo',
    menuItemId: 'tagliatelle-al-tartufo',
    title: 'Tagliatelle al Tartufo Nero',
    italianSubtitle: 'Folio II · Primi Piatti · Umbria & Emilia',
    courseLabel: 'Primi Piatti',
    platingSummary:
      'Eighteen hand-twirled egg-yolk ribbons glazed in cultured Alpine butter and 36-month Parmigiano, crowned with shaved Norcia black truffle and sweet basil.',
    tablewareNote:
      'Hand-thrown speckled stoneware pasta bowl with raw terracotta kiln-lip.',
    cameraPosition: [2.02, 3.2, 3.34],
    cameraTarget: [0, 0.25, 0],
    hotspots: [
      {
        id: 'tagliatelle-pasta-ribbons',
        label: 'Handmade Egg Ribbons',
        italianTerm: 'Sfoglia all’Uovo',
        provenance: 'Pasture-raised yolks & stone-milled tipo 00 flour, rolled at dawn.',
        preparationNote:
          'Cut to 7mm width on beechwood boards so the porous surface grips butter emulsion.',
        position: [0.0, 0.72, 0.35],
      },
      {
        id: 'tagliatelle-black-truffle',
        label: 'Norcia Black Truffle Shavings',
        italianTerm: 'Tartufo Nero Pregiato',
        provenance: 'Foraged in Umbrian oak groves around Norcia during cool harvest weeks.',
        preparationNote:
          'Mandoline-shaved tableside directly onto steaming pasta so aromatic oils bloom immediately.',
        position: [-0.35, 0.8, -0.15],
      },
      {
        id: 'tagliatelle-butter-parmigiano',
        label: 'Alpine Butter & 36-Month Parmigiano',
        italianTerm: 'Mantecatura al Parmigiano',
        provenance: 'High-pasture mountain butter paired with 36-month Vacche Rosse Parmigiano.',
        preparationNote:
          'Emulsified off-heat with starchy pasta water for a glossy satin sheen inside warmed stoneware.',
        position: [0.48, 0.6, 0.42],
      },
    ],
  },
  'pizza-margherita': {
    id: 'pizza-margherita',
    menuItemId: 'pizza-margherita',
    title: 'Pizza Margherita Napoletana',
    italianSubtitle: 'Folio II · Primi Piatti · Campania',
    courseLabel: 'Primi Piatti',
    platingSummary:
      'Naturally leavened 48-hour dough fired on brick hearth with blistered leopard-spotted cornicione, crushed San Marzano DOP tomatoes, melted fior di latte pools, and curled basil.',
    tablewareNote:
      'Seasoned beveled olive-wood serving peel with carved paddle handle.',
    cameraPosition: [2.1, 3.25, 3.3],
    cameraTarget: [0, 0.22, 0],
    hotspots: [
      {
        id: 'pizza-cornicione',
        label: '48-Hour Blistered Cornicione',
        italianTerm: 'Cornicione Bolloso',
        provenance: 'Cold-fermented Neapolitan tipo 00 dough with natural mother starter.',
        preparationNote:
          'Hand-stretched outward to preserve air bubbles that puff and leopard-char in 90 seconds at 900°F.',
        position: [-0.98, 0.34, 0.62],
      },
      {
        id: 'pizza-san-marzano',
        label: 'San Marzano DOP Tomato',
        italianTerm: 'Pomodoro San Marzano',
        provenance: 'Volcanic-soil plum tomatoes harvested in Agro Sarnese-Nocerino, Campania.',
        preparationNote:
          'Hand-crushed raw with sea salt only—never precooked—so the bright tomato acidity stays vivid.',
        position: [0.22, 0.22, 0.35],
      },
      {
        id: 'pizza-fior-di-latte',
        label: 'Fior di Latte & Sweet Basil',
        italianTerm: 'Fior di Latte e Basilico',
        provenance: 'Daily-pulled cow’s-milk mozzarella and fragrant Genovese sweet basil leaves.',
        preparationNote:
          'Torn into organic pools and finished with a thread of green extra-virgin olive oil upon leaving the peel.',
        position: [-0.18, 0.26, -0.28],
      },
    ],
  },
  'tiramisu-della-casa': {
    id: 'tiramisu-della-casa',
    menuItemId: 'tiramisu-della-casa',
    title: 'Tiramisù della Casa',
    italianSubtitle: 'Folio IV · Dolci & Caffè · Veneto',
    courseLabel: 'Dolci & Caffè',
    platingSummary:
      'Architectural portion of espresso- and Marsala-soaked savoiardi layered with whipped mascarpone zabaglione, velvety Dutch-process cocoa, and whole roasted espresso beans.',
    tablewareNote:
      'Fluted ivory porcelain pedestal coupe, scalloped underplate, and hand-cast brass tasting spoon.',
    cameraPosition: [2.04, 3.16, 3.36],
    cameraTarget: [0, 0.28, 0],
    hotspots: [
      {
        id: 'tiramisu-cocoa-beans',
        label: 'Dutch-Process Cocoa & Roasted Beans',
        italianTerm: 'Cacao Amaro e Chicchi Tostati',
        provenance: 'Velvety alkalized bitter cocoa paired with dark northern Italian Arabica beans.',
        preparationNote:
          'Sifted moments before service so the matte cocoa crown contrasts sharply with cool creamy mascarpone.',
        position: [0.0, 0.92, 0.0],
      },
      {
        id: 'tiramisu-savoiardi-layers',
        label: 'Espresso-Soaked Savoiardi & Mascarpone',
        italianTerm: 'Savoiardi al Caffè e Mascarpone',
        provenance: 'Crisp house-baked sponge fingers dipped in pulled ristretto and aged Marsala.',
        preparationNote:
          'Brief two-second dip keeps structured sponge lift beneath aerated warm-whipped yolk zabaglione.',
        position: [0.58, 0.66, 0.42],
      },
      {
        id: 'tiramisu-brass-spoon',
        label: 'Hand-Cast Brass Tasting Spoon',
        italianTerm: 'Cucchiaio in Ottone',
        provenance: 'Bellavista dining-room flatware pattern modeled after 1958 Turin serviceware.',
        preparationNote:
          'Balanced oval bowl glides cleanly through every stratum from bitter cocoa to espresso sponge.',
        position: [0.95, 0.24, 0.65],
      },
    ],
  },
  'espresso-cannolo': {
    id: 'espresso-cannolo',
    menuItemId: 'espresso-cannolo',
    title: 'Espresso & Cannolo Siciliano',
    italianSubtitle: 'Folio IV · Dolci & Caffè · Sicilia',
    courseLabel: 'Dolci & Caffè',
    platingSummary:
      'Tiger-striped hazelnut ristretto steaming in fluted porcelain beside a crisp blistered Marsala pastry shell piped with sheep’s-milk ricotta, Bronte pistachios, and candied citrus.',
    tablewareNote:
      'Thick-walled ivory porcelain demitasse cup and terracotta-banded saucer.',
    cameraPosition: [2.0, 3.12, 3.38],
    cameraTarget: [0, 0.25, 0],
    hotspots: [
      {
        id: 'espresso-crema',
        label: 'Tiger-Stripe Ristretto Crema',
        italianTerm: 'Caffè Ristretto',
        provenance: 'Small-batch dark Italian roast pulled at 9 bars into preheated thick porcelain.',
        preparationNote:
          'Dense hazelnut-mahogany crema locks in aromatics while delicate steam rises above the rim.',
        position: [-0.45, 0.82, 0.0],
      },
      {
        id: 'cannolo-shell',
        label: 'Blistered Marsala Pastry Shell',
        italianTerm: 'Scorza di Cannolo',
        provenance: 'Traditional Sicilian dough kneaded with dry Marsala wine and bitter cocoa.',
        preparationNote:
          'Fried briskly on steel tubes for crackling blisters and lined thinly with dark chocolate to stay crisp.',
        position: [0.52, 0.42, 0.32],
      },
      {
        id: 'cannolo-ricotta-pistachio',
        label: 'Sheep’s-Milk Ricotta & Bronte Pistachio',
        italianTerm: 'Ricotta di Pecora e Pistacchio',
        provenance: 'Drained Sicilian-style sheep’s-milk ricotta, emerald Bronte pistachios, and candied orange peel.',
        preparationNote:
          'Piped strictly to order so the cool sweet ricotta meets a shatteringly crisp shell at the table.',
        position: [0.92, 0.34, 0.56],
      },
    ],
  },
};
