import { DEFAULT_LOOK, type Look } from '../../content/avatar';
import { wornItem, type Gear, type ShopItem } from '../../content/shop';

type SpecsItem = Extract<ShopItem, { slot: 'specs' }>;

/** Everything `<Hero>` draws: the player's look, their color as the shirt, and shop gear. */
export interface AvatarConfig extends Look {
  shirt: string;
  /** Shop items worn (hat, specs, cape, pack, boots, pet). */
  gear?: Gear;
}

export const DEFAULT_AVATAR: AvatarConfig = { ...DEFAULT_LOOK, shirt: '#e63946' };

/** A player's hero: their look (M8; the default look before it), shirt color and gear. */
export function avatarForProfile(profile: {
  color: string;
  gear?: Gear;
  look?: Look;
}): AvatarConfig {
  return { ...(profile.look ?? DEFAULT_LOOK), shirt: profile.color, gear: profile.gear };
}

/** Their own glasses (M8): thin dark round frames, drawn like the shop's round specs. */
const OWN_GLASSES: SpecsItem = {
  id: 'own-glasses',
  slot: 'specs',
  art: 'round',
  name: 'Glasses',
  price: 0,
  color: '#3a2e3e',
  accent: '#d8ecff',
};

/** What sits on his nose: shop specs when worn, else his own glasses, if he has them. */
export function heroSpecs(avatar: Pick<AvatarConfig, 'gear' | 'glasses'>): SpecsItem | undefined {
  return wornItem(avatar.gear, 'specs') ?? (avatar.glasses ? OWN_GLASSES : undefined);
}
