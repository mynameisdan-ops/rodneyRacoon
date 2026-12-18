import { describe, expect, it } from 'vitest';
import { emptyLwhSave, opensWithStory, resetLwhSave } from './save';

describe('the story opening', () => {
  it('plays once, before level 1 of the first trip home', () => {
    const fresh = emptyLwhSave({ age: 6 });
    expect(fresh.seenOpening).toBe(false);
    expect(opensWithStory(fresh, 1, 0)).toBe(true);
    // Not before other levels, and not on the harder trails.
    expect(opensWithStory(fresh, 2, 0)).toBe(false);
    expect(opensWithStory(fresh, 1, 1)).toBe(false);
    // Once seen, never again on its own (the map can replay it).
    expect(opensWithStory({ ...fresh, seenOpening: true }, 1, 0)).toBe(false);
  });

  it('starting over plays it again', () => {
    const seen = { ...emptyLwhSave({ age: 9 }), seenOpening: true };
    expect(resetLwhSave(seen).seenOpening).toBe(false);
  });
});
