/**
 * Magpie on the Map: what the child learns about a place when they land there. Data only.
 *
 * Every clue in `places.ts` has a lesson here, found by `${placeId}:${tag}` first and then by the
 * clue's `tag` (shared tags like "lang:es" share a lesson). `fact` is the clue told plainly (the
 * place overview shows it); `more` is the "Learn more" page. `{city}` and `{country}` are filled
 * in. A lesson's source is the clue's own source (its UNESCO page or the country's Britannica
 * article) unless it names one with `src`; `more` says nothing that source doesn't. Facts that can
 * change carry `changes: true`, like the clues.
 */

export interface Lesson {
  /** One plain sentence, under 110 characters. */
  fact: string;
  /** The "Learn more" text: one to three short sentences, under 280 characters. */
  more: string;
  /** A URL, when the lesson needs another source than the clue's. */
  src?: string;
  changes?: boolean;
}

const L = (
  fact: string,
  more: string,
  extra: { src?: string; changes?: boolean } = {},
): Lesson => ({
  fact,
  more,
  ...extra,
});

const money = (fact: string, more: string) => L(fact, more, { changes: true });

export const LESSONS: Record<string, Lesson> = {
  // ---------- Shared: languages ----------
  'lang:ar': L(
    'People in {country} speak Arabic. "Shukran" means "thank you".',
    'Arabic is written from right to left, with its own alphabet. It is spoken in many countries across North Africa and West Asia.',
  ),
  'lang:sw': L(
    'Many people in {country} speak Swahili. "Asante" means "thank you".',
    'Swahili is spoken by millions of people in East Africa. It grew along the coast, where traders from many lands met.',
  ),
  'lang:fr': L(
    'People in {city} speak French. "Merci" means "thank you".',
    'French is spoken in France, in Canada, in many countries in Africa and in other places around the world.',
  ),
  'lang:it': L(
    'People in {country} speak Italian. "Grazie" means "thank you".',
    'Italian grew out of Latin, the language of ancient Rome. Many music words, like "piano", come from Italian.',
  ),
  'lang:es': L(
    'People in {country} speak Spanish. "Gracias" means "thank you".',
    'Spanish began in Spain and is now spoken in most countries of Central and South America, and in Mexico and Cuba too.',
  ),
  'lang:pt': L(
    'People in {country} speak Portuguese. "Obrigado" means "thank you".',
    'Portuguese came to Brazil from Portugal more than 500 years ago. Brazil now has more Portuguese speakers than any other country.',
  ),
  'lang:ja': L(
    'People in Japan speak Japanese. "Arigatō" means "thank you".',
    'Japanese is written with three sets of signs: kanji, which came from Chinese, and two kana alphabets called hiragana and katakana.',
  ),
  'lang:zh': L(
    'People in China speak Chinese. "Xièxie" means "thank you".',
    'Chinese is written with characters instead of letters. Mandarin, the main kind of Chinese, is spoken by more people than any other language as a first language.',
  ),
  'lang:hi': L(
    'Many people in India speak Hindi. "Namaste" is a way to say hello.',
    'India has many languages. Hindi and English are used by the government, and Hindi is written in a script called Devanagari.',
  ),
  'lang:th': L(
    'People in Thailand speak Thai. "Khop khun" means "thank you".',
    'Thai has its own alphabet. It is a tonal language: the same sound said with a rising or falling voice can mean a different word.',
  ),
  'lang:ko': L(
    'People in South Korea speak Korean. "Kamsahamnida" means "thank you".',
    'Korean is written with Hangul, an alphabet made on purpose so that everyone could learn to read and write.',
  ),
  'lang:vi': L(
    'People in Vietnam speak Vietnamese. "Cảm ơn" means "thank you".',
    'Vietnamese is written with the same letters as English, plus little marks that show how to say each word.',
  ),
  'lang:el': L(
    'People in Greece speak Greek. "Efcharistó" means "thank you".',
    'Greek has its own alphabet. Its first two letters are alpha and beta, and that is where the word "alphabet" comes from.',
  ),
  'lang:de': L(
    'People in Germany speak German. "Danke" means "thank you".',
    'German is spoken in Germany, Austria and Switzerland. In German, every noun starts with a capital letter.',
  ),
  'lang:en+fr': L(
    'Canada has two official languages: English and French.',
    'Most Canadians speak English, and most people in the province of Québec speak French. Signs and coins in Canada use both languages.',
  ),
  'lang:mi': L(
    '"Kia ora" is a hello in Māori, a language of New Zealand.',
    "The Māori were the first people to live in New Zealand, arriving by canoe across the Pacific. Māori is one of the country's official languages.",
  ),
  'lang:fj': L(
    '"Bula" is a friendly hello in Fiji.',
    'Fijian, English and Hindi are all spoken in Fiji. "Bula" also means "life", so the greeting wishes you life and health.',
  ),
  'lang:800': L(
    'More than 800 languages are spoken in Papua New Guinea.',
    'That is more languages than in any other country. Valleys and mountains kept groups apart for a long time, so each grew its own way of talking. Tok Pisin helps people understand each other.',
  ),
  'lang:haw': L(
    '"Aloha" means hello and goodbye in Hawaiian.',
    'Hawaiian is an official language of the state of Hawaii, along with English. Its alphabet has only 13 letters.',
  ),
  fourlangs: L(
    'Singapore has four official languages: English, Malay, Mandarin and Tamil.',
    'People from China, Malaysia, India and many other places have made Singapore their home, so many people there speak two or more languages.',
  ),

  // ---------- Shared: money ----------
  'money:euro': money(
    'People in {country} pay with euros.',
    'The euro is shared by many countries in Europe. Euro coins have one side that is the same everywhere and one side each country designs itself.',
  ),
  'money:usd': money(
    'People in {country} pay with US dollars.',
    'The US dollar is used in the United States and in a few other countries too, like Ecuador. Its sign is $.',
  ),
  'money:shilling': money(
    'People in {country} pay with shillings.',
    'Kenya and Tanzania each have their own shilling, with different coins and notes. One shilling is split into 100 cents.',
  ),
  'money:cad': money(
    'People in Canada pay with Canadian dollars.',
    'Canada\'s one-dollar coin has a loon, a water bird, on it, so people call it a "loonie". The two-dollar coin is a "toonie".',
  ),
  'money:mxn': money(
    'People in Mexico pay with Mexican pesos.',
    '"Peso" means "weight" in Spanish. Long ago, coins were worth the weight of the silver in them, and Mexico had big silver mines.',
  ),
  'money:egp': money(
    'People in Egypt pay with Egyptian pounds.',
    'One Egyptian pound is split into 100 piastres. Egyptian notes have Arabic writing on one side and English on the other.',
  ),
  'money:rand': money(
    'People in South Africa pay with rand.',
    'The rand is named after the Witwatersrand, a ridge where huge amounts of gold were found. Its notes show the "Big Five" animals.',
  ),
  'money:dirham': money(
    'People in Morocco pay with dirhams.',
    'One Moroccan dirham is split into 100 centimes. The name "dirham" is very old and is used for money in other Arab countries too.',
  ),
  'money:birr': money(
    'People in Ethiopia pay with birr.',
    'One birr is split into 100 santim. "Birr" means "silver" in Amharic, Ethiopia\'s main working language.',
  ),
  'money:kwacha': money(
    'People in Zambia pay with kwacha.',
    '"Kwacha" means "dawn" in some languages of Zambia. The name was picked to stand for a new start when the country became independent.',
  ),
  'money:ariary': money(
    'People in Madagascar pay with ariary.',
    'One ariary is split into 5 iraimbilanja, not into 10 or 100 like most money in the world.',
  ),
  'money:cedi': money(
    'People in Ghana pay with cedis.',
    'The name comes from a word for cowrie shells, which people in the region once used as money.',
  ),
  'money:yen': money(
    'People in Japan pay with yen.',
    "The yen's sign is ¥. Japanese coins come in amounts like 1, 5, 10, 50, 100 and 500 yen, and the 5 and 50 yen coins have holes in the middle.",
  ),
  'money:yuan': money(
    'People in China pay with yuan.',
    'China\'s money is called renminbi, "the people\'s money", and its unit is the yuan. One yuan is split into 10 jiao.',
  ),
  'money:rupee': money(
    'People in India pay with rupees.',
    "The Indian rupee has its own sign, ₹. The notes have writing in many of India's languages.",
  ),
  'kathmandu:money:rupee': money(
    'People in Nepal pay with Nepalese rupees.',
    "Nepal's rupee is not the same money as India's rupee, though the two countries are neighbors. Nepal's notes show animals like rhinos and tigers.",
  ),
  'money:baht': money(
    'People in Thailand pay with baht.',
    'One baht is split into 100 satang. Long ago, "baht" was also a way to weigh silver and gold.',
  ),
  'money:won': money(
    'People in South Korea pay with won.',
    "The won's sign is ₩. The 10,000 won note shows King Sejong, who gave Korea its alphabet.",
  ),
  'money:dong': money(
    'People in Vietnam pay with dong.',
    "Many of Vietnam's notes are made of plastic, so they don't tear easily. They show Ho Chi Minh, a leader of the country.",
  ),
  'money:dinar-jo': money(
    'People in Jordan pay with Jordanian dinars.',
    'One Jordanian dinar is split into 1,000 fils, so prices can have three numbers after the dot.',
  ),
  'money:sgd': money(
    'People in Singapore pay with Singapore dollars.',
    "Many of Singapore's notes are made of plastic. They show Yusof Ishak, the country's first president.",
  ),
  'money:rupiah': money(
    'People in Indonesia pay with rupiah.',
    'Prices in Indonesia have lots of zeros: a snack can cost thousands of rupiah. The notes show heroes from all over the islands.',
  ),
  'money:togrog': money(
    'People in Mongolia pay with tögrög.',
    'The tögrög has its own sign, ₮. Many Mongolian notes show Genghis Khan.',
  ),
  'money:riel': money(
    'People in Cambodia pay with riel.',
    'Many shops in Cambodia take both riel and US dollars. Small change is often given in riel.',
  ),
  'money:gbp': money(
    'People in the United Kingdom pay with pounds.',
    'The pound sterling is one of the oldest kinds of money still in use. Its sign is £, and one pound is split into 100 pence.',
  ),
  'money:lira': money(
    'People in Turkey pay with Turkish lira.',
    "One lira is split into 100 kuruş. Turkey's notes show Atatürk, who founded modern Turkey in 1923.",
  ),
  'money:koruna': money(
    'People in the Czech Republic pay with koruna.',
    '"Koruna" means "crown". The Czech Republic is in the European Union, but it still uses its own money, not the euro.',
  ),
  'money:nok': money(
    'People in Norway pay with Norwegian kroner.',
    '"Krone" means "crown". Norway\'s newer notes show the sea, from boats and lighthouses to waves.',
  ),
  'money:isk': money(
    'People in Iceland pay with Icelandic krónur.',
    "Iceland's coins show sea animals, like a cod, a dolphin and a crab, because fishing has always mattered so much there.",
  ),
  'money:balboa': money(
    'People in Panama pay with balboas and US dollars.',
    'The balboa is named after Vasco Núñez de Balboa, the first European to see the Pacific Ocean from the Americas, in 1513. Panama uses US dollar notes for its paper money.',
  ),
  'money:cup': money(
    'People in Cuba pay with Cuban pesos.',
    "Cuba's notes show heroes from its history, like the writer José Martí.",
  ),
  'money:jmd': money(
    'People in Jamaica pay with Jamaican dollars.',
    "Jamaica's notes show the country's national heroes, people who helped shape its history.",
  ),
  'money:colon': money(
    'People in Costa Rica pay with colones.',
    'The colón is named after Christopher Columbus ("Colón" in Spanish). Costa Rica\'s notes show its animals, like a sloth and a shark.',
  ),
  'money:real': money(
    'People in Brazil pay with reais.',
    "One real is split into 100 centavos. Brazil's notes show animals, like a turtle, a jaguar and a macaw.",
  ),
  'money:sol': money(
    'People in Peru pay with soles.',
    '"Sol" means "sun" in Spanish. The Inca who once ruled Peru honored the sun.',
  ),
  'money:ars': money(
    'People in Argentina pay with Argentine pesos.',
    "Argentina's newer notes show its animals, like the jaguar, the condor and the southern right whale.",
  ),
  'money:clp': money(
    'People in Chile pay with Chilean pesos.',
    "Chile's notes are made of plastic. Each shows a famous Chilean, like the poet Gabriela Mistral.",
  ),
  'money:boliviano': money(
    'People in Bolivia pay with bolivianos.',
    'The boliviano is named after Bolivia, and Bolivia is named after Simón Bolívar, who led wars for independence in South America.',
  ),
  'money:cop': money(
    'People in Colombia pay with Colombian pesos.',
    "Colombia's notes show its people and its nature, from mountains to the sea.",
  ),
  'money:aud': money(
    'People in Australia pay with Australian dollars.',
    'In 1988 Australia became the first country to make its notes out of plastic. Plastic notes last longer and are harder to copy.',
  ),
  'money:nzd': money(
    'People in New Zealand pay with New Zealand dollars.',
    "New Zealand's notes show birds found only there, like the yellow-eyed penguin and the kererū, a big pigeon.",
  ),
  'money:fjd': money(
    'People in Fiji pay with Fijian dollars.',
    "Fiji's notes and coins show its plants, animals and people.",
  ),
  'money:kina': money(
    'People in Papua New Guinea pay with kina.',
    '"Kina" is the name of a shell. Shells like it were used as money there long ago, and one kina is split into 100 toea.',
  ),

  // ---------- Shared: other ----------
  'capetown:animal:penguin': L(
    'African penguins live on beaches near Cape Town.',
    'They are one of the few kinds of penguin that live where it is warm. People call them "jackass penguins" because they bray like donkeys.',
  ),
  'antarctica:animal:penguin': L(
    'Emperor penguins and other penguins live on the ice of Antarctica.',
    'Emperor penguins are the biggest penguins. The fathers keep the eggs warm on their feet through the dark winter.',
  ),
  'animal:kangaroo': L(
    'Kangaroos live in Australia.',
    "Kangaroos hop on their strong back legs and use their tails to balance. A baby kangaroo, called a joey, grows in its mother's pouch.",
  ),
  maplesyrup: L(
    "Canada makes most of the world's maple syrup.",
    "In early spring, farmers collect sap from maple trees and boil it down until it is thick and sweet. A maple leaf is on Canada's flag.",
  ),
  'quebec:maplesyrup': L(
    "The province of Québec makes most of Canada's maple syrup.",
    'In early spring, people visit "sugar shacks" in the woods to eat maple taffy, hot syrup poured on snow.',
  ),

  // ---------- Africa ----------
  pyramids: L(
    'The pyramids of Giza stand at the edge of Cairo.',
    "They were built as tombs for Egypt's kings. The Great Pyramid was the tallest building in the world for thousands of years.",
  ),
  'animal:camel': L(
    'People in Egypt ride camels across the desert.',
    "Camels can go a long time without drinking. Their wide feet don't sink in the sand, and long eyelashes keep the sand out of their eyes.",
  ),
  'river:nile': L(
    'The Nile River flows through Cairo.',
    'The Nile is one of the longest rivers in the world. Almost everyone in Egypt lives near it, because the land around it is desert.',
  ),
  pharaohs: L(
    'Long ago, the kings of Egypt were called pharaohs.',
    'Pharaohs were buried in giant tombs with treasures they would need in the next life. The pyramids near Cairo are tombs like these.',
  ),
  khufu: L(
    'The Great Pyramid was built about 4,500 years ago for King Khufu.',
    'It was made of more than two million stone blocks. It is the only one of the Seven Wonders of the Ancient World still standing.',
    { src: 'https://www.britannica.com/place/Great-Pyramid-of-Giza' },
  ),
  'animal:giraffe': L(
    'Giraffes live in the wild in Kenya.',
    'Giraffes are the tallest animals on Earth. Their long necks reach leaves high up in acacia trees.',
  ),
  'animal:lion': L(
    'Lions live in Nairobi National Park, right next to the city.',
    "Lions live in family groups called prides. A lion's roar can be heard from far away.",
  ),
  mtkenya: L(
    'Mount Kenya is the highest mountain in Kenya.',
    'It is an old volcano about 5,200 m high, with glaciers near the top, even though it sits almost on the equator.',
  ),
  indep1963: L(
    'Kenya became an independent country in 1963.',
    "Before that, Kenya was ruled by Britain. Jomo Kenyatta became the new country's first leader.",
  ),
  flatmountain: L(
    'Table Mountain, above Cape Town, has a flat top.',
    'It is about 1,085 m high. Sometimes clouds pour over its flat top, and people say the "tablecloth" is on.',
  ),
  mandela: L(
    'Nelson Mandela was a prisoner on Robben Island, off Cape Town.',
    "He spent 18 years there for fighting against unfair laws that kept people apart by skin color. Later he became South Africa's president, in 1994.",
  ),
  southtip: L(
    'Cape Town is near the southern tip of Africa.',
    'The very southern tip of Africa is Cape Agulhas, where the Atlantic and Indian Oceans meet. Ships sailing between Europe and Asia once went around it.',
  ),
  atlas: L(
    'The Atlas Mountains rise near Marrakesh.',
    'They cross Morocco, Algeria and Tunisia. Their highest peak, Toubkal, is often snowy in winter, even though the Sahara Desert lies just beyond.',
  ),
  jemaa: L(
    'Jemaa el-Fna is a busy old market square in Marrakesh.',
    'Every evening it fills with storytellers, musicians, food stalls and acrobats, as it has for hundreds of years.',
  ),
  founded1070: L(
    'Marrakesh was founded in the 1070s.',
    'Its old walls and buildings are made of red earth, so it is called the "Red City". It was once the capital of great empires.',
  ),
  coffeehome: L(
    'Coffee first grew wild in Ethiopia.',
    "Coffee plants grew in the forests of Ethiopia's highlands. Ethiopians still roast and brew coffee in a special ceremony to welcome guests.",
  ),
  lucy: L(
    'Lucy, a skeleton more than 3 million years old, was found in Ethiopia.',
    'Lucy was found in 1974. She was an early relative of humans who walked on two legs. Her name comes from a Beatles song the scientists were playing.',
  ),
  highcapitalafrica: L(
    'Addis Ababa is a capital city high in the mountains.',
    'It is more than 2,300 m above the sea, one of the highest capital cities in the world. Its name means "new flower".',
  ),
  victoriafalls: L(
    'Victoria Falls is near Livingstone. Its old name means "the smoke that thunders".',
    'The water crashes down so hard that its spray rises like smoke and can be seen from far away. It is one of the biggest waterfalls in the world.',
  ),
  'river:zambezi': L(
    'The Zambezi River flows past Livingstone and over Victoria Falls.',
    'The Zambezi forms the border between Zambia and Zimbabwe here. Hippos and crocodiles live in it.',
  ),
  davidlivingstone: L(
    'The town of Livingstone is named after the explorer David Livingstone.',
    'In 1855 he was the first European to see the falls, and he named them after Queen Victoria. The people living there already had their own name for them.',
  ),
  'animal:lemur': L(
    'Lemurs live in the wild only on Madagascar and its nearby islands.',
    'There are more than 100 kinds of lemur. Many have big eyes and long tails, and some hop sideways across the ground.',
  ),
  'island:eastafrica': L(
    'Madagascar is a huge island off the east coast of Africa.',
    'It is one of the biggest islands in the world. It split from other land long ago, so most of its plants and animals live nowhere else.',
  ),
  baobab: L(
    'Baobab trees, with their fat trunks, grow on Madagascar.',
    'Baobabs store water in their trunks for the dry season. Madagascar has more kinds of baobab than anywhere else.',
  ),
  cocoa: L(
    'Ghana grows lots of cocoa, the beans chocolate is made from.',
    'Cocoa beans grow in pods on cocoa trees. Ghana is one of the biggest cocoa growers in the world.',
  ),
  nkrumah: L(
    'Ghana became independent in 1957, led by Kwame Nkrumah.',
    'Ghana was one of the first countries in Africa to win independence from European rule. Nkrumah became its first leader.',
  ),
  goldcoast: L(
    "Old forts and castles stand along Ghana's coast.",
    'Europeans built them from the 1400s on to trade for gold, which gave the coast its old name, the Gold Coast. Later they were used in the cruel trade in enslaved people.',
  ),
  spiceisland: L(
    'Cloves and other spices grow on Zanzibar.',
    'Zanzibar is sometimes called the "Spice Island". Its port traded spices, and much more, across the Indian Ocean for hundreds of years.',
  ),
  kilimanjaro: L(
    'Kilimanjaro, in Tanzania, is the highest mountain in Africa.',
    'It is a volcano, almost 5,900 m high. It has snow and ice on top even though it is close to the equator.',
  ),
  stonetown: L(
    'Stone Town is the old part of Zanzibar City.',
    'Its narrow streets are lined with old stone houses. Many have big carved wooden doors.',
  ),
  mudmosques: L(
    'Timbuktu has great mosques built of mud more than 600 years ago.',
    "The mud walls are fixed by hand. People in the town come together to put on fresh mud so the rain doesn't wash the mosques away.",
  ),
  mansamusa: L(
    'Mansa Musa was a very rich king of the Mali Empire.',
    'In the 1300s he travelled to Mecca with a huge caravan and gave away so much gold that people remembered it for hundreds of years.',
  ),
  sahara: L(
    'Timbuktu is at the edge of the Sahara Desert.',
    'The Sahara is the biggest hot desert in the world. Camel caravans once crossed it to trade salt, gold and books in Timbuktu.',
  ),
  manuscripts: L(
    'Timbuktu is famous for very old handwritten books.',
    'Scholars came to Timbuktu to study and teach. Families there kept old books about science, law and stars safe for hundreds of years.',
  ),

  // ---------- Asia ----------
  fuji: L(
    'Mount Fuji, a snowy volcano, can be seen from Tokyo on a clear day.',
    "At 3,776 m it is Japan's tallest mountain. It last erupted in 1707. Artists have painted it for hundreds of years.",
  ),
  japanislands: L(
    'Japan is a country made of islands in the Pacific Ocean, east of China.',
    'Japan has four big islands and thousands of small ones. Tokyo, its capital, is on the biggest island, Honshu.',
  ),
  bullettrain: L(
    "Japan's first bullet train ran in 1964.",
    'Bullet trains, called shinkansen, are very fast. The first line joined Tokyo and Osaka, just before Tokyo held the Olympic Games.',
  ),
  greatwall: L(
    'The Great Wall of China passes north of Beijing.',
    'It was built to keep out enemies from the north. With all its parts it stretches for thousands of kilometers over hills and mountains.',
  ),
  'animal:panda': L(
    'Giant pandas live in the mountains of China.',
    'Pandas eat almost nothing but bamboo, and they spend most of the day eating it. They live in cool, misty forests.',
  ),
  forbiddencity: L(
    "The Forbidden City in Beijing was a palace for China's emperors.",
    'For about 500 years, emperors lived there and ordinary people were not allowed in. Now it is a museum anyone can visit.',
  ),
  wall2000: L(
    'Parts of the Great Wall were begun more than 2,000 years ago.',
    'Different rulers built and joined walls over many centuries. Much of the wall people visit today was built later, by the Ming emperors.',
  ),
  tajmahal: L(
    'The Taj Mahal, a white palace-like tomb with a dome, is in Agra.',
    'It is made of white marble decorated with stones that form flowers. It looks pink at sunrise and golden at sunset.',
  ),
  'animal:tiger': L(
    "The tiger is India's national animal.",
    "India has more wild tigers than any other country. Every tiger's stripes are different, like fingerprints.",
  ),
  shahjahan: L(
    'The emperor Shah Jahan built the Taj Mahal in the 1600s for his wife.',
    'His wife, Mumtaz Mahal, died in 1631. The Taj Mahal took about 20 years and thousands of workers to build.',
  ),
  'animal:elephant-th': L(
    "The elephant is Thailand's national animal.",
    'Elephants have lived and worked with people in Thailand for a very long time. A white elephant was once a sign of a king.',
  ),
  floatingmarket: L(
    'Near Bangkok there are markets where people sell food from boats.',
    "Sellers paddle along the canals with boats full of fruit, vegetables and noodle soup, and shoppers buy from the water's edge.",
  ),
  ayutthaya: L(
    "Ayutthaya, north of Bangkok, was Thailand's capital long ago.",
    'It was a rich city of temples and palaces for about 400 years. It was destroyed in a war in 1767, and its ruins are still there.',
  ),
  kimchi: L(
    'Kimchi, spicy pickled cabbage, is a favorite food in Korea.',
    'In late autumn, families get together to make lots of kimchi for the winter. This is called kimjang.',
    {
      src: 'https://ich.unesco.org/en/RL/kimjang-making-and-sharing-kimchi-in-the-republic-of-korea-00881',
    },
  ),
  sejong: L(
    'King Sejong had the Hangul alphabet made in the 1400s.',
    'Before Hangul, Koreans wrote with Chinese characters, which took years to learn. Sejong wanted everyone to be able to read.',
  ),
  changdeok: L(
    'Changdeokgung is an old royal palace with gardens in Seoul.',
    'It was built in the early 1400s. Its buildings sit among the hills and trees, and it has a quiet garden behind it.',
  ),
  everest: L(
    'Mount Everest, the highest mountain on Earth, is in Nepal.',
    'It is on the border of Nepal and China. In Nepal it is called Sagarmatha. It was first climbed in 1953, by Tenzing Norgay and Edmund Hillary.',
  ),
  sherpa: L(
    'The Sherpa people live in the high mountains near Everest.',
    'They know the mountains very well, and many guide climbers on Everest. Their villages sit high in the Himalayas.',
  ),
  nonrectflag: L(
    "Nepal's flag is the only national flag that is not a rectangle.",
    'It is made of two triangles, one above the other. It has a moon in the top part and a sun in the bottom part.',
  ),
  halong: L(
    'Ha Long Bay, east of Hanoi, has more than 1,000 rocky islands.',
    'The islands are made of limestone, and many have caves. "Ha Long" means "where the dragon comes down to the sea".',
  ),
  pho: L(
    'Pho is a noodle soup from Vietnam.',
    'It is made with rice noodles and a broth simmered for hours, with herbs added at the table. Many people eat it for breakfast.',
  ),
  petra: L(
    'Petra, in Jordan, is a city carved into red rock.',
    'Visitors walk through a narrow gorge called the Siq. At its end is the Treasury, a building cut straight into the cliff.',
  ),
  nabataeans: L(
    'The Nabataeans built Petra more than 2,000 years ago.',
    'They were traders who carried spices and incense across the desert. They cut channels into the rock to catch and store rainwater.',
  ),
  deadsea: L(
    'The Dead Sea, in Jordan, is the lowest place on land.',
    "Its water is so salty that people float on top of it without trying. It is so salty that fish can't live in it.",
  ),
  citystate: L(
    'Singapore is a city, an island and a whole country at once.',
    'Singapore sits at the tip of the Malay Peninsula, very close to the equator. It is one of the smallest countries in the world.',
  ),
  sgbotanic: L(
    'Singapore has famous botanic gardens near the equator.',
    'The Singapore Botanic Gardens are more than 150 years old. They have a garden with thousands of orchids.',
  ),
  borobudur: L(
    'Borobudur, near Yogyakarta, is a giant stone Buddhist temple from the 800s.',
    'Visitors walk up around its levels past stone carvings that tell stories. Its top has rows of stone bells with statues of the Buddha inside.',
  ),
  'animal:komodo': L(
    'Komodo dragons, the biggest lizards on Earth, live in Indonesia.',
    'They can grow to about 3 m long. They live only on a few islands, including the island of Komodo.',
  ),
  manyislands: L(
    'Indonesia is a country with more than 17,000 islands.',
    "Indonesia's islands stretch along the equator between the Indian and Pacific Oceans. Java, where Yogyakarta is, is one of the biggest.",
  ),
  genghis: L(
    'Genghis Khan founded the Mongol Empire in 1206.',
    'He joined the Mongol tribes together. After him, the Mongol Empire grew to be one of the biggest empires in history.',
  ),
  gobi: L(
    'The Gobi Desert covers much of southern Mongolia.',
    'The Gobi is a cold desert, with freezing winters. Scientists have found many dinosaur bones and eggs there.',
  ),
  ger: L(
    'Many Mongolian herders live in gers, round tents.',
    'A ger is covered with thick felt to stay warm. Families can take it down and carry it with them when they move their animals to new grass.',
  ),
  angkor: L(
    'Angkor Wat, near Siem Reap, is a huge temple built in the 1100s.',
    'It is one of the biggest religious buildings in the world. Its walls are covered with carvings of stories and dancers.',
  ),
  templeflag: L(
    "Cambodia's flag has a temple on it: Angkor Wat.",
    'Very few flags show a building. Angkor Wat is so important to Cambodians that it is drawn in white in the middle of the flag.',
  ),
  khmer: L(
    'The Khmer Empire built Angkor and other stone cities.',
    'The Khmer Empire ruled much of Southeast Asia for hundreds of years. Its cities had temples, roads and huge water tanks.',
  ),

  // ---------- Europe ----------
  eiffel: L(
    'The Eiffel Tower, a tall iron tower, stands in Paris.',
    'It is about 330 m tall. Visitors can take lifts or climb stairs up to see all of Paris.',
  ),
  'river:seine': L(
    'The river Seine flows through the middle of Paris.',
    'Boats take visitors along the Seine, under old bridges and past famous buildings like Notre-Dame.',
  ),
  eiffel1889: L(
    'The Eiffel Tower was built for a world fair in 1889.',
    "It was built by Gustave Eiffel's company. Some people thought it was ugly at first, but it became the symbol of Paris.",
  ),
  bigben: L(
    'Big Ben is the great bell in the clock tower in London.',
    'The tower is called the Elizabeth Tower, and the bell inside is Big Ben. It rings out the hours with a deep BONG.',
  ),
  'river:thames': L(
    'The river Thames flows through London.',
    'London grew up on the Thames. Famous bridges cross it, like Tower Bridge, which opens to let tall ships through.',
  ),
  doubledecker: L(
    'London is famous for its red double-decker buses.',
    'Double-decker buses have two floors. Riding at the front of the top floor is a favorite way to see the city.',
  ),
  westminster: L(
    'The Houses of Parliament stand next to Westminster Abbey in London.',
    'Laws for the United Kingdom are made in the Houses of Parliament. English kings and queens have been crowned in Westminster Abbey since 1066.',
  ),
  colosseum: L(
    'The Colosseum, a giant old arena, is in Rome.',
    'It opened almost 2,000 years ago and could hold about 50,000 people. Crowds came to watch shows and contests there.',
  ),
  'food:pasta': L(
    'Italy is famous for pasta, like spaghetti.',
    'There are hundreds of pasta shapes in Italy, from long spaghetti to little shells, and each region has its favorites.',
  ),
  gladiators: L(
    'Gladiators fought in the Colosseum in Rome long ago.',
    'Gladiators were fighters who battled each other, and sometimes wild animals, to entertain the crowds of ancient Rome.',
  ),
  boot: L(
    'Italy is shaped like a boot.',
    'The "boot" sticks out into the Mediterranean Sea. The island of Sicily, near its toe, looks like a ball about to be kicked.',
  ),
  acropolis: L(
    'The Parthenon, an old temple with tall columns, stands on a hill in Athens.',
    'The hill is called the Acropolis. The Parthenon was built for the goddess Athena about 2,450 years ago.',
  ),
  olympics1896: L(
    'The first modern Olympic Games were held in Athens in 1896.',
    'The Olympic Games began in ancient Greece. When they were started again, the first Games were held in Greece to honor that.',
  ),
  windmills: L(
    'The Netherlands is famous for windmills and tulips.',
    'Windmills were used to pump water off the land and to grind grain. In spring, fields of tulips bloom in bright stripes of color.',
  ),
  'canals-ams': L(
    'Amsterdam has many canals, and lots of people ride bikes there.',
    'Amsterdam has more than 1,000 bridges over its canals. The Netherlands is flat, so bikes are a favorite way to get around.',
  ),
  belowsea: L(
    'Much of the Netherlands is below sea level.',
    '"Netherlands" means "low lands". Walls called dikes, along with pumps, keep the sea and rivers out.',
  ),
  canals1600: L(
    "Amsterdam's ring of canals was dug in the 1600s.",
    'The city grew rich from trade by sea. Merchants built tall, narrow houses along the new canals.',
  ),
  twocontinents: L(
    'Istanbul is on two continents, Europe and Asia.',
    'The Bosphorus, a narrow strip of sea, runs through the city and splits the two continents. Bridges and tunnels join the two sides.',
  ),
  hagiasophia: L(
    'Hagia Sophia, in Istanbul, was built more than 1,400 years ago.',
    'It was finished in the year 537. Its huge dome seems to float above the building.',
  ),
  constantinople: L(
    'Istanbul used to be called Constantinople.',
    'It was named after the Roman emperor Constantine. It was a capital of great empires for more than 1,500 years.',
  ),
  prado: L(
    'The Prado, a famous art museum, is in Madrid.',
    'It opened in 1819 and has paintings by great Spanish painters like Velázquez and Goya.',
  ),
  iberia: L(
    'Madrid is in the middle of the Iberian Peninsula.',
    'Spain and Portugal share the Iberian Peninsula, in the southwest of Europe. Madrid is near the middle of Spain.',
  ),
  berlinwall: L(
    'The Berlin Wall split the city of Berlin until 1989.',
    'It was built in 1961 and kept families apart for 28 years. When it came down, people climbed on it and danced. Germany became one country again in 1990.',
  ),
  museumisland: L(
    'Berlin has an island in a river covered with museums.',
    'Museum Island, in the river Spree, has five big museums with treasures from ancient Egypt, Greece and more.',
  ),
  astroclock: L(
    "Prague's old town square has a clock that shows the sun and moon.",
    'The astronomical clock was first put up in 1410. Every hour, little figures of the apostles parade past its windows.',
  ),
  charlesbridge: L(
    'Charles Bridge crosses the Vltava River in Prague.',
    'It was begun in 1357 by King Charles IV. Rows of stone statues line both sides of the bridge.',
  ),
  'landlocked-cz': L(
    'The Czech Republic is in the middle of Europe and has no sea coast.',
    "A country with no coast is called landlocked. The Czech Republic's neighbors are Germany, Poland, Slovakia and Austria.",
  ),
  fjords: L(
    'Norway has fjords, long narrow arms of the sea between steep cliffs.',
    'Fjords were carved by glaciers long ago. Waterfalls tumble down their cliffs into the sea.',
    { src: 'https://whc.unesco.org/en/list/1195/' },
  ),
  amundsen: L(
    'Roald Amundsen, from Norway, led the first team to the South Pole.',
    'His team reached the Pole on 14 December 1911, using skis and dog sleds.',
  ),
  'vikings-no': L(
    'The Vikings came from Norway and its neighbors more than 1,000 years ago.',
    'Vikings sailed long, fast wooden ships called longships. They traded, explored and raided far across the seas.',
  ),
  geysers: L(
    'Iceland has geysers that shoot hot water into the air.',
    'The word "geyser" comes from Geysir, a hot spring in Iceland. Underground heat from volcanoes warms the water until it bursts out.',
  ),
  althing: L(
    "Iceland's parliament, the Althing, first met in the year 930.",
    'People met outdoors at Þingvellir to make laws and settle arguments. It is one of the oldest parliaments in the world.',
  ),
  fireice: L(
    'Iceland is an island of volcanoes and glaciers, near the Arctic.',
    'Iceland is called the land of fire and ice. It has many volcanoes and some of the biggest glaciers in Europe.',
  ),
  gondola: L(
    'People in Venice ride gondolas, long boats, along the canals.',
    'Venice has canals instead of streets. A gondolier stands at the back and rows with one long oar.',
  ),
  marcopolo: L(
    'Marco Polo, from Venice, traveled to China in the 1200s.',
    'He spent years in China at the court of the ruler Kublai Khan. A book about his travels told Europeans about Asia.',
  ),

  // ---------- North America ----------
  liberty: L(
    "The Statue of Liberty stands in New York's harbor.",
    'She holds a torch up high and a tablet in her other arm. She is made of copper, which turned green over time.',
  ),
  'animal:baldeagle': L(
    'The bald eagle is the bird on the seal of the United States.',
    'Bald eagles are not really bald: their heads are covered with white feathers. They catch fish with their sharp claws.',
  ),
  liberty1886: L(
    'The Statue of Liberty was a gift from France, finished in 1886.',
    'It was designed by Frédéric-Auguste Bartholdi. Gustave Eiffel, who later built the Eiffel Tower, designed the frame inside it.',
  ),
  'animal:beaver': L(
    'The beaver is a symbol of Canada.',
    "Beavers cut down trees with their strong teeth and build dams across streams. A beaver is on Canada's 5-cent coin.",
  ),
  'animal:moose': L(
    'Moose live in the woods of Canada.',
    'Moose are the biggest kind of deer. The males grow huge, wide antlers every year.',
  ),
  secondbiggest: L(
    'Ottawa is the capital of Canada, the second-biggest country on Earth.',
    'Only Russia is bigger. Canada stretches from the Atlantic to the Pacific and north to the Arctic.',
  ),
  tacos: L(
    'People in Mexico eat tacos with corn tortillas.',
    'Corn was first farmed in Mexico thousands of years ago. Tortillas are thin flatbreads made from corn dough.',
  ),
  aztec: L(
    'Mexico City is built where Tenochtitlan, the Aztec capital, stood on a lake.',
    'The Aztecs built Tenochtitlan on an island in a lake, with causeways to the shore. Spanish soldiers took the city in 1521.',
  ),
  xochimilco: L(
    'In Xochimilco, in Mexico City, people ride colorful boats along canals.',
    'The canals run between floating gardens, an old Aztec way of farming on a lake.',
  ),
  panamacanal: L(
    'The Panama Canal lets ships cross between the Atlantic and the Pacific.',
    'Without it, ships would sail all the way around South America. Locks lift the ships up over the land and down again, like water stairs.',
  ),
  isthmus: L(
    'Panama is a thin strip of land that joins North and South America.',
    'A thin strip of land between two seas is called an isthmus. At its narrowest, Panama is only about 50 km wide.',
  ),
  canal1914: L(
    'The Panama Canal opened in 1914.',
    'Building it took about ten years and thousands of workers. Ships still go through it every day.',
  ),
  biggestcaribbean: L(
    'Cuba is the biggest island in the Caribbean Sea.',
    'Cuba is long and thin, more than 1,200 km from end to end. Havana, its capital, is on the north coast.',
  ),
  oldcars: L(
    'Havana is famous for shiny old cars from the 1950s.',
    'New cars were hard to get in Cuba for many years, so people kept their old cars running for decades.',
  ),
  havanaforts: L(
    'Old Spanish forts guard the harbor of Havana.',
    'Spain built them to protect treasure ships and the city from pirates and enemies. Some are more than 400 years old.',
  ),
  quebec1608: L(
    'Québec City was founded in 1608 and still has its old walls.',
    'Samuel de Champlain founded it. It is the only city in North America north of Mexico that still has walls all around its old town.',
  ),
  reggae: L(
    'Reggae music began in Jamaica in the 1960s.',
    'Reggae grew up in Kingston. Bob Marley, a reggae singer from Jamaica, made it famous all over the world.',
    { src: 'https://ich.unesco.org/en/RL/reggae-music-of-jamaica-01398' },
  ),
  bluemountains: L(
    'The Blue Mountains rise near Kingston, Jamaica.',
    'Mist often makes them look blue. Their forests are home to birds and plants found nowhere else.',
  ),
  southofcuba: L(
    'Jamaica is an island south of Cuba in the Caribbean Sea.',
    'Jamaica is about 150 km south of Cuba. It is the third-biggest island in the Caribbean.',
  ),
  chichen: L(
    'Chichén Itzá, near Mérida, has a big Maya pyramid.',
    'The pyramid is called El Castillo. Twice a year, the sun makes a shadow on its stairs that looks like a snake sliding down.',
  ),
  maya: L(
    'The Maya built stone cities in Mexico and Central America.',
    'The Maya made a writing system with pictures and signs, and an exact calendar. Millions of Maya people still live there today.',
  ),
  yucatan: L(
    'Mérida is on the Yucatán Peninsula, in Mexico.',
    'The Yucatán is flat and made of limestone. It has thousands of cenotes, deep natural pools where you can swim.',
  ),
  'animal:sloth': L(
    'Sloths live in the rainforests of Costa Rica.',
    'Sloths spend most of their lives hanging upside down in trees. They move so slowly that tiny green plants grow in their fur.',
  ),
  noarmy: L(
    'Costa Rica got rid of its army in 1948.',
    'Costa Rica decided to spend the money on schools and health instead. It is one of very few countries with no army.',
  ),

  // ---------- South America ----------
  redeemer: L(
    'A giant statue of Christ with open arms stands on a mountain above Rio.',
    'The statue of Christ the Redeemer stands on Corcovado mountain. From there you can see the whole city and the sea.',
  ),
  'animal:toucan': L(
    'Toucans, birds with big colorful beaks, live in Brazil.',
    "A toucan's beak is big but light. Toucans use it to reach fruit at the ends of branches.",
  ),
  sugarloaf: L(
    'A cable car goes up Sugarloaf Mountain in Rio.',
    'Sugarloaf is a tall, rounded rock right by the sea. Its cable car has carried visitors to the top for more than 100 years.',
  ),
  redeemer1931: L(
    'The statue of Christ the Redeemer was finished in 1931.',
    'It is about 30 m tall, on top of an 8 m base. It is made of concrete covered with thousands of small stone tiles.',
  ),
  machupicchu: L(
    'Machu Picchu, a stone city high in the clouds, is near Cusco.',
    'It sits on a mountain ridge in the Andes. Its stones fit together so well that no mortar was needed.',
  ),
  'animal:llama': L(
    'Llamas live in the Andes mountains of Peru.',
    'Llamas are cousins of camels. People in the Andes use them to carry loads and use their wool to make warm cloth.',
  ),
  'andes-pe': L(
    'Cusco is high in the Andes, very tall mountains.',
    'The Andes are the longest mountain range on land. They run down the whole west side of South America.',
  ),
  inca: L(
    'The Inca built Machu Picchu.',
    'The Inca built roads, bridges and stone cities across the Andes. Quechua, the language of the Inca, is still spoken in Peru today.',
  ),
  incacapital: L(
    'Cusco was the capital of the Inca Empire.',
    'The Inca rebuilt Cusco as the center of their empire, with great stone walls. Many of those walls still stand under newer buildings.',
  ),
  tango: L(
    'The tango, a dance, was born in Buenos Aires.',
    'Tango grew up in Buenos Aires and Montevideo, mixing music from Africa, Europe and the Americas. UNESCO lists it as living culture.',
    { src: 'https://ich.unesco.org/en/RL/tango-00258' },
  ),
  pampas: L(
    'The Pampas, wide grassy plains, are around Buenos Aires.',
    'The Pampas are flat and grassy for as far as you can see. Cowboys called gauchos herded cattle there.',
  ),
  sunface: L(
    "Argentina's flag has a sun with a face on it.",
    "The sun is called the Sun of May. It remembers the week in May 1810 that began Argentina's road to independence.",
  ),
  equatorcountry: L(
    'The equator runs just north of Quito, in Ecuador.',
    'Ecuador is named for the equator, the line around the middle of the Earth. Near Quito you can stand with one foot on each side.',
  ),
  'animal:tortoise': L(
    "Giant tortoises live on Ecuador's Galápagos Islands.",
    'Galápagos tortoises can live for more than 100 years. The animals there helped Charles Darwin think about how living things change.',
  ),
  highequator: L(
    'Quito is a capital high in the Andes, close to the equator.',
    'Quito is about 2,850 m high. Its old town was one of the first places put on the UNESCO World Heritage List.',
  ),
  amazon: L(
    'Manaus is in the middle of the Amazon rainforest.',
    'The Amazon is the biggest rainforest in the world. It is home to a huge number of plants and animals.',
  ),
  'river:amazon': L(
    'The Amazon River flows past Manaus.',
    'The Amazon carries more water than any other river on Earth. Pink river dolphins live in it.',
  ),
  meetingwaters: L(
    'Near Manaus, a dark river and a light river meet and flow side by side.',
    'The dark Rio Negro meets the sandy Solimões. They flow side by side for kilometers before they mix.',
  ),
  longthin: L(
    'Chile is a very long, thin country on the Pacific coast.',
    'Chile is about 4,300 km long but usually less than 200 km wide. It has deserts in the north and glaciers in the south.',
  ),
  atacama: L(
    'The Atacama Desert, in Chile, is one of the driest places on Earth.',
    'Some places there almost never get rain. The sky is so clear that big telescopes are built there to study the stars.',
  ),
  highlapaz: L(
    'La Paz, in Bolivia, is about 3,600 m up in the Andes.',
    'It is one of the highest big cities in the world. Cable cars carry people up and down the steep sides of the city.',
  ),
  titicaca: L(
    'Lake Titicaca is high in the mountains, between Bolivia and Peru.',
    'It is about 3,800 m above the sea, one of the highest big lakes in the world. Some people there live on islands made of reeds.',
  ),
  tiwanaku: L(
    'Tiwanaku is an old city near Lake Titicaca.',
    'It was the center of a powerful people more than 1,000 years ago. Its stone Gate of the Sun is carved with a figure and patterns.',
  ),
  'coffee-co': L(
    'Colombia grows coffee on farms on steep hills in the Andes.',
    'Families have grown coffee in these hills for generations, picking the ripe red coffee cherries by hand.',
  ),
  goldmuseum: L(
    'Bogotá has a museum full of old gold.',
    'The Gold Museum has thousands of gold objects made by people who lived in Colombia long ago. Stories of them gave rise to the legend of El Dorado.',
    { src: 'https://www.banrep.gov.co/en/branch-gold-museum' },
  ),
  twocoasts: L(
    'Colombia is the only country in South America with coasts on two oceans.',
    'Colombia has a coast on the Caribbean Sea, part of the Atlantic Ocean, and another on the Pacific Ocean.',
  ),
  iguazu: L(
    'Iguazú Falls is about 275 waterfalls in one place.',
    "The biggest, called the Devil's Throat, is a U-shaped drop where the roar is so loud you can't hear people next to you.",
  ),
  borderfalls: L(
    'Iguazú Falls is on the border of Argentina and Brazil.',
    'Both countries have a national park around the falls. "Iguazú" means "big water" in Guaraní, a language of the region.',
  ),
  'animal:coati': L(
    'Coatis, cousins of raccoons, live around Iguazú Falls.',
    'Coatis have long noses for sniffing out food and long striped tails they hold up high as they walk.',
  ),

  // ---------- Oceania and Antarctica ----------
  operahouse: L(
    'The Sydney Opera House has roofs shaped like sails.',
    'It stands on Sydney Harbour. It was designed by Jørn Utzon, an architect from Denmark.',
  ),
  'animal:koala': L(
    'Koalas live in Australia.',
    'Koalas eat eucalyptus leaves and sleep most of the day. Like kangaroos, mother koalas carry their babies in a pouch.',
  ),
  opera1973: L(
    'The Sydney Opera House opened in 1973.',
    'It took 14 years to build. Today it holds concerts, operas, plays and dance shows.',
  ),
  'animal:kiwi': L(
    'The kiwi, a round bird that cannot fly, lives in New Zealand.',
    'Kiwis come out at night and find food with nostrils at the tip of their long beaks. New Zealanders are often called "Kiwis" too.',
  ),
  twoislands: L(
    'New Zealand is two big islands southeast of Australia.',
    'They are called the North Island and the South Island. Auckland, the biggest city, is on the North Island.',
  ),
  coldest: L(
    'Antarctica is the coldest place on Earth.',
    'It is covered by a thick sheet of ice. The coldest temperature ever measured there was about −89 °C.',
  ),
  treaty1959: L(
    'A treaty from 1959 keeps Antarctica for peace and science.',
    'No country owns Antarctica. Scientists from many countries live at research stations there to study the ice, the weather and the animals.',
  ),
  uluru: L(
    'Uluru is a giant red rock in the middle of the Australian desert.',
    'Uluru changes color as the sun moves, glowing bright red at sunset. It stands about 348 m above the flat desert around it.',
  ),
  anangu: L(
    'The Aṉangu people have looked after Uluru for a very long time.',
    'Uluru is a sacred place to the Aṉangu. Their stories, called Tjukurpa, tell how the land and its creatures were made.',
  ),
  fiji300: L(
    'Fiji is a country of more than 300 islands in the South Pacific.',
    'Only about a third of the islands have people living on them. Suva, the capital, is on the biggest island, Viti Levu.',
  ),
  levuka: L(
    "Levuka, an old port town, was Fiji's first capital.",
    'Levuka grew in the 1800s as a port where ships from many places traded. Its old wooden shops and houses still line the waterfront.',
  ),
  birdofparadise: L(
    "Papua New Guinea's flag has a bird of paradise on it.",
    'Male birds of paradise have bright, amazing feathers. They dance and show them off to the females.',
  ),
  kuk: L(
    'At Kuk, in Papua New Guinea, people were farming about 7,000 years ago.',
    'Early farmers there dug ditches to drain the swampy land so they could grow plants like bananas and taro.',
  ),
  moai: L(
    'Easter Island has giant stone statues called moai.',
    'There are hundreds of moai on the island. They were carved from rock from an old volcano.',
  ),
  remoteisland: L(
    'Easter Island is one of the most remote islands where people live.',
    'It is in the Pacific Ocean, thousands of kilometers from Chile, the country it belongs to.',
  ),
  rapanui: L(
    'The Rapa Nui people carved the moai on Easter Island.',
    'The Rapa Nui sailed across the Pacific long ago to settle the island. "Rapa Nui" is also their name for the island and their language.',
  ),
  lavavolcano: L(
    'Hawaii has volcanoes that still pour out lava.',
    'Kīlauea and Mauna Loa, in Hawaiʻi Volcanoes National Park, are among the most active volcanoes on Earth. Lava from them makes new land.',
  ),
  state50: L(
    'Hawaii became the 50th state of the United States in 1959.',
    'Hawaii is the only US state made of islands, far out in the middle of the Pacific Ocean.',
  ),
  surfing: L(
    'Surfing comes from the Hawaiian islands.',
    'Hawaiians rode waves on wooden boards long ago. Duke Kahanamoku, a swimmer from Hawaii, helped make surfing popular around the world.',
  ),
};
