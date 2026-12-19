import { useState, type ReactNode } from 'react';
import {
  EYE_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  LOOK_PRESETS,
  PANTS_COLORS,
  SHOE_COLORS,
  SKIN_TONES,
  type Look,
} from '../content/avatar';
import { PROFILE_COLORS } from '../content/profiles';
import { LookHead } from '../art/hero/LookHead';

/** The picker's tabs, each an icon (no reading needed). `age` is for a new player only. */
const TABS = [
  { id: 'start', icon: '🙂', label: 'Start from' },
  { id: 'skin', icon: '🖐️', label: 'Skin' },
  { id: 'hair', icon: '✂️', label: 'Hair' },
  { id: 'hairColor', icon: '🎨', label: 'Hair color' },
  { id: 'eyes', icon: '👀', label: 'Eyes' },
  { id: 'extras', icon: '👓', label: 'Glasses, freckles, lashes' },
  { id: 'clothes', icon: '👕', label: 'Clothes' },
  { id: 'age', icon: '🎂', label: 'Age' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const same = (a: Look, b: Look) => JSON.stringify(a) === JSON.stringify(b);

interface Props {
  look: Look;
  color: string;
  onLook: (look: Look) => void;
  onColor: (color: string) => void;
  /** The age tab's contents (a new player only). */
  age?: ReactNode;
}

/**
 * The Look picker (M8): a row of icon tabs, then big picture buttons for each part, so a child
 * who can't read yet builds a hero who looks like them. Every choice shows at once on the hero
 * beside it (the editor draws him).
 */
export function LookPicker({ look, color, onLook, onColor, age }: Props) {
  const [tab, setTab] = useState<TabId>('start');
  const set = (patch: Partial<Look>) => onLook({ ...look, ...patch });

  const head = (key: string, l: Look, on: boolean, label: string, size = 120) => (
    <button
      key={key}
      type="button"
      role="radio"
      aria-checked={on}
      aria-label={label}
      className={on ? 'look-pick look-pick--on' : 'look-pick'}
      onClick={() => onLook(l)}
    >
      <LookHead look={l} size={size} />
    </button>
  );
  const swatches = (
    label: string,
    icon: string,
    options: readonly string[],
    value: string,
    pick: (v: string) => void,
  ) => (
    <div className="look-swatches" role="radiogroup" aria-label={label}>
      <span className="look-swatches__icon" aria-hidden>
        {icon}
      </span>
      {options.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          aria-label={v}
          className={v === value ? 'swatch swatch--on' : 'swatch'}
          style={{ background: v }}
          onClick={() => pick(v)}
        />
      ))}
    </div>
  );

  let body: ReactNode;
  switch (tab) {
    case 'start':
      // A preset sets the face and hair; the clothes picked stay.
      body = LOOK_PRESETS.map((p, i) => {
        const l = { ...p, pants: look.pants, shoes: look.shoes };
        return head(`p${i}`, l, same(l, look), `Look ${i + 1}`);
      });
      break;
    case 'skin':
      body = SKIN_TONES.map((t) =>
        head(t.value, { ...look, skin: t.value }, t.value === look.skin, t.name),
      );
      break;
    case 'hair':
      body = HAIR_STYLES.map((h) => head(h, { ...look, hairStyle: h }, h === look.hairStyle, h));
      break;
    case 'hairColor':
      body = HAIR_COLORS.map((c) =>
        head(c.value, { ...look, hairColor: c.value }, c.value === look.hairColor, c.name),
      );
      break;
    case 'eyes':
      body = EYE_COLORS.map((e) => (
        <button
          key={e.value}
          type="button"
          role="radio"
          aria-checked={e.value === look.eyes}
          aria-label={e.name}
          className={e.value === look.eyes ? 'look-pick look-pick--on' : 'look-pick'}
          onClick={() => set({ eyes: e.value })}
        >
          <LookHead look={{ ...look, eyes: e.value, glasses: false }} size={140} crop="eyes" />
        </button>
      ));
      break;
    case 'extras':
      body = (['glasses', 'freckles', 'lashes'] as const).map((part) => (
        <button
          key={part}
          type="button"
          aria-pressed={look[part]}
          aria-label={part}
          className={look[part] ? 'look-pick look-pick--on' : 'look-pick'}
          onClick={() => set({ [part]: !look[part] })}
        >
          <LookHead
            look={{ ...look, glasses: false, freckles: false, lashes: false, [part]: true }}
            size={part === 'lashes' ? 200 : 140}
            crop={part === 'lashes' ? 'eyes' : 'head'}
          />
          <span className="look-pick__check" aria-hidden>
            {look[part] ? '✓' : ''}
          </span>
        </button>
      ));
      break;
    case 'clothes':
      body = (
        <div className="look-clothes">
          {swatches(
            'Shirt',
            '👕',
            PROFILE_COLORS.map((c) => c.value),
            color,
            onColor,
          )}
          {swatches('Pants', '👖', PANTS_COLORS, look.pants, (pants) => set({ pants }))}
          {swatches('Shoes', '👟', SHOE_COLORS, look.shoes, (shoes) => set({ shoes }))}
        </div>
      );
      break;
    case 'age':
      body = age;
      break;
  }

  return (
    <div className="look">
      <div className="look__tabs" role="tablist">
        {TABS.filter((t) => t.id !== 'age' || age).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-label={t.label}
            className={tab === t.id ? 'look__tab look__tab--on' : 'look__tab'}
            onClick={() => setTab(t.id)}
          >
            {t.icon}
          </button>
        ))}
      </div>
      <div
        className="look__body"
        role={tab === 'clothes' || tab === 'age' || tab === 'extras' ? undefined : 'radiogroup'}
      >
        {body}
      </div>
    </div>
  );
}
