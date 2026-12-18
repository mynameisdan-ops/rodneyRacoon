/**
 * The avatar shop (data only). Each item is worn in one slot; its `art` picks the drawing in
 * `art/hero/gear/` and the colors tint it, so a new color is just a new entry.
 */

export const GEAR_SLOTS = ['hat', 'specs', 'cape', 'pack', 'boots', 'pet'] as const;
export type GearSlot = (typeof GEAR_SLOTS)[number];

/** What a player is wearing: an item id per slot (a missing slot shows the default look). */
export type Gear = Partial<Record<GearSlot, string>>;

export type HatArt =
  | 'bandana'
  | 'explorer'
  | 'miner'
  | 'wizard'
  | 'viking'
  | 'crown'
  | 'cap'
  | 'beanie'
  | 'party'
  | 'cowboy'
  | 'chef'
  | 'pirate'
  | 'tophat'
  | 'knight';
export type SpecsArt =
  'round' | 'shades' | '3d' | 'heart' | 'star' | 'goggles' | 'aviator' | 'mask';
export type CapePattern =
  | 'plain'
  | 'leaves'
  | 'stars'
  | 'flames'
  | 'waves'
  | 'dots'
  | 'checks'
  | 'zigzag'
  | 'hearts'
  | 'bolts'
  | 'rainbow';
export type PackArt =
  | 'backpack'
  | 'map-tube'
  | 'bedroll'
  | 'rocket'
  | 'skateboard'
  | 'shell'
  | 'boombox'
  | 'guitar'
  | 'butterfly'
  | 'wings';
export type BootArt =
  | 'sneakers'
  | 'rain'
  | 'cowboy-boots'
  | 'snow'
  | 'flippers'
  | 'light-up'
  | 'skates'
  | 'rocket-boots';
export type PetArt =
  | 'puppy'
  | 'kitten'
  | 'fox'
  | 'owl'
  | 'raccoon'
  | 'dragon'
  | 'bunny'
  | 'frog'
  | 'turtle'
  | 'penguin'
  | 'parrot'
  | 'robot'
  | 'dino';

interface ItemBase {
  id: string;
  name: string;
  /** Price in coins. */
  price: number;
  /** Main color. */
  color: string;
  /** Second color (trim, pattern, belly). */
  accent: string;
}

export type ShopItem =
  | (ItemBase & { slot: 'hat'; art: HatArt })
  | (ItemBase & { slot: 'specs'; art: SpecsArt })
  | (ItemBase & { slot: 'cape'; art: CapePattern })
  | (ItemBase & { slot: 'pack'; art: PackArt })
  | (ItemBase & { slot: 'boots'; art: BootArt })
  | (ItemBase & { slot: 'pet'; art: PetArt });

/** In shop order: cheapest first within each slot, so an early visit can already buy something. */
// prettier-ignore
export const SHOP_ITEMS: readonly ShopItem[] = [
  { id: 'bandana', slot: 'hat', art: 'bandana', name: 'Bandana', price: 20, color: '#d62f3a', accent: '#fff3d6' },
  { id: 'ball-cap', slot: 'hat', art: 'cap', name: 'Ball cap', price: 25, color: '#2f6fd6', accent: '#ffffff' },
  { id: 'bobble-hat', slot: 'hat', art: 'beanie', name: 'Bobble hat', price: 35, color: '#2a9d8f', accent: '#ffd84a' },
  { id: 'explorer-hat', slot: 'hat', art: 'explorer', name: 'Explorer hat', price: 40, color: '#c9a36a', accent: '#6b4226' },
  { id: 'party-hat', slot: 'hat', art: 'party', name: 'Party hat', price: 45, color: '#ff5fa2', accent: '#ffe066' },
  { id: 'miner-helmet', slot: 'hat', art: 'miner', name: 'Miner helmet', price: 60, color: '#f2c230', accent: '#fff3a0' },
  { id: 'cowboy-hat', slot: 'hat', art: 'cowboy', name: 'Cowboy hat', price: 80, color: '#9a6433', accent: '#3b2a20' },
  { id: 'chef-hat', slot: 'hat', art: 'chef', name: 'Chef hat', price: 90, color: '#fffaf0', accent: '#e63946' },
  { id: 'wizard-hat', slot: 'hat', art: 'wizard', name: 'Wizard hat', price: 120, color: '#3b3f9e', accent: '#ffd84a' },
  { id: 'pirate-hat', slot: 'hat', art: 'pirate', name: 'Pirate hat', price: 140, color: '#26242e', accent: '#f2c230' },
  { id: 'top-hat', slot: 'hat', art: 'tophat', name: 'Top hat', price: 160, color: '#2b2b38', accent: '#c0262d' },
  { id: 'viking-helmet', slot: 'hat', art: 'viking', name: 'Viking helmet', price: 180, color: '#9aa7b4', accent: '#f4ead2' },
  { id: 'knight-helmet', slot: 'hat', art: 'knight', name: 'Knight helmet', price: 240, color: '#b8c2cc', accent: '#e63946' },
  { id: 'crown', slot: 'hat', art: 'crown', name: 'Crown', price: 300, color: '#ffc53d', accent: '#e63946' },

  { id: 'round-specs', slot: 'specs', art: 'round', name: 'Round specs', price: 25, color: '#6b4226', accent: '#cfeaff' },
  { id: 'sunglasses', slot: 'specs', art: 'shades', name: 'Sunglasses', price: 40, color: '#1d1d26', accent: '#3a3f5c' },
  { id: '3d-glasses', slot: 'specs', art: '3d', name: '3D glasses', price: 50, color: '#fffaf0', accent: '#e63946' },
  { id: 'heart-glasses', slot: 'specs', art: 'heart', name: 'Heart glasses', price: 70, color: '#ff4f8b', accent: '#ffc2d9' },
  { id: 'star-glasses', slot: 'specs', art: 'star', name: 'Star glasses', price: 90, color: '#ffc53d', accent: '#7b5cff' },
  { id: 'swim-goggles', slot: 'specs', art: 'goggles', name: 'Swim goggles', price: 110, color: '#16a3b8', accent: '#b8f0ff' },
  { id: 'pilot-goggles', slot: 'specs', art: 'aviator', name: 'Pilot goggles', price: 150, color: '#8a5a2b', accent: '#9fd8c8' },
  { id: 'hero-mask', slot: 'specs', art: 'mask', name: 'Hero mask', price: 200, color: '#1d2a5c', accent: '#ffffff' },

  { id: 'leaf-cape', slot: 'cape', art: 'leaves', name: 'Leaf cape', price: 30, color: '#2f7d4f', accent: '#7cc46a' },
  { id: 'dotty-cape', slot: 'cape', art: 'dots', name: 'Dotty cape', price: 40, color: '#ff8a3d', accent: '#fff3d6' },
  { id: 'wave-cape', slot: 'cape', art: 'waves', name: 'Wave cape', price: 60, color: '#1f6fb2', accent: '#8fd3f4' },
  { id: 'checker-cape', slot: 'cape', art: 'checks', name: 'Checker cape', price: 75, color: '#2b2b38', accent: '#f4ead2' },
  { id: 'royal-cape', slot: 'cape', art: 'plain', name: 'Royal cape', price: 90, color: '#7a2a8c', accent: '#ffc53d' },
  { id: 'zigzag-cape', slot: 'cape', art: 'zigzag', name: 'Zigzag cape', price: 100, color: '#14a3a3', accent: '#ff5fa2' },
  { id: 'heart-cape', slot: 'cape', art: 'hearts', name: 'Heart cape', price: 120, color: '#ff7eb6', accent: '#d62f3a' },
  { id: 'star-cape', slot: 'cape', art: 'stars', name: 'Star cape', price: 150, color: '#1d2a5c', accent: '#ffe066' },
  { id: 'snow-cape', slot: 'cape', art: 'stars', name: 'Snow cape', price: 170, color: '#7fb8e6', accent: '#ffffff' },
  { id: 'thunder-cape', slot: 'cape', art: 'bolts', name: 'Thunder cape', price: 200, color: '#3b2f7a', accent: '#ffd84a' },
  { id: 'flame-cape', slot: 'cape', art: 'flames', name: 'Flame cape', price: 220, color: '#c0262d', accent: '#ffb02e' },
  { id: 'rainbow-cape', slot: 'cape', art: 'rainbow', name: 'Rainbow cape', price: 320, color: '#7a5cff', accent: '#ffffff' },

  { id: 'backpack', slot: 'pack', art: 'backpack', name: 'Backpack', price: 35, color: '#e8743b', accent: '#ffd08a' },
  { id: 'school-bag', slot: 'pack', art: 'backpack', name: 'School bag', price: 45, color: '#7b5cff', accent: '#6ee7b7' },
  { id: 'map-tube', slot: 'pack', art: 'map-tube', name: 'Map tube', price: 70, color: '#8a5a2b', accent: '#f3e2b8' },
  { id: 'skateboard', slot: 'pack', art: 'skateboard', name: 'Skateboard', price: 90, color: '#ff5fa2', accent: '#ffe066' },
  { id: 'bedroll', slot: 'pack', art: 'bedroll', name: 'Camping pack', price: 110, color: '#2f6b4f', accent: '#c8553d' },
  { id: 'turtle-shell', slot: 'pack', art: 'shell', name: 'Turtle shell', price: 130, color: '#3f8f4a', accent: '#c9e27a' },
  { id: 'boombox', slot: 'pack', art: 'boombox', name: 'Boombox', price: 160, color: '#3a3f5c', accent: '#ff5fa2' },
  { id: 'guitar', slot: 'pack', art: 'guitar', name: 'Guitar', price: 190, color: '#d9462b', accent: '#f3e2b8' },
  { id: 'butterfly-wings', slot: 'pack', art: 'butterfly', name: 'Butterfly wings', price: 240, color: '#7a5cff', accent: '#ffb3e6' },
  { id: 'rocket-pack', slot: 'pack', art: 'rocket', name: 'Rocket pack', price: 280, color: '#c4ccd6', accent: '#e63946' },
  { id: 'eagle-wings', slot: 'pack', art: 'wings', name: 'Eagle wings', price: 340, color: '#fff8e8', accent: '#ffc53d' },

  { id: 'sneakers', slot: 'boots', art: 'sneakers', name: 'Sneakers', price: 25, color: '#e63946', accent: '#ffffff' },
  { id: 'rain-boots', slot: 'boots', art: 'rain', name: 'Rain boots', price: 40, color: '#ffc53d', accent: '#fff3a0' },
  { id: 'cowboy-boots', slot: 'boots', art: 'cowboy-boots', name: 'Cowboy boots', price: 70, color: '#9a6433', accent: '#f2c230' },
  { id: 'snow-boots', slot: 'boots', art: 'snow', name: 'Snow boots', price: 90, color: '#2f6fd6', accent: '#fffaf0' },
  { id: 'flippers', slot: 'boots', art: 'flippers', name: 'Flippers', price: 110, color: '#16a3b8', accent: '#b8f0ff' },
  { id: 'light-up-shoes', slot: 'boots', art: 'light-up', name: 'Light-up shoes', price: 150, color: '#ffffff', accent: '#ff5fa2' },
  { id: 'roller-skates', slot: 'boots', art: 'skates', name: 'Roller skates', price: 190, color: '#7b5cff', accent: '#ffe066' },
  { id: 'rocket-boots', slot: 'boots', art: 'rocket-boots', name: 'Rocket boots', price: 280, color: '#c4ccd6', accent: '#e63946' },

  { id: 'bunny', slot: 'pet', art: 'bunny', name: 'Bunny', price: 80, color: '#f4ead2', accent: '#ffb3c6' },
  { id: 'frog', slot: 'pet', art: 'frog', name: 'Frog', price: 90, color: '#5cb85c', accent: '#d8f0a0' },
  { id: 'puppy', slot: 'pet', art: 'puppy', name: 'Puppy', price: 100, color: '#c98a4b', accent: '#fff3d6' },
  { id: 'kitten', slot: 'pet', art: 'kitten', name: 'Kitten', price: 100, color: '#8d8f99', accent: '#f6f0e6' },
  { id: 'black-cat', slot: 'pet', art: 'kitten', name: 'Black cat', price: 110, color: '#3a3a46', accent: '#8a8d96' },
  { id: 'turtle', slot: 'pet', art: 'turtle', name: 'Turtle', price: 120, color: '#6fae4f', accent: '#9a6433' },
  { id: 'penguin', slot: 'pet', art: 'penguin', name: 'Penguin', price: 140, color: '#2b2b38', accent: '#fffaf0' },
  { id: 'fox', slot: 'pet', art: 'fox', name: 'Fox', price: 160, color: '#e8743b', accent: '#fff3d6' },
  { id: 'owl', slot: 'pet', art: 'owl', name: 'Owl', price: 160, color: '#9a6433', accent: '#f3e2b8' },
  { id: 'parrot', slot: 'pet', art: 'parrot', name: 'Parrot', price: 190, color: '#e63946', accent: '#ffd84a' },
  { id: 'raccoon', slot: 'pet', art: 'raccoon', name: 'Raccoon', price: 220, color: '#8a8d96', accent: '#2b2b33' },
  { id: 'robot-pup', slot: 'pet', art: 'robot', name: 'Robot pup', price: 260, color: '#b8c2cc', accent: '#3ad1ff' },
  { id: 'dino', slot: 'pet', art: 'dino', name: 'Little dino', price: 300, color: '#8a6cff', accent: '#ffd84a' },
  { id: 'dragon', slot: 'pet', art: 'dragon', name: 'Baby dragon', price: 350, color: '#3fae6a', accent: '#ffd84a' },
];

export function getItem(id: string | undefined): ShopItem | undefined {
  return id === undefined ? undefined : SHOP_ITEMS.find((i) => i.id === id);
}

/** The item a player wears in a slot, if any. */
export function wornItem<S extends GearSlot>(
  gear: Gear | undefined,
  slot: S,
): Extract<ShopItem, { slot: S }> | undefined {
  const item = getItem(gear?.[slot]);
  return item?.slot === slot ? (item as Extract<ShopItem, { slot: S }>) : undefined;
}
