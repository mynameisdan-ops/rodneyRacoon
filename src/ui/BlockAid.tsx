import { memo, type CSSProperties } from 'react';
import type { Problem } from '../game/problems';
import { BLOCK_BOX, BLOCK_TIMING, blockPicture } from './blockLayout';

/**
 * A problem drawn as blocks that join, turn gray, group or split (the parent's "Blocks"
 * setting). Its box is always the same size, picture or not, so nothing on the page moves.
 * The picture fades in after `delaySeconds`, so the child tries the problem first; the wait
 * is all CSS (`animation-delay`), so there is no timer, and a new problem (a new `key`) or a
 * resumed page (a remount) starts the wait again. Only `transform` and `opacity` animate.
 */
export const BlockAid = memo(function BlockAid(props: { problem: Problem; delaySeconds: number }) {
  const pic = blockPicture(props.problem);
  const wait = props.delaySeconds * 1000;
  const timing = {
    '--block-wait': `${wait}ms`,
    '--block-fade': `${BLOCK_TIMING.fadeIn}ms`,
    '--block-start': `${wait + BLOCK_TIMING.start}ms`,
    '--block-move': `${BLOCK_TIMING.move}ms`,
    width: BLOCK_BOX.w,
    height: BLOCK_BOX.h,
  } as CSSProperties;
  return (
    <div className="block-aid" style={timing} aria-hidden="true">
      {pic?.frames.map((f, i) => (
        <div
          key={`f${i}`}
          className={f.lit ? 'block-aid__frame block-aid__frame--lit' : 'block-aid__frame'}
          style={
            {
              left: f.x,
              top: f.y,
              width: f.w,
              height: f.h,
              ...(f.delay !== undefined ? { '--own': `${f.delay}ms` } : {}),
            } as CSSProperties
          }
        />
      ))}
      {pic?.blocks.map((k, i) => {
        const cls = [
          'block',
          `block--${k.tone}`,
          k.rod ? 'block--rod' : '',
          k.ghost ? 'block--ghost' : '',
          k.taken ? 'block--taken' : '',
          k.lit ? 'block--lit' : '',
          k.from ? (k.enters ? 'block--enters' : 'block--moves') : '',
        ].join(' ');
        const style = {
          left: k.x,
          top: k.y,
          width: k.w,
          height: k.h,
          ...(k.from ? { '--dx': `${k.from.x - k.x}px`, '--dy': `${k.from.y - k.y}px` } : {}),
          ...(k.delay ? { '--own': `${k.delay}ms` } : {}),
        } as CSSProperties;
        return <div key={i} className={cls} style={style} />;
      })}
    </div>
  );
});
