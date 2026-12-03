/**
 * Credits for the real photos in `../photos/` (generated; one per place or lesson key). Every photo
 * is from Wikimedia Commons under a license that allows reuse with credit (CC0, public domain,
 * CC BY or CC BY-SA); `page` is its Commons page, where its full license and history are. The
 * files were scaled down and saved as WebP, which CC BY-SA allows with the credit kept. Data only.
 */
export interface PhotoCredit {
  /** The file in `../photos/`. */
  file: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  author: string;
  license: string;
  licenseUrl: string;
  page: string;
}

export const PHOTO_CREDITS: Record<string, PhotoCredit> = {
  "place:tokyo": {
    "file": "place-tokyo.webp",
    "alt": "Tokyo skyscrapers with Mount Fuji behind",
    "author": "Morio",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Skyscrapers_of_Shinjuku_2009_January.jpg"
  },
  "place:beijing": {
    "file": "place-beijing.webp",
    "alt": "A gate of the Forbidden City in Beijing",
    "author": "user:kallgan",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Forbidden_City_Beijing_Shenwumen_Gate.JPG"
  },
  "place:agra": {
    "file": "place-agra.webp",
    "alt": "The Taj Mahal in Agra",
    "author": "Yann; edited by Jim Carter",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Taj_Mahal_(Edited).jpeg"
  },
  "place:seoul": {
    "file": "place-seoul.webp",
    "alt": "Seoul lit up at night",
    "author": "Joon Kyu Park",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Seoul_(175734251).jpeg"
  },
  "place:hanoi": {
    "file": "place-hanoi.webp",
    "alt": "Hoan Kiem Lake in Hanoi",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:H%E1%BB%93_Ho%C3%A0n_Ki%E1%BA%BFm.jpg"
  },
  "place:singapore": {
    "file": "place-singapore.webp",
    "alt": "Marina Bay Sands in Singapore at dusk",
    "author": "Someformofhuman",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_in_the_evening_-_20101120.jpg"
  },
  "place:siemreap": {
    "file": "place-siemreap.webp",
    "alt": "Angkor Wat near Siem Reap",
    "author": "Bjørn Christian Tørrissen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Angkor_Wat.jpg"
  },
  "place:london": {
    "file": "place-london.webp",
    "alt": "London with Big Ben and the London Eye",
    "author": "Colin",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg"
  },
  "place:rome": {
    "file": "place-rome.webp",
    "alt": "The Colosseum in Rome",
    "author": "FeaturedPics",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Colosseo_2020.jpg"
  },
  "place:athens": {
    "file": "place-athens.webp",
    "alt": "The Parthenon in Athens",
    "author": "Steve Swayne",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:The_Parthenon_in_Athens.jpg"
  },
  "place:amsterdam": {
    "file": "place-amsterdam.webp",
    "alt": "The canals of Amsterdam from the air",
    "author": "Andrés Barrios",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Imagen_de_los_canales_conc%C3%A9ntricos_en_%C3%81msterdam.png"
  },
  "place:istanbul": {
    "file": "place-istanbul.webp",
    "alt": "Hagia Sophia in Istanbul",
    "author": "Arild Vågen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Mars_2013.jpg"
  },
  "place:berlin": {
    "file": "place-berlin.webp",
    "alt": "The Brandenburg Gate in Berlin at night",
    "author": "Thomas Wolf, www.foto-tw.de",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Brandenburger_Tor_abends.jpg"
  },
  "place:prague": {
    "file": "place-prague.webp",
    "alt": "Prague Castle above the river",
    "author": "Moyan Brenn from Italy",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Prague_(6365119737).jpg"
  },
  "place:oslo": {
    "file": "place-oslo.webp",
    "alt": "The Oslo Opera House by the water",
    "author": "Helge Høifødt",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Oslo_Opera_House_seen_from_Langkaia.JPG"
  },
  "place:venice": {
    "file": "place-venice.webp",
    "alt": "The Grand Canal in Venice",
    "author": "Wolfgang Moroder",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg"
  },
  "place:newyork": {
    "file": "place-newyork.webp",
    "alt": "The Empire State Building in New York",
    "author": "Dllu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_(cropped).jpg"
  },
  "place:ottawa": {
    "file": "place-ottawa.webp",
    "alt": "Parliament Hill in Ottawa",
    "author": "David Samuel, User:Hellodavey1902",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Parliament_Hill,_Ottawa.jpg"
  },
  "place:sanjose": {
    "file": "place-sanjose.webp",
    "alt": "The National Theatre in San José",
    "author": "MadriCR",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Teatro_Nacional_de_Costa_Rica.jpg"
  },
  "place:rio": {
    "file": "place-rio.webp",
    "alt": "Rio de Janeiro from above",
    "author": "Rafael Rabello de Barros",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Cidade_Maravilhosa.jpg"
  },
  "place:manaus": {
    "file": "place-manaus.webp",
    "alt": "The Amazon Theatre in Manaus",
    "author": "H. Langos (User:hl)",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Teatro_Amazonas.jpg"
  },
  "place:santiago": {
    "file": "place-santiago.webp",
    "alt": "Santiago with the Andes behind",
    "author": "Metaforico at Portuguese Wikipedia.",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Santiago_de_Chile.jpg"
  },
  "place:lapaz": {
    "file": "place-lapaz.webp",
    "alt": "La Paz in its mountain valley",
    "author": "Phil Whitehouse",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:La_Paz_Bolivia.jpg"
  },
  "place:bogota": {
    "file": "place-bogota.webp",
    "alt": "Bogotá from Monserrate",
    "author": "Stefhaniapl95",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Bogot%C3%A1_desde_Monserrate.jpg"
  },
  "place:iguazu": {
    "file": "place-iguazu.webp",
    "alt": "The Iguazu Falls",
    "author": "Martin St-Amant (S23678)",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Iguazu_D%C3%A9cembre_2007_-_Panorama_3.jpg"
  },
  "place:sydney": {
    "file": "place-sydney.webp",
    "alt": "Sydney Opera House and Harbour Bridge",
    "author": "Benh LIEU SONG (Flickr)",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sydney_Opera_House_and_Harbour_Bridge_Dusk_(2)_2019-06-21.jpg"
  },
  "place:uluru": {
    "file": "place-uluru.webp",
    "alt": "Uluru in the red desert",
    "author": "Corey Leopold",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Uluru,_helicopter_view,_cropped.jpg"
  },
  "place:rapanui": {
    "file": "place-rapanui.webp",
    "alt": "A row of moai on Rapa Nui",
    "author": "Rivi",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Ahu_Tongariki.jpg"
  },
  "place:honolulu": {
    "file": "place-honolulu.webp",
    "alt": "Honolulu and Diamond Head",
    "author": "Eric Barsby",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Diamond_Head_Honolulu.jpg"
  },
  "pyramids": {
    "file": "pyramids.webp",
    "alt": "The pyramids of Giza",
    "author": "Ricardo Liberato",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:All_Gizah_Pyramids.jpg"
  },
  "animal:camel": {
    "file": "animal-camel.webp",
    "alt": "A camel",
    "author": "Jjron",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:07._Camel_Profile,_near_Silverton,_NSW,_07.07.2007.jpg"
  },
  "river:nile": {
    "file": "river-nile.webp",
    "alt": "A sailboat on the Nile at sunset",
    "author": "RndmCrs",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Felucca_on_the_Nile.jpg"
  },
  "pharaohs": {
    "file": "pharaohs.webp",
    "alt": "Tutankhamun's golden mask",
    "author": "Roland Unger",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:CairoEgMuseumTaaMaskMostlyPhotographed.jpg"
  },
  "khufu": {
    "file": "khufu.webp",
    "alt": "The Great Pyramid of Khufu",
    "author": "Nina",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Kheops-Pyramid.jpg"
  },
  "animal:lion": {
    "file": "animal-lion.webp",
    "alt": "A lion resting in the grass",
    "author": "Kevin Pluck",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Lion_waiting_in_Namibia.jpg"
  },
  "mtkenya": {
    "file": "mtkenya.webp",
    "alt": "The peaks of Mount Kenya",
    "author": "Hdahlmo~commonswiki",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Mount_Kenya.jpg"
  },
  "flatmountain": {
    "file": "flatmountain.webp",
    "alt": "Table Mountain above the sea",
    "author": "Danie van der Merwe",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Table_Mountain_DanieVDM.jpg"
  },
  "capetown:animal:penguin": {
    "file": "capetown-animal-penguin.webp",
    "alt": "An African penguin",
    "author": "Bl1zz4rd-editor",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:African_penguin_side_profile.jpg"
  },
  "mandela": {
    "file": "mandela.webp",
    "alt": "The prison on Robben Island",
    "author": "Carolina Ödman",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Robben_Island.jpg"
  },
  "southtip": {
    "file": "southtip.webp",
    "alt": "A sign at the southern tip of Africa",
    "author": "Piet Makwas",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Cape_Agulhas.jpg"
  },
  "jemaa": {
    "file": "jemaa.webp",
    "alt": "Jemaa el-Fnaa square at night",
    "author": "Hamed Gamaoun",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Jemaa_el-Fnaa.jpg"
  },
  "coffeehome": {
    "file": "coffeehome.webp",
    "alt": "An Ethiopian coffee ceremony",
    "author": "Adanech Mamo",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Ethiopian_coffee_ceremony.jpg"
  },
  "lucy": {
    "file": "lucy.webp",
    "alt": "The bones of Lucy",
    "author": "120",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Lucy_blackbg.jpg"
  },
  "river:zambezi": {
    "file": "river-zambezi.webp",
    "alt": "The Zambezi River",
    "author": "Kolleggerium",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Zambezi_River.jpg"
  },
  "animal:lemur": {
    "file": "animal-lemur.webp",
    "alt": "A ring-tailed lemur",
    "author": "Charles J. Sharp",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Ring-tailed_lemur_(Lemur_catta).jpg"
  },
  "baobab": {
    "file": "baobab.webp",
    "alt": "The Avenue of the Baobabs",
    "author": "Frank Vassen",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:All%C3%A9e_des_Baobabs_near_Morondava,_Madagascar.jpg"
  },
  "cocoa": {
    "file": "cocoa.webp",
    "alt": "A cocoa pod cut open",
    "author": "Keith Weller, USDA ARS",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Cacao-pod-k4636-14.jpg"
  },
  "nkrumah": {
    "file": "nkrumah.webp",
    "alt": "The Kwame Nkrumah memorial park in Accra",
    "author": "Goldenwabbit",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kwame_Nkrumah_Mausoleum.jpg"
  },
  "goldcoast": {
    "file": "goldcoast.webp",
    "alt": "Cape Coast Castle",
    "author": "Efua",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Cape_Coast_Castle.jpg"
  },
  "kilimanjaro": {
    "file": "kilimanjaro.webp",
    "alt": "Snowy Mount Kilimanjaro",
    "author": "Unknown author",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mt._Kilimanjaro_12.2006.jpg"
  },
  "stonetown": {
    "file": "stonetown.webp",
    "alt": "A carved wooden door in Zanzibar",
    "author": "J. van Beemen at Dutch Wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Zanzibar_door.jpg"
  },
  "mansamusa": {
    "file": "mansamusa.webp",
    "alt": "Mansa Musa on an old map",
    "author": "attributed to Abraham Cresques",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg"
  },
  "sahara": {
    "file": "sahara.webp",
    "alt": "The Sahara seen from space",
    "author": "NASA",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Sahara_satellite_hires.jpg"
  },
  "japanislands": {
    "file": "japanislands.webp",
    "alt": "The islands of Japan from space",
    "author": "NASA SeaWiFS Project and ORBIMAGE",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Satellite_View_of_Japan_1999.jpg"
  },
  "greatwall": {
    "file": "greatwall.webp",
    "alt": "The Great Wall of China",
    "author": "Severin.stalder",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:The_Great_Wall_of_China_at_Jinshanling-edit.jpg"
  },
  "animal:panda": {
    "file": "animal-panda.webp",
    "alt": "A giant panda",
    "author": "J. Patrick Fischer",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Grosser_Panda.JPG"
  },
  "wall2000": {
    "file": "wall2000.webp",
    "alt": "The Great Wall on green hills",
    "author": "Samxli",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:GreatWall_2004_Summer_4.jpg"
  },
  "tajmahal": {
    "file": "tajmahal.webp",
    "alt": "The Taj Mahal",
    "author": "Yann; edited by Jim Carter",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Taj_Mahal_(Edited).jpeg"
  },
  "animal:tiger": {
    "file": "animal-tiger.webp",
    "alt": "A tiger walking",
    "author": "Charles J. Sharp",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Walking_tiger_female.jpg"
  },
  "shahjahan": {
    "file": "shahjahan.webp",
    "alt": "The Taj Mahal seen from Agra Fort",
    "author": "Arefin.86",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Taj_Mahal_from_Agra_Fort.jpg"
  },
  "animal:elephant-th": {
    "file": "animal-elephant-th.webp",
    "alt": "An Asian elephant",
    "author": "Yathin S Krishnappa",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Elephas_maximus_(Bandipur).jpg"
  },
  "floatingmarket": {
    "file": "floatingmarket.webp",
    "alt": "Boats at a floating market",
    "author": "Dennis G. Jarvis",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Damnoen_Saduak_floating_market.jpg"
  },
  "ayutthaya": {
    "file": "ayutthaya.webp",
    "alt": "Old temple ruins at Ayutthaya",
    "author": "Gzzz",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Wat_Mahathat_Ayutthaya.jpg"
  },
  "kimchi": {
    "file": "kimchi.webp",
    "alt": "A plate of kimchi",
    "author": "jqn (a flickr user)",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Korean.food-Kimchi-01.jpg"
  },
  "changdeok": {
    "file": "changdeok.webp",
    "alt": "Changdeokgung Palace",
    "author": "Goodbye4ever",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Changdeokgung.jpg"
  },
  "everest": {
    "file": "everest.webp",
    "alt": "Mount Everest",
    "author": "Luca Galuzzi (Lucag)",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Everest_North_Face_toward_Base_Camp_Tibet_Luca_Galuzzi_2006.jpg"
  },
  "sherpa": {
    "file": "sherpa.webp",
    "alt": "Namche Bazaar, a Sherpa town",
    "author": "Gurkhanabin",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Namche_Bazaar.jpg"
  },
  "halong": {
    "file": "halong.webp",
    "alt": "The rocky islands of Ha Long Bay",
    "author": "Ondřej Žváček",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay.jpg"
  },
  "pho": {
    "file": "pho.webp",
    "alt": "A bowl of pho noodle soup",
    "author": "Kham Tran - www.khamtran.com",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Pho-Beef-Noodles-2008.jpg"
  },
  "petra": {
    "file": "petra.webp",
    "alt": "The Treasury at Petra",
    "author": "Graham Racher, edited by MrPanyGoff",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Al_Khazneh_Petra_edit_2.jpg"
  },
  "nabataeans": {
    "file": "nabataeans.webp",
    "alt": "The Monastery at Petra",
    "author": "TalaSharaf",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Petra_Monastery.jpg"
  },
  "deadsea": {
    "file": "deadsea.webp",
    "alt": "The Dead Sea",
    "author": "David Shankbone",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Dead_Sea_by_David_Shankbone.jpg"
  },
  "citystate": {
    "file": "citystate.webp",
    "alt": "The Merlion and the Singapore skyline",
    "author": "Unwicked",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Singapore_Skyline_2019-10.jpg"
  },
  "sgbotanic": {
    "file": "sgbotanic.webp",
    "alt": "The Singapore Botanic Gardens",
    "author": "Songpyeon",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Singapore_Botanic_Gardens.jpg"
  },
  "borobudur": {
    "file": "borobudur.webp",
    "alt": "Borobudur temple",
    "author": "Gunawan Kartapranata",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Borobudur-Nothwest-view.jpg"
  },
  "animal:komodo": {
    "file": "animal-komodo.webp",
    "alt": "A Komodo dragon",
    "author": "Mark Dumont",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Komodo_dragon_with_tongue.jpg"
  },
  "genghis": {
    "file": "genghis.webp",
    "alt": "The giant Genghis Khan statue",
    "author": "Martin Vorel",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Genghis_Khan_Equestrian_Statue.jpg"
  },
  "gobi": {
    "file": "gobi.webp",
    "alt": "Sand dunes in the Gobi Desert",
    "author": "Unknown author",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Gobi_Desert.jpg"
  },
  "ger": {
    "file": "ger.webp",
    "alt": "A Mongolian ger",
    "author": "Mark Fischer",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mongolian_Ger.jpg"
  },
  "angkor": {
    "file": "angkor.webp",
    "alt": "Angkor Wat",
    "author": "Bjørn Christian Tørrissen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Angkor_Wat.jpg"
  },
  "eiffel": {
    "file": "eiffel.webp",
    "alt": "The Eiffel Tower",
    "author": "Benh LIEU SONG",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Tour_Eiffel_Wikimedia_Commons.jpg"
  },
  "river:seine": {
    "file": "river-seine.webp",
    "alt": "The Seine and the Eiffel Tower",
    "author": "Zinneke",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Seine_and_Eiffel_Tower_from_Tour_Saint_Jacques_2013-08.JPG"
  },
  "bigben": {
    "file": "bigben.webp",
    "alt": "The Big Ben clock tower",
    "author": "Diliff",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Clock_Tower_-_Palace_of_Westminster,_London_-_May_2007.jpg"
  },
  "river:thames": {
    "file": "river-thames.webp",
    "alt": "Tower Bridge on the Thames",
    "author": "Colin",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Tower_Bridge_from_Shad_Thames.jpg"
  },
  "westminster": {
    "file": "westminster.webp",
    "alt": "Westminster Abbey",
    "author": "Σπάρτακος",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Westminster-Abbey.JPG"
  },
  "colosseum": {
    "file": "colosseum.webp",
    "alt": "The Colosseum",
    "author": "FeaturedPics",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Colosseo_2020.jpg"
  },
  "food:pasta": {
    "file": "food-pasta.webp",
    "alt": "A plate of spaghetti",
    "author": "Benreis",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Spaghetti_al_Pomodoro.JPG"
  },
  "acropolis": {
    "file": "acropolis.webp",
    "alt": "The Parthenon on the Acropolis",
    "author": "Steve Swayne",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:The_Parthenon_in_Athens.jpg"
  },
  "olympics1896": {
    "file": "olympics1896.webp",
    "alt": "The marble Olympic stadium in Athens",
    "author": "Danbu14",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Panathenaic_Stadium.jpg"
  },
  "canals1600": {
    "file": "canals1600.webp",
    "alt": "A canal in Amsterdam",
    "author": "Ondřej Žváček",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Herengracht.jpg"
  },
  "twocontinents": {
    "file": "twocontinents.webp",
    "alt": "The Bosphorus Bridge",
    "author": "Jorge1767",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Bosphorus_Bridge.jpg"
  },
  "hagiasophia": {
    "file": "hagiasophia.webp",
    "alt": "Hagia Sophia",
    "author": "Arild Vågen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Mars_2013.jpg"
  },
  "constantinople": {
    "file": "constantinople.webp",
    "alt": "The old walls of Istanbul",
    "author": "Kyle Magnuson",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Walls_of_Constantinople.jpg"
  },
  "prado": {
    "file": "prado.webp",
    "alt": "The Prado Museum",
    "author": "Emilio J. Rodríguez Posada",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Museo_del_Prado_2016_(25185969599).jpg"
  },
  "museumisland": {
    "file": "museumisland.webp",
    "alt": "Museum Island in Berlin",
    "author": "Michael Fiedler",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Museumsinsel_Berlin.jpg"
  },
  "astroclock": {
    "file": "astroclock.webp",
    "alt": "The Prague astronomical clock",
    "author": "C1815",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Prague_Astronomical_Clock.jpg"
  },
  "charlesbridge": {
    "file": "charlesbridge.webp",
    "alt": "Charles Bridge in Prague",
    "author": "Hareco",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Charles_Bridge.jpg"
  },
  "fjords": {
    "file": "fjords.webp",
    "alt": "A deep fjord in Norway",
    "author": "Frédéric de Goldschmidt www.frederic.net",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Geirangerfjord_(6-2007).jpg"
  },
  "geysers": {
    "file": "geysers.webp",
    "alt": "A geyser erupting",
    "author": "Andreas Tille",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Strokkur_geyser_eruption,_close-up_view.jpg"
  },
  "althing": {
    "file": "althing.webp",
    "alt": "Thingvellir in Iceland",
    "author": "JJ.sandal",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:%C3%9Eingvellir.jpg"
  },
  "gondola": {
    "file": "gondola.webp",
    "alt": "A gondola in Venice",
    "author": "Globe Master - SideEffect",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Gondola_in_Venice.jpg"
  },
  "marcopolo": {
    "file": "marcopolo.webp",
    "alt": "Marco Polo",
    "author": "[1], but also many other copies online.",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Marco_Polo_portrait.jpg"
  },
  "liberty": {
    "file": "liberty.webp",
    "alt": "The Statue of Liberty",
    "author": "Elcobbola",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Statue_of_Liberty_7.jpg"
  },
  "animal:beaver": {
    "file": "animal-beaver.webp",
    "alt": "A beaver",
    "author": "Steve from Washington, DC, USA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:American_Beaver.jpg"
  },
  "animal:moose": {
    "file": "animal-moose.webp",
    "alt": "A moose",
    "author": "USDA Forest Service",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Moose_superior.jpg"
  },
  "maplesyrup": {
    "file": "maplesyrup.webp",
    "alt": "A bottle of maple syrup",
    "author": "User:Miguel Andrade",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Maple_syrup.jpg"
  },
  "tacos": {
    "file": "tacos.webp",
    "alt": "A plate of tacos",
    "author": "T.Tseng",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Tacos_al_pastor.jpg"
  },
  "xochimilco": {
    "file": "xochimilco.webp",
    "alt": "Colorful boats at Xochimilco",
    "author": "JorgeBRAZIL",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Xochimilco_trajineras.jpg"
  },
  "panamacanal": {
    "file": "panamacanal.webp",
    "alt": "A ship in the Panama Canal",
    "author": "Haakon S. Krohn",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Miraflores_Locks.jpg"
  },
  "biggestcaribbean": {
    "file": "biggestcaribbean.webp",
    "alt": "Cuba seen from space",
    "author": "Unknown author",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Cuba_satellite.jpg"
  },
  "quebec1608": {
    "file": "quebec1608.webp",
    "alt": "The old city walls of Quebec",
    "author": "Adam Bishop",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Quebec_City_walls.jpg"
  },
  "bluemountains": {
    "file": "bluemountains.webp",
    "alt": "The Blue Mountains of Jamaica",
    "author": "Wolmadrian",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Blue_Mountains,_Jamaica.jpg"
  },
  "chichen": {
    "file": "chichen.webp",
    "alt": "The pyramid at Chichen Itza",
    "author": "Daniel Schwen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Chichen_Itza_3.jpg"
  },
  "maya": {
    "file": "maya.webp",
    "alt": "The Maya city of Uxmal",
    "author": "Unknown author",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Uxmal.jpg"
  },
  "animal:sloth": {
    "file": "animal-sloth.webp",
    "alt": "A three-toed sloth",
    "author": "Christian Mehlführer, User:Chmehl",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Bradypus_variegatus.jpg"
  },
  "redeemer": {
    "file": "redeemer.webp",
    "alt": "Christ the Redeemer above Rio",
    "author": "Arne Müseler",
    "license": "CC BY-SA 3.0 de",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Christ_the_Redeemer_-_Cristo_Redentor.jpg"
  },
  "redeemer1931": {
    "file": "redeemer1931.webp",
    "alt": "The Christ the Redeemer statue",
    "author": "Sean Vivek Crasto",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Cristo_Redentor_-_Rio.jpg"
  },
  "machupicchu": {
    "file": "machupicchu.webp",
    "alt": "Machu Picchu",
    "author": "Pedro Szekely",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Peru.jpg"
  },
  "animal:llama": {
    "file": "animal-llama.webp",
    "alt": "A llama lying down",
    "author": "Johann \"nojhan\" Dréo",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Llama_lying_down.jpg"
  },
  "incacapital": {
    "file": "incacapital.webp",
    "alt": "The Inca walls of Sacsayhuamán",
    "author": "User Wolfgangbeyer on de.wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Sacsayhuaman.jpg"
  },
  "tango": {
    "file": "tango.webp",
    "alt": "People dancing the tango",
    "author": "Zabara Alexander from Moscow, Russia",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Tango_dancers.jpg"
  },
  "pampas": {
    "file": "pampas.webp",
    "alt": "The grassy pampas",
    "author": "Santiago..2100",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Pampa.jpg"
  },
  "equatorcountry": {
    "file": "equatorcountry.webp",
    "alt": "The Middle of the World monument",
    "author": "Yakult",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Mitad_del_Mundo.jpg"
  },
  "animal:tortoise": {
    "file": "animal-tortoise.webp",
    "alt": "A Galápagos giant tortoise",
    "author": "Matthew Field",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Galapagos_giant_tortoise_Geochelone_elephantopus.jpg"
  },
  "amazon": {
    "file": "amazon.webp",
    "alt": "The Amazon rainforest from space",
    "author": "Pfly",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Amazon_rainforest.jpg"
  },
  "river:amazon": {
    "file": "river-amazon.webp",
    "alt": "The Amazon River",
    "author": "בן הטבע (Hebrew Wikipedia user)",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Amazon_River.jpg"
  },
  "atacama": {
    "file": "atacama.webp",
    "alt": "A map of the Atacama Desert",
    "author": "CIA",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Atacama_desert.jpg"
  },
  "iguazu": {
    "file": "iguazu.webp",
    "alt": "The Iguazu Falls from above",
    "author": "Enaldo Valadares",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Iguazu_Cataratas2.jpg"
  },
  "animal:coati": {
    "file": "animal-coati.webp",
    "alt": "A coati",
    "author": "Andrew Magill",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Nasua_nasua.jpg"
  },
  "animal:kangaroo": {
    "file": "animal-kangaroo.webp",
    "alt": "A kangaroo",
    "author": "Mark Wagner, from a photo by Lilly M",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kangaroo_Australia_01_11_2008_-_retouch.JPG"
  },
  "operahouse": {
    "file": "operahouse.webp",
    "alt": "Sydney Opera House at night",
    "author": "Diliff",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sydney_Opera_House_-_Dec_2008.jpg"
  },
  "animal:koala": {
    "file": "animal-koala.webp",
    "alt": "A koala in a tree",
    "author": "Diliff",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Koala_climbing_tree.jpg"
  },
  "opera1973": {
    "file": "opera1973.webp",
    "alt": "The sails of Sydney Opera House",
    "author": "Roybb95~commonswiki",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Sydney_Opera_House_Sails.jpg"
  },
  "animal:kiwi": {
    "file": "animal-kiwi.webp",
    "alt": "A kiwi bird",
    "author": "Maungatautari Ecological Island Trust",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:TeTuatahianui.jpg"
  },
  "antarctica:animal:penguin": {
    "file": "antarctica-animal-penguin.webp",
    "alt": "Emperor penguins with a chick",
    "author": "Ian Duffy from UK",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Aptenodytes_forsteri_-Snow_Hill_Island,_Antarctica_-adults_and_juvenile-8.jpg"
  },
  "treaty1959": {
    "file": "treaty1959.webp",
    "alt": "McMurdo Station in Antarctica",
    "author": "Gaelen Marsden",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:McMurdo_Station.jpg"
  },
  "uluru": {
    "file": "uluru.webp",
    "alt": "Uluru",
    "author": "User:Huntster",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Uluru_(Helicopter_view)-crop.jpg"
  },
  "birdofparadise": {
    "file": "birdofparadise.webp",
    "alt": "A bird-of-paradise",
    "author": "Cliff (Flickr)",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Paradisaea_raggiana.jpg"
  },
  "moai": {
    "file": "moai.webp",
    "alt": "Moai statues on a hillside",
    "author": "Aurbina",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Moai_Rano_raraku.jpg"
  },
  "rapanui": {
    "file": "rapanui.webp",
    "alt": "The Rano Raraku crater",
    "author": "Makemake at de.wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Rano_Raraku.jpg"
  },
  "lavavolcano": {
    "file": "lavavolcano.webp",
    "alt": "Glowing lava flowing",
    "author": "Brocken Inaglory",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:P%C4%81hoehoe_and_Aa_flows_at_Hawaii.jpg"
  },
  "surfing": {
    "file": "surfing.webp",
    "alt": "A surfer in Hawaii",
    "author": "Cpl. Megan L. Stiner, U.S. Marine Corps",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Surfing_in_Hawaii.jpg"
  },
  "place:cairo": {
    "file": "place-cairo.webp",
    "alt": "The Nile in Cairo",
    "author": "Ghaly",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Nile_in_Cairo.jpg"
  },
  "place:capetown": {
    "file": "place-capetown.webp",
    "alt": "Cape Town under Table Mountain",
    "author": "Daniel Case",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Cape_Town_City_Bowl_and_Table_Mountain_at_dawn.jpg"
  },
  "place:marrakesh": {
    "file": "place-marrakesh.webp",
    "alt": "The Koutoubia Mosque in Marrakesh",
    "author": "Baca12",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mosqu%C3%A9e_de_la_Koutoubia_-_marakesh.jpg"
  },
  "place:addisababa": {
    "file": "place-addisababa.webp",
    "alt": "Addis Ababa City Hall at night",
    "author": "Marym1718",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Addis_Ababa_City_Hall_at_night.jpg"
  },
  "place:livingstone": {
    "file": "place-livingstone.webp",
    "alt": "Victoria Falls from the air",
    "author": "Diego Delso",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Cataratas_Victoria,_Zambia-Zimbabue,_2018-07-27,_DD_05.jpg"
  },
  "place:antananarivo": {
    "file": "place-antananarivo.webp",
    "alt": "Lake Anosy in Antananarivo",
    "author": "Sascha Grabow www.saschagrabow.com",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Lake_Anosy,_Central_Antananarivo,_Capital_of_Madagascar,_Photo_by_Sascha_Grabow.jpg"
  },
  "place:accra": {
    "file": "place-accra.webp",
    "alt": "A street in Accra",
    "author": "jbdodane",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Airport_City,_Greater_Accra_Street.jpg"
  },
  "place:zanzibar": {
    "file": "place-zanzibar.webp",
    "alt": "A sailboat at sunset off Zanzibar",
    "author": "Timothy A",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sail_Boat_Sunset_Stone_Town_Zanzibar_Oct26_OM3_1123.jpg"
  },
  "place:timbuktu": {
    "file": "place-timbuktu.webp",
    "alt": "An old drawing of camels arriving at Timbuktu",
    "author": "Drawn by Martin Bernatz after a sketch by Heinrich Barth",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:TIMBUKTU-EINZUG.jpg"
  },
  "place:bangkok": {
    "file": "place-bangkok.webp",
    "alt": "Wat Arun temple in Bangkok",
    "author": "Diego Delso",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Templo_Wat_Arun,_Bangkok,_Tailandia,_2013-08-22,_DD_30.jpg"
  },
  "place:kathmandu": {
    "file": "place-kathmandu.webp",
    "alt": "A pagoda in Kathmandu",
    "author": "Bijay Chaurasia",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Historic_Pagoda_Style_Architecture_in_Kathmandu_Durbar_Square-IMG_4069.jpg"
  },
  "place:amman": {
    "file": "place-amman.webp",
    "alt": "The Citadel in Amman",
    "author": "Diego Delso",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:View_of_the_Amman_Citadel,_Jordan4.jpg"
  },
  "place:yogyakarta": {
    "file": "place-yogyakarta.webp",
    "alt": "The Tugu monument in Yogyakarta",
    "author": "CEphoto, Uwe Aranas",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Yogyakarta_Indonesia_Tugu-Yogyakarta-02.jpg"
  },
  "place:ulaanbaatar": {
    "file": "place-ulaanbaatar.webp",
    "alt": "Ulaanbaatar city",
    "author": "Alexkom000",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:2024-10-18_Ulaanbaatar_1.jpg"
  },
  "place:madrid": {
    "file": "place-madrid.webp",
    "alt": "The Gran Vía in Madrid",
    "author": "Felipe Gabaldón",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Gran_V%C3%ADa_(Madrid)_1.jpg"
  },
  "place:reykjavik": {
    "file": "place-reykjavik.webp",
    "alt": "Hallgrímskirkja church in Reykjavík",
    "author": "Andreas Tille",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hallgr%C3%ADmskirkja.jpeg"
  },
  "place:mexicocity": {
    "file": "place-mexicocity.webp",
    "alt": "The Zócalo in Mexico City",
    "author": "ProtoplasmaKid",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Plaza_de_la_Constituci%C3%B3n_-_Z%C3%B3calo_de_la_Ciudad_de_M%C3%A9xico_-_6.jpg"
  },
  "place:havana": {
    "file": "place-havana.webp",
    "alt": "El Capitolio in Havana",
    "author": "Nigel Pacquette",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:El_Capitolio_Havana_Cuba.jpg"
  },
  "place:quebec": {
    "file": "place-quebec.webp",
    "alt": "Château Frontenac in Quebec City",
    "author": "Wilfredo Rodríguez (Wilfredor)",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Chateau_Frontenac_at_dusk_in_Quebec_City.jpg"
  },
  "animal:giraffe": {
    "file": "animal-giraffe.webp",
    "alt": "Three giraffes on the savanna",
    "author": "Byrdyak",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Three_giraffes_01.jpg"
  },
  "founded1070": {
    "file": "founded1070.webp",
    "alt": "The old red walls of Marrakesh",
    "author": "puffin11k from Mirfield, UK",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:City_Walls_Marrakech_(348957920).jpg"
  },
  "victoriafalls": {
    "file": "victoriafalls.webp",
    "alt": "Victoria Falls from the air",
    "author": "Diego Delso",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Cataratas_Victoria,_Zambia-Zimbabue,_2018-07-27,_DD_05.jpg"
  },
  "davidlivingstone": {
    "file": "davidlivingstone.webp",
    "alt": "The David Livingstone statue at Victoria Falls",
    "author": "Ninaras",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Livingstone_statue_at_Victoria_Falls,_Zimbabwean_side.jpg"
  },
  "island:eastafrica": {
    "file": "island-eastafrica.webp",
    "alt": "Madagascar seen from space",
    "author": "Unknown authorUnknown author",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Satellite_image_of_Madagascar_in_September_2003.jpg"
  },
  "mudmosques": {
    "file": "mudmosques.webp",
    "alt": "A mud-brick mosque in Timbuktu",
    "author": "KaTeznik",
    "license": "CC BY-SA 2.0 fr",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/fr/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Djingareiber_cour.jpg"
  },
  "manuscripts": {
    "file": "manuscripts.webp",
    "alt": "Old pages of a Timbuktu manuscript",
    "author": "Elias Altmimi",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Timbuktu-manuscripts-astronomy-mathematics.jpg"
  },
  "fuji": {
    "file": "fuji.webp",
    "alt": "Snowy Mount Fuji at sunrise",
    "author": "Romain Guy from San Francisco, USA",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Mount_Fuji_at_sunset,_March_2025.jpg"
  },
  "bullettrain": {
    "file": "bullettrain.webp",
    "alt": "A Shinkansen bullet train",
    "author": "Dllu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Line_scan_photo_of_Shinkansen_N700A_Series_Set_G13_in_2017,_car_16.png"
  },
  "sejong": {
    "file": "sejong.webp",
    "alt": "The statue of King Sejong in Seoul",
    "author": "Republic of Korea",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Statue_of_King_Sejong.jpg"
  },
  "eiffel1889": {
    "file": "eiffel1889.webp",
    "alt": "The Eiffel Tower in 1889",
    "author": "Louis-Emile Durandelle",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Louis-Emile_Durandelle,_The_Eiffel_Tower_-_State_of_the_Construction,_1888.jpg"
  },
  "doubledecker": {
    "file": "doubledecker.webp",
    "alt": "A red double-decker bus in London",
    "author": "Acabashi",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Bus_RT3871_Epping-Ongar-Railway_North_Weald_Station_Essex_England.jpg"
  },
  "gladiators": {
    "file": "gladiators.webp",
    "alt": "Inside the Colosseum",
    "author": "Erik Drost",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Colosseum_Arena_(5986632567).jpg"
  },
  "boot": {
    "file": "boot.webp",
    "alt": "Italy seen from space",
    "author": "Jacques Descloitres, MODIS Rapid Response Team, NASA/GSFC",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Satellite_image_of_Italy_in_March_2003.jpg"
  },
  "berlinwall": {
    "file": "berlinwall.webp",
    "alt": "A painted piece of the Berlin Wall",
    "author": "Pudelek (Marcin Szala)",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Berlin_Wall_near_East_Side_Gallery.JPG"
  },
  "amundsen": {
    "file": "amundsen.webp",
    "alt": "Amundsen's team at the South Pole in 1911",
    "author": "Unknown authorUnknown author",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Roald_Amundsen_and_Helmer_Hanssen_make_observations_at_the_South_Pole,_1911_(6890566753,_restored_version).jpg"
  },
  "animal:baldeagle": {
    "file": "animal-baldeagle.webp",
    "alt": "A bald eagle",
    "author": "AngMoKio",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Weisskopf_Seeadler_haliaeetus_leucocephalus_8_amk.jpg"
  },
  "isthmus": {
    "file": "isthmus.webp",
    "alt": "Panama seen from space",
    "author": "Jeff Schmaltz, MODIS Rapid Response Team, NASA/GSFC",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Satellite_image_of_Panama_in_March_2003.jpg"
  },
  "canal1914": {
    "file": "canal1914.webp",
    "alt": "Workers digging the Panama Canal",
    "author": "Unknown authorUnknown author",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Labourers_at_work_on_the_panama_canal_at_Culebra_Cut_1904.jpg"
  },
  "oldcars": {
    "file": "oldcars.webp",
    "alt": "An old red car in Havana",
    "author": "Dudva",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Classic_car_in_Havana.jpg"
  },
  "havanaforts": {
    "file": "havanaforts.webp",
    "alt": "Morro Castle at the mouth of Havana harbor",
    "author": "Edicion Jordi, Havana (publisher)",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Habana_-_Castillo_del_Morro_(1914).jpg"
  },
  "quebec:maplesyrup": {
    "file": "quebec-maplesyrup.webp",
    "alt": "A sugar shack where maple sap is boiled",
    "author": "Michel Rathwell from Cornwall, Canada",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sand_Road_Maple_Sugar_Farm_(13789389185).jpg"
  },
  "reggae": {
    "file": "reggae.webp",
    "alt": "A statue of Bob Marley in Kingston",
    "author": "Avda",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Bob_Marley_-_Statue_-_Kingston_-_Jamaica.jpg"
  },
  "southofcuba": {
    "file": "southofcuba.webp",
    "alt": "Jamaica seen from space",
    "author": "Jacques Descloitres, MODIS Land Rapid Response Team, NASA/GSFC",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Satellite_image_of_Jamaica_in_November_2001.jpg"
  },
  "yucatan": {
    "file": "yucatan.webp",
    "alt": "A cenote, a pool in the rock of the Yucatán",
    "author": "Bernard DUPONT",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Cenote_Zaci_Yucatan_2008.jpg"
  },
  "animal:toucan": {
    "file": "animal-toucan.webp",
    "alt": "A toucan",
    "author": "Giles Laurent",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:006_Toco_toucan_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent.jpg"
  },
  "sugarloaf": {
    "file": "sugarloaf.webp",
    "alt": "The cable car to Sugarloaf Mountain",
    "author": "Diego Baravelli",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Bondinho_do_P%C3%A3o_de_A%C3%A7%C3%BAcar_by_Diego_Baravelli.jpg"
  },
  "inca": {
    "file": "inca.webp",
    "alt": "A fitted Inca stone wall at Machu Picchu",
    "author": "Diego Delso",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Per%C3%BA,_2015-07-30,_DD_43.JPG"
  },
  "highequator": {
    "file": "highequator.webp",
    "alt": "Quito among the mountains",
    "author": "Ymblanter",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Quito_Panorama_of_El_Panecillo_from_Calle_Cuenca.jpg"
  },
  "meetingwaters": {
    "file": "meetingwaters.webp",
    "alt": "The dark and light rivers meeting near Manaus",
    "author": "Ana Claudia Jatahy - MTUR",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Meeting_of_Waters_(Manaus).jpg"
  },
  "highlapaz": {
    "file": "highlapaz.webp",
    "alt": "A cable car above La Paz",
    "author": "Parallelepiped09",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mi_Teleferico_small.jpg"
  },
  "titicaca": {
    "file": "titicaca.webp",
    "alt": "A floating reed island on Lake Titicaca",
    "author": "PIERRE ANDRE LECLERCQ",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Le_Lac_Titicaca_et_les_%C3%AEles_flottantes_des_Uros.-_P%C3%A9rou_(9).jpg"
  },
  "tiwanaku": {
    "file": "tiwanaku.webp",
    "alt": "The carved Gate of the Sun at Tiwanaku",
    "author": "Marc Davis",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Bolivia_-_Gate_of_the_Sun_detail_-_Tiwanaku_or_Tiahuanaco_02.jpg"
  },
  "goldmuseum": {
    "file": "goldmuseum.webp",
    "alt": "The golden Muisca raft",
    "author": "Tisquesusa",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Muisca_raft_-_detail_-_Museo_del_Oro,_Bogot%C3%A1.jpg"
  },
  "twoislands": {
    "file": "twoislands.webp",
    "alt": "New Zealand seen from space",
    "author": "Jacques Descloitres, MODIS Land Rapid Response Team at NASA GSFC",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Satellite_image_of_New_Zealand_in_December_2002.jpg"
  },
  "coldest": {
    "file": "coldest.webp",
    "alt": "The icy land of Antarctica",
    "author": "NASA/Christy Hansen",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:A_view_of_Antarctica%E2%80%99s_ice_sheet_and_mountains.jpeg"
  },
  "levuka": {
    "file": "levuka.webp",
    "alt": "The old main street of Levuka",
    "author": "Anton Leddin",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:BeachStreetLevuka.jpg"
  },
  "remoteisland": {
    "file": "remoteisland.webp",
    "alt": "The rocky coast of Rapa Nui",
    "author": "TravelingOtter",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Southeast_Coast_-_Easter_Island_(5955841841).jpg"
  },
  "state50": {
    "file": "state50.webp",
    "alt": "Iolani Palace in Honolulu",
    "author": "Unknown author",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Iolani_Palace_(1328).JPG"
  }
};
