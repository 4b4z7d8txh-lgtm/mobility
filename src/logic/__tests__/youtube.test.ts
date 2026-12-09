import { describe, expect, it } from 'vitest';
import { extractYouTubeId, isPlaceholder, mergeVideos } from '../youtube';
import type { Video } from '../../types';

describe('extractYouTubeId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=abcdefghijk', 'abcdefghijk'],
    ['https://youtube.com/watch?v=abcdefghijk&t=30s', 'abcdefghijk'],
    ['https://youtu.be/abcdefghijk?si=xyz', 'abcdefghijk'],
    ['https://www.youtube.com/shorts/abcdefghijk', 'abcdefghijk'],
    ['https://www.youtube-nocookie.com/embed/abcdefghijk', 'abcdefghijk'],
    ['https://m.youtube.com/watch?v=abc_efg-ijk', 'abc_efg-ijk'],
    ['youtu.be/abcdefghijk', 'abcdefghijk'],
    ['abcdefghijk', 'abcdefghijk'],
  ])('%s', (input, id) => expect(extractYouTubeId(input)).toBe(id));

  it.each(['', 'TODO: add URL', 'https://vimeo.com/123', 'https://youtube.com/watch?v=short'])('rejects %s', (s) =>
    expect(extractYouTubeId(s)).toBeNull(),
  );
});

describe('mergeVideos', () => {
  const v = (id: string, extra: Partial<Video> = {}): Video => ({
    id, title: id, channel: 'c', url: 'TODO: add URL', durationMin: 5, bodyAreas: [], tags: [], intensity: 'gentle', ...extra,
  });
  it('lets app videos replace seed placeholders', () => {
    const merged = mergeVideos([v('todo-a'), v('todo-b')], [v('abcdefghijk', { url: 'https://youtu.be/abcdefghijk', replaces: 'todo-a' })]);
    expect(merged.map((x) => x.id)).toEqual(['todo-b', 'abcdefghijk']);
    expect(isPlaceholder(merged[1])).toBe(false);
    expect(isPlaceholder(merged[0])).toBe(true);
  });
});
