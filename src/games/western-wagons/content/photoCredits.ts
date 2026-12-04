/**
 * Credits for the real photos in `../photos/` (one per stop, keyed by its id, each
 * picked by eye for the right subject). Every photo is from Wikimedia Commons under a license that allows reuse with credit
 * (CC0, public domain, CC BY or CC BY-SA); `page` is its Commons page, where its full license and
 * history are. The files were scaled down and saved as WebP, which CC BY-SA allows with the credit
 * kept. Data only.
 */
export interface PhotoCredit {
  /** The file in `../photos/`. */
  file: string;
  /** What the photo shows, for screen readers and the caption. */
  alt: string;
  author: string;
  license: string;
  licenseUrl: string;
  page: string;
}

export const PHOTO_CREDITS: Record<string, PhotoCredit> = {
  independence: {
    file: 'independence.webp',
    alt: 'The courthouse on Independence Square today, where outfitting stores once stood',
    author: 'NPS',
    license: 'Public domain',
    licenseUrl: '',
    page: 'https://commons.wikimedia.org/wiki/File:Courthouse_at_Independence,_MIssouri._Part_of_the_old_square_where_emigrant_wagon_trains_in_the_1840%27s_began_their_journey_west._(65952a8b-155d-451f-678a-411a1f47b0c4).JPG',
  },
  kansas: {
    file: 'kansas.webp',
    alt: 'The Kansas River at Topeka, near where the Pappan ferry ran',
    author: 'Mike Linksvayer',
    license: 'CC0',
    licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
    page: 'https://commons.wikimedia.org/wiki/File:Topeka_skyline_and_Kansas_River.jpg',
  },
  bigBlue: {
    file: 'bigBlue.webp',
    alt: 'Alcove Spring, water falling over a rock ledge',
    author: 'PowercatPark',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Alcove_Spring,_Marshall_County,_Kansas.jpg',
  },
  platte: {
    file: 'platte.webp',
    alt: 'A sod-roofed blacksmith shop rebuilt at Fort Kearny',
    author: 'Patricia DuBose Duncan',
    license: 'Public domain',
    licenseUrl: '',
    page: 'https://commons.wikimedia.org/wiki/File:BLACKSMITH_SHOP_OF_SOD_AND_FRAME_CONSTRUCTION_AT_FORT_KEARNY_AT_KEARNY,_NEBRASKA._RESTORED_BY_THE_STATE_OF_NEBRASKA..._-_NARA_-_557211.jpg',
  },
  courthouse: {
    file: 'courthouse.webp',
    alt: 'Courthouse Rock and Jail Rock rising over Nebraska farm fields',
    author: 'Chris Light',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Court_House_n_Jail_Rocks_P7170198.jpg',
  },
  chimney: {
    file: 'chimney.webp',
    alt: 'Chimney Rock, its tall spire on a cone of clay',
    author: 'Mike Tigas from Columbia, MO, United States',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Chimney_Rock_NE.jpg',
  },
  scotts: {
    file: 'scotts.webp',
    alt: 'Scotts Bluff National Monument',
    author: 'Doug Kerr from Albany, NY, United States',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Scotts_Bluff_National_Monument_-_Nebraska_(14439451582).jpg',
  },
  laramie: {
    file: 'laramie.webp',
    alt: 'A covered wagon by the old barracks at Fort Laramie',
    author: 'DimiTalen',
    license: 'CC0',
    licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
    page: 'https://commons.wikimedia.org/wiki/File:Cavalry_barracks_with_covered_wagon,_Fort_Laramie_National_Historic_Site,_2009.jpg',
  },
  indRock: {
    file: 'indRock.webp',
    alt: 'Independence Rock, a long, low dome of granite',
    author: 'Goretexguy',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    page: 'https://commons.wikimedia.org/wiki/File:Independence_Rock,_Wyoming,_USA,_July_2015.jpg',
  },
  southPass: {
    file: 'southPass.webp',
    alt: 'South Pass, a broad open saddle on the Continental Divide',
    author: 'NPS',
    license: 'Public domain',
    licenseUrl: '',
    page: 'https://commons.wikimedia.org/wiki/File:This_broad_open_saddle_called_South_Pass_in_Wyoming_located_on_the_continental_divide_is_one_of_the_high_points_along_the_Oregon_(f87089a1-155d-451f-67c6-1277b1f30ec3).JPG',
  },
  green: {
    file: 'green.webp',
    alt: 'The Green River in Wyoming, in winter',
    author: 'Milonica',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Green_River_and_Palisades_Wyoming.jpg',
  },
  fortHall: {
    file: 'fortHall.webp',
    alt: 'The Fort Hall replica in Pocatello, Idaho',
    author: 'NPS Staff',
    license: 'Public domain',
    licenseUrl: '',
    page: 'https://commons.wikimedia.org/wiki/File:A-11._Fort_Hall_Replica_Museum_(3002_Alvord_Loop,_Upper_Level_Ross_Park,_Pocatello,_ID)_on_the_California_and_Oregon_National_Historic_Trails_(2008)_(f245c488-429d-4c53-a361-9ded73714153).jpg',
  },
  threeIsland: {
    file: 'threeIsland.webp',
    alt: 'The Snake River and its islands at Three Island Crossing',
    author: 'NPS Staff',
    license: 'Public domain',
    licenseUrl: '',
    page: 'https://commons.wikimedia.org/wiki/File:A-29._Three_Island_Crossing_Overlook_and_Trail_Ruts_(Glenns_Ferry)_on_the_Oregon_National_Historic_Trail_(2007)_(b0d2c709-93e5-41c0-8570-0016f8b4dc45).jpg',
  },
  fortBoise: {
    file: 'fortBoise.webp',
    alt: 'The Old Fort Boise replica in Parma, Idaho',
    author: 'NPS Staff',
    license: 'Public domain',
    licenseUrl: '',
    page: 'https://commons.wikimedia.org/wiki/File:A-34._Fort_Boise_Replica_Site_(Old_Fort_Boise_Park,_Parma,_ID)_on_the_Oregon_National_Historic_Trail_(2007)_(de08c19e-3ff5-4829-af94-85a841b9bda9).jpg',
  },
  blue: {
    file: 'blue.webp',
    alt: 'Oregon Trail wagon ruts in the Blue Mountains',
    author: 'Ian Poellet',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Oregon_Trail_ruts_1_-_Blue_Mountains_Oregon.jpg',
  },
  dalles: {
    file: 'dalles.webp',
    alt: 'The Columbia River at The Dalles, photographed by Carleton Watkins in 1867',
    author: 'Carleton E. Watkins',
    license: 'CC0',
    licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
    page: 'https://commons.wikimedia.org/wiki/File:Carleton_E._Watkins,_Mt._Hood_and_the_Dalles,_Columbia_River,_1867,_NGA_92379.jpg',
  },
  oregonCity: {
    file: 'oregonCity.webp',
    alt: 'Willamette Falls at Oregon City',
    author: 'PortlandAppraisalBlog',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Willamette_Falls_horseshoe_in_high_flow_Oregon_City_2026.jpg',
  },
};
