import type { Region, StopId } from './stops';

/**
 * The family's story along the trail (data only): what Grandma June, Uncle Abe, little cousin
 * Tess, Rodney and the child ("you") see and do at each stop, and short diary lines for the days
 * between. This is our own made-up family, so it needs no source, but it must never contradict a
 * stop's fact card: the history it mentions is the history on the cards. Gentle, kind, short:
 * at most three sentences a stop and 70 characters a diary line.
 */

export const STORIES: Record<StopId, string> = {
  independence:
    'The town square is loud with mooing oxen and ringing hammers. Grandma June checks her list twice. Rodney has already found the flour barrel, and he is not coming out.',
  kansas:
    'The Kansas River is wide and brown. Tess holds Grandma June’s hand while the ferry man waves the wagons on, one by one.',
  bigBlue:
    'The Big Blue River is too high to cross today. Uncle Abe says waiting is part of the trip. Tess finds a cool spring and splashes her feet.',
  platte:
    'Soldiers wave from the fort, and the Platte River shines in the sun. There are almost no trees, so Tess and you gather dry buffalo chips for the cook fire. Grandma June says they burn just fine.',
  courthouse:
    'Two giant rocks rise from the plain, one big and one small. Uncle Abe calls the small one “the jail.” Tess decides the big one is a castle for a prairie dog king.',
  chimney:
    'Everyone has been watching Chimney Rock grow for days. Grandma June opens her diary and draws it, just like the travelers before her. Rodney peeks out to see what the fuss is about.',
  scotts:
    'Scotts Bluff stands like a wall across the trail. Uncle Abe counts on his fingers: about one third of the way to Oregon! Tess cheers so loudly the oxen flick their ears.',
  laramie:
    'Fort Laramie has thick walls and a busy trading room. Lakota families have set up lodges nearby to trade. Grandma June buys coffee, and Tess trades a ribbon for a smooth river stone.',
  indRock:
    'Independence Rock is a huge, round hump of stone, covered with names. Uncle Abe lifts you up so you can paint yours. Now it is part of the rock, with all the others.',
  southPass:
    'The climb is so gentle that Tess asks when the mountain starts. Uncle Abe laughs: you are on top of it! From here, the rivers run west toward the Pacific Ocean.',
  green:
    'The Green River runs fast and cold. Uncle Abe ties the wagon cover down tight. Rodney decides this is a very good time for a nap in the flour.',
  fortHall:
    'At Fort Hall the trail splits: California to the left, Oregon to the right. Tess points right and says, “Home is that way.” The family turns toward Oregon.',
  threeIsland:
    'The Snake River swirls around three little islands. The oxen snort at the cold water. Grandma June says a brave crossing starts with a careful look.',
  fortBoise:
    'Fort Boise sits by the Snake River. One more crossing, and then the mountains. Uncle Abe patches a torn sock while Tess counts the wagons going by.',
  blue: 'Tall pine trees crowd the road, and the air smells like a Christmas morning. The way is steep and rocky, so everyone walks. Tess hums to keep the oxen company.',
  dalles:
    'The great Columbia River roars through the rocks. Mount Hood stands white in the distance. Now the family has a big choice to make.',
  oregonCity:
    'You hear Willamette Falls before you see it. Grandma June hugs everyone at once. Rodney climbs out of the flour barrel, white from nose to tail, and the whole family laughs.',
};

/** Diary lines for the days between stops, a few for each stretch of land. */
export const DIARY: Record<Region, readonly string[]> = {
  prairie: [
    'Tess found a frog in the wagon bucket.',
    'Grandma June says the grass is as high as a pony’s belly.',
    'The oxen are named Ben, Buck, Daisy, Duke, Pearl and Pete.',
    'Rain on the canvas sounds like a hundred tiny drums.',
  ],
  platte: [
    'At nooning, Tess and you played Drop the Handkerchief.',
    'Tess saw a herd of buffalo, far away like brown dots.',
    '“Wagons roll!” calls the wagon leader at seven.',
    'The swaying wagon churned the cream into butter!',
  ],
  plains: [
    'The wind smells like sagebrush today.',
    'Grandma June patched Uncle Abe’s hat. Again.',
    'Tess saw a pronghorn bounce away over the sage.',
    'Rodney ate a biscuit he was not supposed to eat.',
  ],
  mountains: [
    'The nights are cold now. Everyone sleeps close.',
    'Snow on the peaks, even in summer!',
    'Uncle Abe taught you a song about a brave ox.',
    'Grandma June made pancakes with the last of the syrup.',
  ],
  snake: [
    'Hot, dusty days. The oxen want the river.',
    'Mosquitoes! Grandma June swats and swats.',
    'The Snake River runs deep between dark rock walls.',
    'Grandma June says only a few more weeks to go.',
  ],
  blue: [
    'Pine trees everywhere! It smells wonderful.',
    'Frost on the wagon cover this morning.',
    'Tess and you built a little house of pine cones.',
    'Uncle Abe says the hardest hills are almost behind us.',
  ],
  columbia: [
    'Mount Hood looks closer every day.',
    'Tess is already planning her new garden.',
    'Rain again. Oregon is very green.',
    'Rodney is getting fat on dried apples.',
  ],
};
