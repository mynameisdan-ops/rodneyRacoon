import type { Song } from '../audio/notation';

/**
 * The music (data only): a theme for the title and one per world, plus short stings. Notation:
 * `src/audio/notation.ts` (8 eighth-note steps a bar; `-` holds, `.` rests). The sequencer adds
 * the bass, arpeggio and drums from each song's styles; on a timed page a world's theme plays
 * without its tune, so it doesn't pull attention from the math.
 */
export type SongId =
  | 'title'
  | 'world1'
  | 'world2'
  | 'world3'
  | 'world4'
  | 'world5'
  | 'world6'
  | 'crunchy'
  | 'wagons'
  | 'magpie'
  | 'library'
  | 'board';
export type StingId = 'win' | 'retry' | 'world' | 'home';

// prettier-ignore
export const SONGS: Record<SongId, Song> = {
  // The title: warm and adventurous, in C.
  title: {
    bpm: 116, form: 'AABA', lead: 'square', bass: 'rootFifth', arp: 'up', drums: 'beat',
    sections: {
      A: {
        chords: 'C | Am | F | G',
        lead: 'E5 - G5 - C6 - B5 A5 | A5 - E5 - - - C5 D5 | F5 - A5 - C6 - D6 C6 | B5 - - - G5 - . .',
      },
      B: {
        chords: 'F | G | Em Am | Dm G',
        lead: 'A5 - - C6 A5 - F5 - | G5 - - B5 G5 - D5 - | E5 - G5 - A5 - C6 - | D6 - C6 - B5 - G5 -',
      },
    },
  },
  // World 1, the old mine: a bouncy minor tune on a xylophone, a mine-cart bass.
  world1: {
    bpm: 104, form: 'AABA', lead: 'bell', bass: 'walk', arp: 'none', drums: 'soft',
    sections: {
      A: {
        chords: 'Am | Am | F | E',
        lead: 'A4 . C5 E5 A5 - E5 . | G5 . E5 . C5 D5 E5 . | F5 . A5 . C6 - A5 . | G#5 - - - E5 . B4 .',
      },
      B: {
        chords: 'Dm | Am | F | E',
        lead: 'D5 . F5 . A5 . F5 . | E5 . A5 . C6 . A5 . | F5 . E5 . D5 . C5 . | B4 - - . E5 - - .',
      },
    },
  },
  // World 2, the forest: a gentle flute over rolling arpeggios, in G.
  world2: {
    bpm: 108, form: 'AABA', lead: 'flute', bass: 'rootFifth', arp: 'updown', drums: 'soft',
    sections: {
      A: {
        chords: 'G | Em | C | D',
        lead: 'B4 - D5 - G5 - - - | F#5 - E5 - D5 - B4 - | C5 - E5 - G5 - A5 G5 | F#5 - - - D5 - - -',
      },
      B: {
        chords: 'C | D | Bm Em | Am D',
        lead: 'E5 - - G5 E5 - C5 - | D5 - - F#5 A5 - - - | B5 - A5 - G5 - F#5 E5 | E5 - - - F#5 - - -',
      },
    },
  },
  // World 3, the river: quick and splashy, in D.
  world3: {
    bpm: 126, form: 'AABA', lead: 'square', bass: 'pulse', arp: 'up', drums: 'beat',
    sections: {
      A: {
        chords: 'D | A | Bm | G',
        lead: 'F#5 . A5 . D6 - A5 F#5 | E5 - A5 - C#6 - - . | D6 . B5 . F#5 . B5 . | A5 - G5 - F#5 - E5 -',
      },
      B: {
        chords: 'G | A | F#m Bm | G A',
        lead: 'B5 - - A5 G5 - D5 - | C#6 - - B5 A5 - E5 - | F#5 - A5 - D6 - F#6 - | E6 - D6 - C#6 - A5 -',
      },
    },
  },
  // World 4, the mountains: slow and grand, a horn over a march, in F.
  world4: {
    bpm: 92, form: 'AABA', lead: 'triangle', bass: 'long', arp: 'up', drums: 'march',
    sections: {
      A: {
        chords: 'F | C | Dm | Bb',
        lead: 'C5 - - F5 F5 - G5 - | A5 - - - G5 - - - | D5 - - F5 A5 - C6 - | Bb5 - - - A5 - G5 -',
      },
      B: {
        chords: 'Dm | Bb | F C | Bb C',
        lead: 'D6 - - - A5 - - - | Bb5 - - - F5 - - - | A5 - - G5 F5 - E5 - | D5 - - - E5 - G5 -',
      },
    },
  },
  // World 5, the canyon: a western gallop, in E minor, riding home.
  world5: {
    bpm: 132, form: 'AABA', lead: 'flute', bass: 'gallop', arp: 'none', drums: 'gallop',
    sections: {
      A: {
        chords: 'Em | Em | C | D',
        lead: 'E5 - - - B4 - E5 - | G5 - F#5 - E5 - D5 - | E5 - - - C5 - E5 G5 | F#5 - - - - - . .',
      },
      B: {
        chords: 'G | D | C | B7',
        lead: 'B5 - - - G5 - B5 - | A5 - - - F#5 - D5 - | E5 - G5 - C6 - B5 A5 | B5 - - - D#5 - F#5 -',
      },
    },
  },
  // World 6, the Hometown Fair: a calliope-style fairground tune in C, an oom-pah bass with
  // off-beat chords (the notation is 4/4 only, so a bouncy two-step rather than a waltz).
  world6: {
    bpm: 138, form: 'AABA', lead: 'bell', bass: 'pulse', arp: 'stab', drums: 'beat',
    sections: {
      A: {
        chords: 'C | G | G | C',
        lead: 'E5 - G5 - C6 - G5 . | F5 - D5 - B4 - D5 . | G5 - F5 E5 D5 - B4 . | C5 - E5 - G5 - - .',
      },
      B: {
        chords: 'F | C | D7 | G',
        lead: 'A5 - C6 - A5 - F5 . | G5 - E5 - C5 - E5 . | F#5 - A5 - D6 - C6 . | B5 - - - G5 - . .',
      },
    },
  },
  // Crunchy Numbers: a bouncy night-picnic tune in F, a skipping bass.
  crunchy: {
    bpm: 120, form: 'AABA', lead: 'bell', bass: 'walk', arp: 'none', drums: 'soft',
    sections: {
      A: {
        chords: 'F | Dm | Bb | C',
        lead: 'F5 . A5 . C6 - A5 . | D5 . F5 . A5 - F5 . | Bb4 . D5 . F5 . G5 . | E5 - - . C5 - - .',
      },
      B: {
        chords: 'Bb | F | G | C',
        lead: 'D5 - F5 - Bb5 - - . | C5 - F5 - A5 - - . | B4 . D5 . G5 . F5 . | E5 - G5 - C6 - - .',
      },
    },
  },
  // Western Wagons: a rolling trail song in G, an oom-pah bass under a fiddle-like flute.
  wagons: {
    bpm: 112, form: 'AABA', lead: 'flute', bass: 'rootFifth', arp: 'none', drums: 'soft',
    sections: {
      A: {
        chords: 'G | C | G | D',
        lead: 'D5 - G5 . G5 A5 B5 . | C6 - B5 . A5 - G5 . | B5 . D6 . B5 . G5 . | A5 - - . F#5 - D5 .',
      },
      B: {
        chords: 'C | G | Am D | G',
        lead: 'E5 - G5 - C6 - B5 A5 | B5 - G5 - D5 - - . | E5 . A5 . F#5 . D5 . | G5 - - - - - . .',
      },
    },
  },
  // Magpie on the Map: a sneaky tiptoe in A minor, a walking bass, then a brighter chase.
  magpie: {
    bpm: 108, form: 'AABA', lead: 'flute', bass: 'walk', arp: 'none', drums: 'soft',
    sections: {
      A: {
        chords: 'Am | Dm | E | Am',
        lead: 'A4 . C5 . E5 . D5 C5 | D5 . F5 . A5 - - . | G#5 . E5 . B4 . D5 . | C5 - A4 - - - . .',
      },
      B: {
        chords: 'F | C | Dm | E',
        lead: 'A5 - C6 - A5 . F5 . | G5 - E5 - C5 - - . | F5 . A5 . D6 - C6 . | B5 - G#5 - E5 - - .',
      },
    },
  },
  // Library After Dark: a tiptoeing mystery in D minor, plucked bell over a walking bass.
  library: {
    bpm: 96, form: 'AABA', lead: 'bell', bass: 'walk', arp: 'none', drums: 'soft',
    sections: {
      A: {
        chords: 'Dm | Dm | Gm | A',
        lead: 'D5 . . F5 . . A5 . | G5 . F5 . E5 . D5 . | Bb4 . D5 . G5 - F5 . | E5 - - . C#5 - A4 .',
      },
      B: {
        chords: 'Bb | F | Gm | A',
        lead: 'F5 . D5 . Bb4 - - . | A4 . C5 . F5 - - . | G5 . Bb5 . A5 . G5 . | E5 - - - A4 - - .',
      },
    },
  },
  // Chess and checkers: a slow, thoughtful stroll in F that leaves room to think.
  board: {
    bpm: 84, form: 'AABA', lead: 'flute', bass: 'rootFifth', arp: 'none', drums: 'none',
    sections: {
      A: {
        chords: 'F | Dm | Bb | C',
        lead: 'C5 - . A4 C5 - F5 - | A5 - . F5 D5 - - . | D5 - . F5 Bb5 - A5 - | G5 - - - . . C5 .',
      },
      B: {
        chords: 'Bb | F | Gm | C',
        lead: 'D5 - F5 - Bb5 - . . | A5 - F5 - C5 - . . | Bb4 - D5 - G5 - F5 - | E5 - - - C5 - . .',
      },
    },
  },
};

// prettier-ignore
export const STINGS: Record<StingId, Song> = {
  // A passed page: a quick rising fanfare.
  win: {
    bpm: 150, form: 'A', lead: 'square', bass: 'long', arp: 'none', drums: 'hit', sting: true,
    sections: { A: { chords: 'C | C', lead: 'G4 C5 E5 G5 C6 - E6 - | G6 - - - - - . .' } },
  },
  // A page to try again: gentle and hopeful, rising at the end.
  retry: {
    bpm: 112, form: 'A', lead: 'flute', bass: 'long', arp: 'none', drums: 'none', sting: true,
    sections: { A: { chords: 'F | C', lead: 'C5 - D5 - E5 - G5 - | A5 - - - G5 - - .' } },
  },
  // A world's boss beaten.
  world: {
    bpm: 120, form: 'A', lead: 'square', bass: 'rootFifth', arp: 'stab', drums: 'march', sting: true,
    sections: {
      A: {
        chords: 'C | F | G | C',
        lead: 'G5 - - G5 C6 - - - | A5 - - A5 F5 - - - | B5 - D6 - G6 - F6 - | E6 - - - - - . .',
      },
    },
  },
  // Home at last (level 40): the title tune, then a big finish.
  home: {
    bpm: 132, form: 'A', lead: 'square', bass: 'rootFifth', arp: 'up', drums: 'beat', sting: true,
    sections: {
      A: {
        chords: 'C | Am | F | G | C | C',
        lead: 'E5 - G5 - C6 - B5 A5 | A5 - E5 - - - C5 D5 | F5 - A5 - C6 - D6 C6 | B5 - - - G5 - - - | C6 - - - G5 - C6 - | E6 - - - - - . .',
      },
    },
  },
};

/** The theme for a world (the title theme for anything else). */
export function worldSong(worldId: number): SongId {
  return worldId >= 1 && worldId <= 6 ? (`world${worldId}` as SongId) : 'title';
}
