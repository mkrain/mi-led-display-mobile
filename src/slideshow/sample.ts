import type {RGB} from '../conversion/convert';
import type {SlideshowItem} from './queue';
import type {SlideshowLibrary} from './library';

/**
 * Built-in sample slideshow, seeded on first run so a new
 * install has something to save to the panel straight away.
 * Five frames: Heart, Smiley, Rainbow, Star, Music note.
 *
 * Frames are stored as 16 strings of 16 characters, one
 * character per pixel, decoded through the palette below.
 * '.' is black, the panel off state. The same five frames
 * ship in the repo as docs/sample-slideshow.png, a sprite
 * sheet in the app's own export format, so the sample can
 * be brought back with Slideshow > Import after deletion.
 */
export const SAMPLE_SLIDESHOW_NAME = 'Sample slideshow';

const PALETTE: Record<string, RGB> = {
  '.': [0, 0, 0],
  'A': [255, 190, 0],
  'B': [0, 160, 255],
  'C': [0, 220, 255],
  'G': [0, 220, 60],
  'M': [255, 60, 200],
  'O': [255, 140, 0],
  'R': [255, 32, 64],
  'V': [150, 80, 255],
  'W': [255, 255, 255],
  'Y': [255, 210, 0],
  'a': [255, 240, 170],
  'c': [255, 120, 140],
  'g': [190, 200, 215],
  'o': [255, 150, 0],
  'p': [255, 140, 170],
  'r': [255, 0, 0],
  'y': [255, 235, 0],
};

type SampleFrame = {id: string; label: string; rows: string[]};

const SAMPLE_FRAMES: SampleFrame[] = [
  {
    id: 'sample-heart',
    label: 'Heart',
    rows: [
      '................',
      '..RRR.....RRR...',
      '.RppRR...RRRRR..',
      'RpWpRRR.RRRRRRR.',
      'RppRRRRRRRRRRRR.',
      'RRRRRRRRRRRRRRR.',
      '.RRRRRRRRRRRRR..',
      '.RRRRRRRRRRRRR..',
      '..RRRRRRRRRRR...',
      '...RRRRRRRRR....',
      '....RRRRRRR.....',
      '.....RRRRR......',
      '......RRR.......',
      '.......R........',
      '................',
      '................',
    ],
  },
  {
    id: 'sample-smiley',
    label: 'Smiley',
    rows: [
      '................',
      '....oooooooo....',
      '...ooYYYYYYoo...',
      '..ooYYYYYYYYoo..',
      '.ooYYYYYYYYYYoo.',
      '.oYY..YYYY..YYo.',
      '.oYY..YYYY..YYo.',
      '.oYYYYYYYYYYYYo.',
      '.oYYYYYYYYYYYYo.',
      '.ocY.YYYYYY.Yco.',
      '.ocYY......YYco.',
      '.ooYYY....YYYoo.',
      '..ooYYYYYYYYoo..',
      '...ooYYYYYYoo...',
      '....oooooooo....',
      '................',
    ],
  },
  {
    id: 'sample-rainbow',
    label: 'Rainbow',
    rows: [
      '...rrrrrrrrrr...',
      '.rrrrrrrrrrrrrr.',
      'rrrOOOOOOOOOOrrr',
      'rOOyyyyyyyyyyOOr',
      'OOyyGGGGGGGGyyOO',
      'yyGGBBBBBBBBGGyy',
      'yGBBVVVVVVVVBBGy',
      'GBBV........VBBG',
      'BBV..........VBB',
      'BV............VB',
      'V..............V',
      'V..............V',
      'VWW..........WWV',
      'WWWWW......WWWWW',
      'gWWWg......gWWWg',
      '................',
    ],
  },
  {
    id: 'sample-star',
    label: 'Star',
    rows: [
      '.......A........',
      '.......A........',
      '.W.....A........',
      '......AAA.....W.',
      '......AAA.......',
      '......AAA.......',
      '.AAAAAAAAAAAAA..',
      '...AAAAaaAAA....',
      '....AAaaaaA.....',
      '.....AAaaA......',
      '....AAAAAAA.....',
      '....AAA.AAA.....',
      '....A.....A..W..',
      '..WA.......A....',
      '................',
      '................',
    ],
  },
  {
    id: 'sample-music-note',
    label: 'Music note',
    rows: [
      '................',
      '.....MMMMMMM....',
      '.....MMMMMMMM...',
      '.....MM....MM...',
      '.....MM.....MM..',
      '.....MM......MM.',
      '.....MM.......M.',
      '.....MM.........',
      '.....MM.........',
      '.....MM.........',
      '..CCCCCC........',
      '.CCCCCCCC.......',
      'CCCCCCCCC.......',
      '.CCCCCCC........',
      '................',
      '................',
    ],
  },
];

function decodeFrame(frame: SampleFrame): SlideshowItem {
  const pixels: RGB[] = [];
  for (const row of frame.rows) {
    for (const ch of row) {
      const rgb = PALETTE[ch];
      if (!rgb) {
        throw new Error(`unknown sample palette character: ${ch}`);
      }
      pixels.push([...rgb] as RGB);
    }
  }
  return {
    id: frame.id,
    label: frame.label,
    detail: 'Sample · built-in',
    pixels,
  };
}

/**
 * The library a first run starts with: the sample slideshow,
 * active, nothing saved to the panel yet. Ids are fixed, so
 * re-seeding before the first save is identical every time.
 */
export function sampleLibrary(): SlideshowLibrary {
  return {
    slideshows: [
      {
        id: 'sample-slideshow',
        name: SAMPLE_SLIDESHOW_NAME,
        items: SAMPLE_FRAMES.map(decodeFrame),
      },
    ],
    activeId: 'sample-slideshow',
    lastSaved: null,
  };
}
