import AsyncStorage from '@react-native-async-storage/async-storage';
import {EMPTY_LIBRARY, isValidLibrary} from '../slideshow/library';
import {SAMPLE_SLIDESHOW_NAME, sampleLibrary} from '../slideshow/sample';
import {
  loadSlideshowLibrary,
  OLD_SLIDESHOW_QUEUE_KEY,
  SLIDESHOW_LIBRARY_KEY,
} from '../slideshow/storage';

const getItem = AsyncStorage.getItem as jest.Mock;

function storedValues(values: Record<string, string | null>) {
  getItem.mockImplementation(async (key: string) => values[key] ?? null);
}

beforeEach(() => {
  getItem.mockReset();
  getItem.mockResolvedValue(null);
});

describe('sample slideshow', () => {
  test('is a valid library with five frames, active, unsaved', () => {
    const library = sampleLibrary();
    expect(isValidLibrary(library)).toBe(true);
    expect(library.slideshows).toHaveLength(1);
    expect(library.activeId).toBe(library.slideshows[0].id);
    expect(library.lastSaved).toBeNull();

    const sample = library.slideshows[0];
    expect(sample.name).toBe(SAMPLE_SLIDESHOW_NAME);
    expect(sample.items.map(i => i.label)).toEqual([
      'Heart',
      'Smiley',
      'Rainbow',
      'Star',
      'Music note',
    ]);
    for (const item of sample.items) {
      expect(item.pixels).toHaveLength(256);
    }
  });

  test('frames are not blank and not identical', () => {
    const items = sampleLibrary().slideshows[0].items;
    const signatures = items.map(i => JSON.stringify(i.pixels));
    expect(new Set(signatures).size).toBe(items.length);
    for (const item of items) {
      expect(item.pixels.some(([r, g, b]) => r + g + b > 0)).toBe(true);
    }
  });
});

describe('first-run seeding', () => {
  test('seeds the sample when no slideshow data exists', async () => {
    storedValues({});
    const library = await loadSlideshowLibrary();
    expect(library).toEqual(sampleLibrary());
  });

  test('loads a stored library as-is, without seeding', async () => {
    const stored = {
      slideshows: [{id: 'a', name: 'Mine', items: []}],
      activeId: 'a',
      lastSaved: null,
    };
    storedValues({[SLIDESHOW_LIBRARY_KEY]: JSON.stringify(stored)});
    await expect(loadSlideshowLibrary()).resolves.toEqual(stored);
  });

  test('a stored empty library stays empty: deleting the sample sticks', async () => {
    storedValues({
      [SLIDESHOW_LIBRARY_KEY]: JSON.stringify(EMPTY_LIBRARY),
    });
    await expect(loadSlideshowLibrary()).resolves.toEqual(EMPTY_LIBRARY);
  });

  test('corrupt stored data loads empty, never seeded over', async () => {
    storedValues({[SLIDESHOW_LIBRARY_KEY]: 'not json'});
    await expect(loadSlideshowLibrary()).resolves.toEqual(EMPTY_LIBRARY);
  });

  test('an old queue migrates instead of seeding', async () => {
    const oldItem = {
      id: 'old-1',
      label: 'Old',
      detail: 'test',
      pixels: Array.from({length: 256}, () => [0, 0, 0]),
    };
    storedValues({
      [OLD_SLIDESHOW_QUEUE_KEY]: JSON.stringify([oldItem]),
    });
    const library = await loadSlideshowLibrary();
    expect(library.slideshows).toHaveLength(1);
    expect(library.slideshows[0].name).toBe('My slideshow');
    expect(library.slideshows[0].items).toHaveLength(1);
  });
});
