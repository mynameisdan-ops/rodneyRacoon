import { HOME_LEVEL, isBonusLevel, LEVELS } from '../../content/levels';
import { SKILL_LABEL } from '../../content/skills';
import { CONFIG } from '../../game/config';
import { isPassed, totalStars, type ProgressMap } from '../../game/progress';
import { TRAIL_COUNT } from '../../game/trails';
import { TRAILS } from '../../content/levels';
import { overall, skillRows, weakestFacts } from '../../game/stats';
import type { PlayerView } from '../../suite/contract';
import { percent, seconds, when } from '../../ui/format';
import { Choices, Stat } from '../../ui/SettingsParts';
import { Stars } from '../../ui/Stars';
import { asProfile, type LwhSave } from './save';

/** A Long Way Home's tabs in the parent's Settings: its settings and its progress. */

const HARDEST_TEXT = ['Easy', 'Medium', 'Hard', 'No limit'];

export function LwhSettings({ save, update }: { save: LwhSave; update(next: LwhSave): void }) {
  const set = (patch: Partial<LwhSave>) => update({ ...save, ...patch });
  return (
    <>
      <Choices
        label="Answers"
        value={save.autoSubmit}
        options={[
          { value: false, text: 'Press ✓ to check' },
          { value: true, text: 'Check by themselves' },
        ]}
        onPick={(autoSubmit) => set({ autoSubmit })}
      />
      <Choices
        label="Levels"
        value={save.unlockAll}
        options={[
          { value: false, text: 'Open one by one' },
          { value: true, text: 'All open' },
        ]}
        onPick={(unlockAll) => set({ unlockAll })}
      />
      <Choices
        label="Time per page"
        value={save.pageSeconds}
        options={CONFIG.pageChoices.map((s) => ({ value: s, text: `${s} s` }))}
        onPick={(pageSeconds) => set({ pageSeconds })}
      />
      <Choices
        label="Difficulty"
        value={save.adapts}
        options={[
          { value: true, text: 'Adapts' },
          { value: false, text: 'Stays put' },
        ]}
        onPick={(adapts) => set({ adapts })}
      />
      <Choices
        label="Hardest"
        value={save.hardest}
        options={CONFIG.adaptive.hardestChoices.map((h, i) => ({
          value: h,
          text: HARDEST_TEXT[i] ?? `${h}`,
        }))}
        onPick={(hardest) => set({ hardest })}
      />
      <Choices
        label="Math"
        value={save.addSubOnly}
        options={[
          { value: false, text: '+ − × ÷' },
          { value: true, text: '+ and − only' },
        ]}
        onPick={(addSubOnly) => set({ addSubOnly })}
      />
      {!save.addSubOnly && (
        <Choices
          label="× and ÷"
          value={save.mixMulDiv}
          options={[
            { value: false, text: 'In their levels' },
            { value: true, text: 'In every page' },
          ]}
          onPick={(mixMulDiv) => set({ mixMulDiv })}
        />
      )}
      <Choices
        label="Blocks"
        value={save.blocks}
        options={[
          { value: false, text: 'Off' },
          { value: true, text: 'Show each problem' },
        ]}
        onPick={(blocks) => set({ blocks })}
      />
      {save.blocks && (
        <Choices
          label="Blocks after"
          value={save.blocksDelay}
          options={CONFIG.blocks.delayChoices.map((s) => ({
            value: s,
            text: s === 0 ? 'Right away' : `${s} s`,
          }))}
          onPick={(blocksDelay) => set({ blocksDelay })}
        />
      )}
      <p className="settings__note">
        Difficulty adapts inside each level, never above Hardest. Blocks show how each problem
        works, after a wait so the problem is tried first (try 90 s per page with them). With + and
        − only, worlds 4 and 5 play bigger adding and taking away (making 100, then three-digit
        numbers) instead of × and ÷. After the trip home, a Harder trail opens on the world map
        (harder problems, some from a world ahead), then a Faster one (less time).
      </p>
    </>
  );
}

export function LwhProgress({ player: view, save }: { player: PlayerView; save: LwhSave }) {
  const player = asProfile(view, save);
  const rows = skillRows(player.stats);
  const all = overall(player.stats);
  // The trip home's levels, then any bonus levels after home (counted apart).
  const passedOf = (progress: ProgressMap, bonus: boolean) =>
    LEVELS.filter((l) => isBonusLevel(l.id) === bonus && isPassed(progress, l.id)).length;
  const bonusCount = LEVELS.filter((l) => isBonusLevel(l.id)).length;
  const passed = passedOf(player.progress, false);
  const bonusPassed = passedOf(player.progress, true);
  // The harder trails started so far, with how far along each is.
  const trails = Array.from({ length: TRAIL_COUNT - 1 }, (_, i) => i + 1)
    .map((t) => ({
      t,
      passed: passedOf(save.trailProgress[t] ?? {}, false),
    }))
    .filter((r) => r.passed > 0);
  const pages = [player.progress, ...Object.values(save.trailProgress)]
    .flatMap((m) => Object.values(m))
    .reduce((n, p) => n + p.plays, 0);
  const weak = weakestFacts(player.weakFacts);
  const recent = player.stats.recent.slice(0, 10);

  return (
    <div className="progress">
      <div className="progress__summary">
        <Stat label="Levels passed" value={`${passed} / ${HOME_LEVEL}`} />
        {bonusCount > 0 && (
          <Stat label="Bonus levels" value={`${bonusPassed} / ${bonusCount}`} />
        )}
        <Stat label="Stars" value={`★ ${totalStars(player.progress)}`} />
        {trails.map((r) => (
          <Stat
            key={r.t}
            label={`${TRAILS[r.t]?.name} trail`}
            value={`${r.passed} / ${HOME_LEVEL}`}
          />
        ))}
        <Stat label="Pages played" value={`${pages}`} />
        <Stat label="Right" value={all.answered ? percent(all.right) : '–'} />
        <Stat label="Per answer" value={all.answered ? seconds(all.seconds) : '–'} />
      </div>
      {all.answered === 0 && (
        <p className="settings__note">
          Stats start with the next page {player.name} plays (pages played before this update count
          in levels and stars only).
        </p>
      )}
      <div className="progress__columns">
        <div>
          <h3>By fact family</h3>
          {rows.length > 0 ? (
            <table className="progress__table">
              <thead>
                <tr>
                  <th>Facts</th>
                  <th>Answered</th>
                  <th>Right</th>
                  <th>1st try</th>
                  <th>Per answer</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.skill}>
                    <td>{SKILL_LABEL[r.skill]}</td>
                    <td>{r.answered}</td>
                    <td>
                      <span className="progress__bar" style={{ width: `${r.right * 64}px` }} />
                      {percent(r.right)}
                    </td>
                    <td>{percent(r.firstTry)}</td>
                    <td>{seconds(r.seconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="settings__note">Nothing yet.</p>
          )}
        </div>
        <div>
          <h3>Facts to practise (times missed)</h3>
          {weak.length > 0 ? (
            <ul className="progress__facts">
              {weak.map((w) => (
                <li key={w.problem.key}>
                  <span className="progress__fact">
                    {w.problem.a} {w.problem.op} {w.problem.b} = {w.problem.result}
                  </span>
                  <span className="progress__misses">{w.misses}×</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="settings__note">None right now.</p>
          )}
          <h3>Recent pages</h3>
          {recent.length > 0 ? (
            <table className="progress__table progress__table--pages">
              <tbody>
                {recent.map((p) => (
                  <tr key={`${p.at}-${p.level}`}>
                    <td>{when(p.at)}</td>
                    <td>Level {p.level}</td>
                    <td>
                      {p.right}/{p.total}
                    </td>
                    <td>{p.passed ? <Stars count={p.stars} size={20} /> : 'retry'}</td>
                    <td>{p.seconds} s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="settings__note">None yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
