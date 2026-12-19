import { useState, type ReactNode } from 'react';
import {
  DEFAULT_LOOK,
  EYE_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  LOOK_PRESETS,
  SKIN_TONES,
} from '../content/avatar';
import { LookHead } from '../art/hero/LookHead';
import { DEFAULT_AVATAR } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { ItemIcon } from '../art/hero/ItemIcon';
import { HERO_POSES, type HeroPose } from '../art/hero/poses';
import { Chaser } from '../art/chasers';
import { getWorldArt } from '../art/worlds/registry';
import { WorldBackdrop } from '../art/worlds/WorldBackdrop';
import { getCutScene } from '../content/cutscenes';
import { getLevel, LEVELS, WORLDS } from '../content/levels';
import { SHOP_ITEMS } from '../content/shop';
import { STICKERS } from '../content/stickers';
import { Sticker } from '../ui/Sticker';
import { ScenePreview } from './ScenePreview';

/**
 * Dev-only page (open with #gallery in a dev build) for checking art at a glance.
 * `#gallery-poses` (or `gear`, `gear-poses`, `icons`, `hair`, `look`, `look-hats`, `stickers`, `worlds`) shows one
 * section on its own, for screenshots; `#gallery-worlds-1` shows one world's backdrops.
 */
/** Outfits for the every-pose rows: one row each, so every slot's gear is seen moving. */
const GEAR_SETS = [
  { hat: 'viking-helmet', cape: 'flame-cape', pack: 'bedroll', pet: 'fox' },
  {
    hat: 'knight-helmet',
    specs: 'hero-mask',
    cape: 'rainbow-cape',
    pack: 'eagle-wings',
    boots: 'rocket-boots',
    pet: 'dino',
  },
  {
    hat: 'ball-cap',
    specs: 'sunglasses',
    cape: 'checker-cape',
    pack: 'guitar',
    boots: 'roller-skates',
    pet: 'parrot',
  },
];

export function ArtGallery({ section }: { section?: string }) {
  const show = (name: string) => !section || section === name;
  // #gallery-worlds-1 shows one world's backdrops.
  const onlyWorld = section?.startsWith('worlds-') ? Number(section.slice(7)) : undefined;
  const [stumbleKey, setStumbleKey] = useState(0);
  const [sceneLevel, setSceneLevel] = useState<number | null>(null);

  const level = sceneLevel === null ? undefined : getLevel(sceneLevel);
  if (level) return <ScenePreview level={level} onClose={() => setSceneLevel(null)} />;

  return (
    <div className={section ? 'gallery gallery--sheet' : 'gallery'}>
      {(show('worlds') || onlyWorld) && (
        <>
          <h1>World backdrops: scene, map, page strip</h1>
          {WORLDS.filter((w) => !onlyWorld || w.id === onlyWorld).map((w) => (
            <div key={w.id} className="gallery__row">
              <BackdropFrame w={1280} h={800} scale={0.6}>
                <WorldBackdrop
                  worldId={w.id}
                  height={800}
                  horizon={330}
                  groundTop={470}
                  pathY={640}
                  smooth={false}
                  foreground
                />
              </BackdropFrame>
              <BackdropFrame w={1280} h={800} scale={0.36}>
                <WorldBackdrop worldId={w.id} height={800} horizon={190} groundTop={290} />
              </BackdropFrame>
              <BackdropFrame w={1280} h={240} scale={0.6}>
                <WorldBackdrop
                  worldId={w.id}
                  height={240}
                  horizon={120}
                  groundTop={168}
                  pathY={206}
                  detail={0.55}
                  smooth={false}
                />
              </BackdropFrame>
              {/* The world's chaser, as it runs on the page strip. */}
              <Chaser art={getWorldArt(w.id).chaser} scale={1.2} />
            </div>
          ))}
        </>
      )}
      {show('scenes') && (
        <>
          <h1>Cut scenes</h1>
          <div className="gallery__row">
            {LEVELS.filter((l) => getCutScene(l.id)).map((l) => (
              <button
                key={l.id}
                type="button"
                className="big-button big-button--quiet"
                onClick={() => setSceneLevel(l.id)}
              >
                {l.id}
              </button>
            ))}
          </div>
        </>
      )}
      {show('stickers') && (
        <>
          <h1>Stickers</h1>
          <div className="gallery__row">
            {STICKERS.map((s) => (
              <figure key={s.level}>
                <Sticker
                  levelId={s.level}
                  avatar={{ ...DEFAULT_AVATAR, gear: { hat: 'explorer-hat', cape: 'star-cape' } }}
                  width={280}
                />
                <figcaption>
                  {s.level}. {s.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      {show('poses') && (
        <>
          <h1>Hero poses</h1>
          <div className="gallery__row">
            {HERO_POSES.map((pose: HeroPose) => (
              <figure key={pose} onClick={() => pose === 'stumble' && setStumbleKey((k) => k + 1)}>
                <Hero
                  key={pose === 'stumble' ? stumbleKey : pose}
                  avatar={DEFAULT_AVATAR}
                  pose={pose}
                  size={230}
                />
                <figcaption>{pose}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      {show('gear') && (
        <>
          <h1>Shop gear</h1>
          <div className="gallery__row">
            {SHOP_ITEMS.map((item) => (
              <figure key={item.id}>
                <Hero
                  avatar={{ ...DEFAULT_AVATAR, gear: { [item.slot]: item.id } }}
                  pose={item.slot === 'pet' ? 'walk' : 'idle'}
                  size={190}
                />
                <figcaption>{item.name}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      {show('icons') && (
        <>
          <h1>Shop icons</h1>
          <div className="gallery__row">
            {SHOP_ITEMS.map((item) => (
              <figure key={item.id}>
                <ItemIcon item={item} size={110} />
                <figcaption>{item.name}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      {show('gear-poses') && (
        <>
          <h1>All gear, every pose</h1>
          {GEAR_SETS.map((gear, i) => (
            <div className="gallery__row" key={i}>
              {HERO_POSES.map((pose) => (
                <figure key={pose}>
                  <Hero avatar={{ ...DEFAULT_AVATAR, gear }} pose={pose} size={200} />
                  <figcaption>{pose}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </>
      )}
      {show('look') && (
        <>
          <h1>The Look (M8): presets, hair styles, parts</h1>
          <div className="gallery__row">
            {LOOK_PRESETS.map((look, i) => (
              <figure key={i}>
                <Hero
                  avatar={{
                    ...look,
                    shirt: ['#e63946', '#3a86ff', '#2a9d5c', '#ff9f1c', '#6a4c93', '#ff70a6'][i]!,
                  }}
                  pose={i % 2 ? 'cheer' : 'idle'}
                  size={210}
                  pet={false}
                />
                <figcaption>preset {i + 1}</figcaption>
              </figure>
            ))}
          </div>
          <div className="gallery__row">
            {HAIR_STYLES.map((hairStyle, i) => (
              <figure key={hairStyle}>
                <LookHead
                  look={{ ...DEFAULT_LOOK, hairStyle, hairColor: HAIR_COLORS[i % 5]!.value }}
                  size={130}
                />
                <figcaption>{hairStyle}</figcaption>
              </figure>
            ))}
          </div>
          <div className="gallery__row">
            {EYE_COLORS.map((e) => (
              <figure key={e.value}>
                <LookHead look={{ ...DEFAULT_LOOK, eyes: e.value }} size={110} />
                <figcaption>{e.name}</figcaption>
              </figure>
            ))}
            {(
              [
                ['lashes', { lashes: true }],
                ['freckles', { freckles: true, skin: SKIN_TONES[0].value }],
                ['glasses', { glasses: true }],
              ] as const
            ).map(([name, part]) => (
              <figure key={name}>
                <LookHead look={{ ...DEFAULT_LOOK, ...part }} size={110} />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
          <div className="gallery__row">
            {(['long', 'ponytail', 'pigtails', 'bob'] as const).map((hairStyle) =>
              (['happy', 'shout'] as const).map((pose) => (
                <figure key={hairStyle + pose}>
                  <Hero
                    avatar={{
                      ...DEFAULT_AVATAR,
                      hairStyle,
                      lashes: true,
                      gear: { hat: 'explorer-hat' },
                    }}
                    pose={pose === 'happy' ? 'run' : 'jump'}
                    expression={pose}
                    size={150}
                    wind={pose === 'shout' ? 0.8 : 0}
                    pet={false}
                  />
                  <figcaption>{hairStyle}, hat</figcaption>
                </figure>
              )),
            )}
          </div>
        </>
      )}
      {show('look-hats') && (
        <>
          <h1>Every hat on every hair style</h1>
          {SHOP_ITEMS.filter((i) => i.slot === 'hat').map((hat) => (
            <div key={hat.id} className="gallery__row">
              {HAIR_STYLES.map((hairStyle, i) => (
                <figure key={hairStyle}>
                  <LookHead
                    look={{ ...DEFAULT_LOOK, hairStyle, hairColor: HAIR_COLORS[i % 5]!.value }}
                    hat={hat.id}
                    crop="hat"
                    size={120}
                  />
                  <figcaption>
                    {hat.art}, {hairStyle}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </>
      )}
      {show('hair') && (
        <>
          <h1>Hair, skin, facing</h1>
          <div className="gallery__row">
            {HAIR_STYLES.map((hairStyle, i) => (
              <figure key={hairStyle}>
                <Hero
                  avatar={{
                    ...DEFAULT_AVATAR,
                    hairStyle,
                    hairColor: HAIR_COLORS[i]!.value,
                    skin: SKIN_TONES[i * 2]!.value,
                    shirt: ['#3a86ff', '#2a9d5c', '#6a4c93'][i]!,
                  }}
                  size={260}
                  facing={i === 2 ? 'left' : 'right'}
                />
                <figcaption>{hairStyle}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** A `w`×`h` design-px backdrop shown at `scale`. */
function BackdropFrame({
  w,
  h,
  scale,
  children,
}: {
  w: number;
  h: number;
  scale: number;
  children: ReactNode;
}) {
  return (
    <div style={{ width: w * scale, height: h * scale, overflow: 'hidden' }}>
      <div
        style={{
          position: 'relative',
          width: w,
          height: h,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Dev-only contact sheet for picking sticker moments: open `#moments-1-4` for levels 1 to 4,
 * each shown at several moments of its scene.
 */
export function StickerMoments({ from, to }: { from: number; to: number }) {
  return (
    <div className="moments">
      {LEVELS.filter((l) => l.id >= from && l.id <= to).map((l) => (
        <div key={l.id} className="moments__row">
          {[0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((m) => (
            <figure key={m}>
              <Sticker levelId={l.id} avatar={DEFAULT_AVATAR} width={300} tilt={false} moment={m} />
              <figcaption>
                {l.id}: {m}
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}
