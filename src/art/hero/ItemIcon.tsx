import type { ShopItem } from '../../content/shop';
import { BODY } from './body';
import { Boot, Cape, Hat, Pack, Pet, Specs } from './gear';
import { iconView } from './gear/layout';

/** A shop item on its own (no hero), for shop cards and tabs. */
export function ItemIcon({ item, size }: { item: ShopItem; size: number }) {
  return (
    <svg width={size} height={size} viewBox={iconView(item)} aria-hidden className="item-icon">
      {item.slot === 'hat' && <Hat item={item} s={BODY.head.s} />}
      {item.slot === 'specs' && <Specs item={item} s={BODY.head.s} />}
      {item.slot === 'boots' && <Boot item={item} shin={BODY.shin} far={false} />}
      {item.slot === 'cape' && <Cape color={item.color} item={item} />}
      {item.slot === 'pack' && <Pack item={item} />}
      {item.slot === 'pet' && <Pet item={item} />}
    </svg>
  );
}
