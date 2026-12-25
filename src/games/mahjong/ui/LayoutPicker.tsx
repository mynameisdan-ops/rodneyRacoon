import { WorldBackdrop } from '../../../art/worlds/WorldBackdrop';
import { Stars } from '../../../ui/Stars';
import { extent, LAYOUTS, type Layout } from '../logic/layouts';
import type { MahjongSave } from '../logic/progress';

const SHADES = ['#fff3d8', '#f7d98a', '#f0b850', '#e8923b', '#d8602f'];

/** A layout drawn small, each layer a deeper color. */
function Preview({ layout }: { layout: Layout }) {
  const { w, h } = extent(layout);
  return (
    <svg
      width={250}
      height={150}
      viewBox={`-0.5 -0.5 ${w + 1} ${h * 1.2 + 1}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      {layout.slots.map(({ x, y, z }) => (
        <rect
          key={`${x}/${y}/${z}`}
          x={x - z * 0.15}
          y={(y - z * 0.15) * 1.2}
          width={1.94}
          height={2.34}
          rx={0.3}
          fill={SHADES[z]}
          stroke="#1a1220"
          strokeWidth={0.16}
        />
      ))}
    </svg>
  );
}

/** The boards to clear alone, small to big; all are open. */
export function LayoutPicker({
  save,
  onPick,
  onBack,
}: {
  save: MahjongSave;
  onPick(layout: Layout): void;
  onBack(): void;
}) {
  return (
    <div className="bg-title bg--mahjong">
      <WorldBackdrop worldId="backyard" height={800} horizon={420} groundTop={560} />
      <div className="bg-title__bar">
        <button type="button" className="icon-button" aria-label="Back" onClick={onBack}>
          ◀
        </button>
      </div>
      <div className="mj-boards">
        {LAYOUTS.map((layout) => (
          <button
            key={layout.id}
            type="button"
            className="bg-card mj-board"
            aria-label={`${layout.name}, ${layout.slots.length} tiles`}
            onClick={() => onPick(layout)}
          >
            <Preview layout={layout} />
            <span className="mj-board__name">
              {layout.name} <small>{layout.slots.length}</small>
            </span>
            <Stars count={save.boards[layout.id]?.stars ?? 0} size={40} />
          </button>
        ))}
      </div>
    </div>
  );
}
