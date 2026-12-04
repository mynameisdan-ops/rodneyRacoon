/**
 * The route (data only): every stop in order, with its trail mile, kind, the land after it, its
 * place on the map, and its fact card. Each card cites the pages it was checked against.
 * Miles are approximate trail miles from Independence.
 */
export type StopId =
  | 'independence'
  | 'kansas'
  | 'bigBlue'
  | 'platte'
  | 'courthouse'
  | 'chimney'
  | 'scotts'
  | 'laramie'
  | 'indRock'
  | 'southPass'
  | 'green'
  | 'fortHall'
  | 'threeIsland'
  | 'fortBoise'
  | 'blue'
  | 'dalles'
  | 'oregonCity';

export type StopKind = 'town' | 'river' | 'landmark' | 'fort' | 'choice' | 'end';
export type Region = 'prairie' | 'platte' | 'plains' | 'mountains' | 'snake' | 'blue' | 'columbia';

export interface River {
  /** Usual depth in feet (June adds high water, waiting lowers it). */
  depth: number;
  /** The ferry fare on hard, in dollars (medium pays half, easy at most $2), or null for none. */
  ferry: number | null;
  /** A Native nation whose people guided wagons across here, if sources say so. */
  guide: string | null;
  /** Three Island: the dry south route around the crossing. */
  south: boolean;
}

export interface Card {
  /** One or two short sentences, the card's main fact. */
  fact: string;
  /** An optional second fact. */
  more?: string;
  /** A longer "real place" text for the photo card: what it looks like, and life there. */
  learn?: string;
  /** A line from an emigrant's diary or letter. */
  quote?: { text: string; who: string; when: string };
  /** Pages the card was checked against. */
  sources: string[];
}

export interface Stop {
  id: StopId;
  name: string;
  kind: StopKind;
  mile: number;
  /** The land from here to the next stop. */
  region: Region;
  /** Longitude, latitude (for the map). */
  at: [number, number];
  river?: River;
  /** Fort and town prices, × the Independence price. */
  prices?: number;
  card: Card;
}

const NPS_TRAVEL = 'https://www.nps.gov/articles/000/traveling-emigrant-trails.htm';
const NPS_TREK = 'https://www.nps.gov/oreg/learn/historyculture/making-the-trek.htm';
const NPS_MAP =
  'https://www.nps.gov/oreg/planyourvisit/upload/National-Park-Service-Oregon-Trail-Map-508.pdf';
const ATR =
  'https://www.nps.gov/orgs/1453/upload/National-Historic-Trails-Auto-Tour-Route-Interpretive-Guide-';
const WY_GUIDE = `${ATR}Across-Wyoming.pdf`;
const ID_GUIDE = `${ATR}Across-Idaho.pdf`;
const OR_GUIDE = 'https://www.nps.gov/oreg/upload/OR-ATR-Guide-508-Access-v-11-16-23-small.pdf';
const OE_TRAIL = 'https://www.oregonencyclopedia.org/articles/oregon_trail';
const KNIGHT =
  'https://www.americanyawp.com/reader/manifest-destiny/diary-of-a-woman-migrating-to-oregon-1853/';
const PALMER = 'https://www.gutenberg.org/ebooks/46906';

export const STOPS: readonly Stop[] = [
  {
    id: 'independence',
    name: 'Independence, Missouri',
    kind: 'town',
    mile: 0,
    region: 'prairie',
    at: [-94.42, 39.09],
    prices: 1,
    card: {
      fact: 'Families bought wagons, oxen and food in Independence. It was the busiest jumping-off town for the trails west in the 1840s.',
      more: 'A wagon was about 10 feet long and 4 feet wide, and carried up to 2,500 pounds.',
      learn:
        'Independence was the starting point for both the Santa Fe and Oregon trails. In the 1840s its square was full of families buying supplies, and Independence Spring gave fresh water.',
      quote: {
        text: 'all cheerful and intent on their embarkation upon the great prairie wilderness',
        who: 'J. Quinn Thornton',
        when: '1846',
      },
      sources: ['https://www.nps.gov/oreg/planyourvisit/independence-square.htm', NPS_TRAVEL],
    },
  },
  {
    id: 'kansas',
    name: 'Kansas River',
    kind: 'river',
    mile: 80,
    region: 'prairie',
    at: [-95.68, 39.06],
    river: { depth: 3.5, ferry: 1, guide: null, south: false },
    card: {
      fact: 'At the Kansas River, the Pappan brothers ran a ferry boat. Their wives were Kanza (Kaw) women. A wagon ride across cost $1.',
      learn:
        'The Pappan brothers’ first ferries were log platforms laid across two or three dugout canoes, big enough for one wagon. A rope stretched from bank to bank kept the raft on course, and the ferryman pushed it along with a long pole.',
      sources: [
        'https://www.nps.gov/places/kansas-river-crossing-and-pappins-ferry.htm',
        'https://www.kansashistory.gov/kansapedia/oregon-california-trail/12161',
      ],
    },
  },
  {
    id: 'bigBlue',
    name: 'Big Blue River',
    kind: 'river',
    mile: 160,
    region: 'platte',
    at: [-96.65, 39.84],
    river: { depth: 3, ferry: null, guide: null, south: false },
    card: {
      fact: 'Wagons camped at Alcove Spring and waited for the high Big Blue River to drop before they forded it.',
      learn:
        'Alcove Spring was a favorite campsite near the crossing. Water fell over a ledge of rock into a little pool, and travelers carved their names in the rocks around it. Many carvings can still be seen today.',
      quote: {
        text: 'as cold and pure as if it had just been melted from ice',
        who: 'Edwin Bryant',
        when: '1846',
      },
      sources: [
        'https://www.nps.gov/places/000/alcove-spring.htm',
        'https://www.kansashistory.gov/kansapedia/oregon-california-trail/12161',
      ],
    },
  },
  {
    id: 'platte',
    name: 'Fort Kearny',
    kind: 'landmark',
    mile: 320,
    region: 'platte',
    at: [-99.0, 40.64],
    card: {
      fact: 'The Army built Fort Kearny in 1848 to help travelers. Here the trail meets the Platte River and follows it west for weeks.',
      more: 'With almost no trees, families cooked over dried buffalo dung, called buffalo chips.',
      learn:
        'Fort Kearny stood where trails from the east joined into one road along the Platte. On just one day in May, between 500 and 600 wagons rolled past the fort. One traveler traded dried peaches and sugar for 175 pounds of flour.',
      sources: [
        NPS_MAP,
        'https://history.nebraska.gov/marker-monday-kearney-fort-kearny/',
        NPS_TRAVEL,
      ],
    },
  },
  {
    id: 'courthouse',
    name: 'Courthouse Rock',
    kind: 'landmark',
    mile: 540,
    region: 'platte',
    at: [-103.12, 41.6],
    card: {
      fact: 'Courthouse Rock looked like a giant courthouse or castle. Rocks like it told travelers they were on the right path.',
      learn:
        'Courthouse Rock and the smaller Jail Rock are made of clay and sandstone. Over a very long time, wind and rain carved them into the shape of a courthouse or a castle. Travelers loved to write about them and sketch them.',
      quote: { text: 'the proud palace of Solitude', who: 'Rufus Sage', when: '1841' },
      sources: ['https://www.nps.gov/places/000/courthouse-and-jail-rocks.htm'],
    },
  },
  {
    id: 'chimney',
    name: 'Chimney Rock',
    kind: 'landmark',
    mile: 555,
    region: 'platte',
    at: [-103.35, 41.7],
    card: {
      fact: 'Chimney Rock rises more than 300 feet over the plains. Travelers wrote about it in their diaries more than any other landmark.',
      learn:
        'Chimney Rock can be seen from miles away, so travelers watched it for days as they walked toward it. They called it a grand and splendid sight.',
      quote: {
        text: 'If a man does not feel like an insect then I don’t know when he should.',
        who: 'Elisha Perkins',
        when: '1849',
      },
      sources: ['https://www.nps.gov/places/000/chimney-rock-national-historic-site.htm'],
    },
  },
  {
    id: 'scotts',
    name: 'Scotts Bluff',
    kind: 'landmark',
    mile: 575,
    region: 'platte',
    at: [-103.7, 41.83],
    card: {
      fact: 'Scotts Bluff is named for Hiram Scott, a fur trader. Reaching Chimney Rock and Scotts Bluff meant about one third of the trip was done.',
      learn:
        'Scotts Bluff has five named rocks: Dome Rock, Crown Rock, Sentinel Rock, Eagle Rock and Saddle Rock. Hiram Scott worked for fur traders, keeping track of trades at their yearly meetings. Beaver fur was popular for hats.',
      sources: ['https://nps.gov/people/hiram-scott.htm', NPS_TREK],
    },
  },
  {
    id: 'laramie',
    name: 'Fort Laramie',
    kind: 'fort',
    mile: 630,
    region: 'plains',
    at: [-104.56, 42.2],
    prices: 1.5,
    card: {
      fact: 'Fort Laramie began as a fur-trading post. In 1849 the U.S. Army bought it for $4,000. Travelers stopped here to buy food and oxen and to trade.',
      quote: {
        text: 'making our whole travel from Independence about six hundred and thirty miles',
        who: 'Joel Palmer',
        when: '1845',
      },
      learn:
        'The first fort here was a small wooden fort, only 100 by 80 feet, built in 1834. Later, the fur company hired workers from New Mexico to build a new fort. In 1836 Narcissa Whitman and Eliza Spalding, the first white women to travel west this way, stopped here.',
      sources: ['https://www.nps.gov/places/fort-william-and-fort-john.htm', PALMER],
    },
  },
  {
    id: 'indRock',
    name: 'Independence Rock',
    kind: 'landmark',
    mile: 810,
    region: 'plains',
    at: [-107.13, 42.49],
    card: {
      fact: 'Families hoped to reach Independence Rock by the Fourth of July. That meant they were on time to cross the mountains before snow.',
      more: 'Travelers carved and painted their names on the rock, like a giant message board.',
      quote: {
        text: 'being painted & marked every way, all over, with names, dates, initials',
        who: 'J. Goldsborough Bruff',
        when: 'July 26, 1849',
      },
      learn:
        'Independence Rock is a giant oval of granite: 1,900 feet long, 700 feet wide and 128 feet high. Fur trappers named it when they celebrated the Fourth of July here in 1830. Travelers left messages on it for friends coming behind them.',
      sources: [
        WY_GUIDE,
        'https://www.nps.gov/cali/planyourvisit/independence-rock.htm',
        'https://www.nps.gov/places/000/independence-rock-state-historic-site.htm',
      ],
    },
  },
  {
    id: 'southPass',
    name: 'South Pass',
    kind: 'landmark',
    mile: 910,
    region: 'mountains',
    at: [-108.9, 42.36],
    card: {
      fact: 'South Pass is a wide, gentle gap through the Rocky Mountains, about 20 miles across. Here wagons crossed the Continental Divide.',
      learn:
        'South Pass is 7,440 feet high, but it climbs so slowly that it hardly feels like a mountain. Native people used this pass for thousands of years before the wagons came. Later the Pony Express and the telegraph crossed it too.',
      quote: { text: 'It seemed more like rolling prairie.', who: 'Charles Gould', when: '' },
      sources: ['https://www.nps.gov/places/000/south-pass.htm'],
    },
  },
  {
    id: 'green',
    name: 'Green River',
    kind: 'river',
    mile: 990,
    region: 'mountains',
    at: [-110.05, 41.85],
    river: { depth: 4.5, ferry: 16, guide: null, south: false },
    card: {
      fact: 'The Green River was deep and fast. Mountain men ran a ferry here from 1843, and some charged as much as $16 a wagon.',
      learn:
        'The Green River was one of the largest rivers on the whole trip. Ferries were much safer than fording or floating, but they were expensive. Today, people in old-time clothes sometimes cross it on a copy of an old ferry.',
      sources: ['https://www.wyohistory.org/encyclopedia/lombard-ferry-green-river'],
    },
  },
  {
    id: 'fortHall',
    name: 'Fort Hall',
    kind: 'fort',
    mile: 1210,
    region: 'snake',
    at: [-112.45, 43.02],
    prices: 1.75,
    card: {
      fact: 'Fort Hall was a trading post on the Snake River, on the homeland of the Shoshone and Bannock. Past it, the California Trail turned left and the Oregon Trail went right.',
      learn:
        'Nathaniel Wyeth built Fort Hall beside the Snake River in 1834. It was the first lasting American trading post between the Rocky Mountains and the Pacific. Today you can visit a copy of the fort in Pocatello, Idaho.',
      quote: {
        text: 'Mosquitos were as thick as flakes in a snowstorm.',
        who: 'Margaret Frink',
        when: '1850',
      },
      sources: [
        'https://nps.gov/places/fort-hall-national-historic-landmark-and-fort-hall-replica.htm',
        ID_GUIDE,
      ],
    },
  },
  {
    id: 'threeIsland',
    name: 'Three Island Crossing',
    kind: 'river',
    mile: 1400,
    region: 'snake',
    at: [-115.3, 42.95],
    river: { depth: 4.5, ferry: null, guide: 'Shoshone', south: true },
    card: {
      fact: 'Three Island Crossing was the hardest river crossing in Idaho. Some families chained their wagons together so the current could not sweep them away.',
      more: 'Families who could not cross took a dry, dusty route to the south.',
      quote: {
        text: 'We carried as many a[s] fifteen wagons at one time.',
        who: 'William T. Newby',
        when: 'September 11, 1843',
      },
      learn:
        'William Newby wrote that his group tied a string of wagons together with a chain to the lead oxen’s yoke. Today you can still see wagon ruts coming down the bluff on the far side of the river.',
      sources: ['https://www.nps.gov/places/000/three-island-crossing-state-park.htm', ID_GUIDE],
    },
  },
  {
    id: 'fortBoise',
    name: 'Fort Boise',
    kind: 'fort',
    mile: 1490,
    region: 'blue',
    at: [-117.0, 43.8],
    prices: 2,
    card: {
      fact: 'Fort Boise was a Hudson’s Bay Company trading post. Here the wagons crossed the Snake River one more time.',
      sources: [OE_TRAIL, ID_GUIDE],
    },
  },
  {
    id: 'blue',
    name: 'Blue Mountains',
    kind: 'landmark',
    mile: 1640,
    region: 'blue',
    at: [-118.3, 45.4],
    card: {
      fact: 'Crossing the forested Blue Mountains took three to five days. Families who came late in the fall could meet rain, hail and snow.',
      more: 'A Cayuse guide named Ixtíxec led wagons through the thick forest.',
      sources: [OR_GUIDE],
    },
  },
  {
    id: 'dalles',
    name: 'The Dalles',
    kind: 'choice',
    mile: 1800,
    region: 'columbia',
    at: [-121.18, 45.6],
    card: {
      fact: 'At The Dalles, families chose: float down the wild Columbia River, or take the Barlow Road around Mount Hood. The road opened in 1846 and cost $5 a wagon.',
      more: 'Many travelers paid Chinookan people to carry them and their goods by canoe around the rapids.',
      learn:
        'Mount Hood and the Cascade Mountains stood in the way of the wagons. The Barlow Road charged five dollars a wagon and ten cents for each animal. On one steep hill, wagons had to be let down by ropes.',
      sources: [
        'https://www.nps.gov/articles/000/overlanders-in-the-columbia-river-gorge-1840-1870-a-narrative-history.htm',
        'https://oregonencyclopedia.org/articles/barlow_road/',
      ],
    },
  },
  {
    id: 'oregonCity',
    name: 'Oregon City',
    kind: 'end',
    mile: 1960,
    region: 'columbia',
    at: [-122.6, 45.36],
    card: {
      fact: 'Oregon City, beside Willamette Falls, was the end of the Oregon Trail. Long before, the falls were a fishing place for the Clackamas people.',
      more: 'Between 1841 and 1884, about 300,000 to 500,000 people traveled overland to Oregon and California.',
      quote: {
        text: 'This is the journey’s end.',
        who: 'Amelia Stewart Knight',
        when: 'September 1853',
      },
      learn:
        'Salmon, steelhead and lamprey in the river drew Native fishers to Willamette Falls, a gathering place for a very long time. Oregon City became the first town west of the Rocky Mountains to become an official city.',
      sources: [
        'https://oregonencyclopedia.org/articles/oregon-city',
        'https://www.blm.gov/learn/interpretive-centers/national-historic-oregon-trail-interpretive-center/explore/facts',
        KNIGHT,
      ],
    },
  },
];

/** The last card: what the trail meant for the people who already lived along it. */
export const IMPACT: Card = {
  fact: 'The trail crossed the homelands of many Native nations. Wagon trains brought sicknesses, hunted the buffalo, and let their animals eat the grass and burn the trees that Native nations needed to live.',
  quote: {
    text: 'since the white man has made a road across our land, and has killed off our game',
    who: 'Washakie, Shoshone leader',
    when: '',
  },
  sources: [`${ATR}Nebraska-and-Northeastern-Colorado.pdf`, NPS_MAP, WY_GUIDE],
};

/** Shown with the hunt. */
export const HUNT_CARD: Card = {
  fact: 'Travelers hunted buffalo, antelope, rabbits and sage hens to add fresh meat to their bacon and beans.',
  more: 'Buffalo once covered the plains like a brown, woolly blanket. So many were hunted that by the early 1860s few were left in the Platte valley.',
  sources: [
    'https://www.octa-trails.org/trail-stories/where-the-buffalo-roam',
    `${ATR}Nebraska-and-Northeastern-Colorado.pdf`,
  ],
};

/** Shown at the first river. */
export const RIVER_CARD: Card = {
  fact: 'To cross a river, families could pay for a ferry, drive through a shallow ford, or seal the wagon box with tar and float it like a boat. Oxen swam.',
  sources: ['https://wyohistory.org/encyclopedia/crossing-north-platte-river'],
};
