import { describe, expect, it } from 'vitest';
import { completeProjects, filterProjects, neighbours, techUsage } from './projects.js';

const list = [
  { title: 'FocusFlow', summary: 'Pomodoro timer', category: 'Productivity', techStack: ['HTML', 'JavaScript'] },
  { title: 'BudgetWise', summary: 'Track spending', category: 'Finance', techStack: ['CSS', 'JavaScript'] },
];

describe('filterProjects', () => {
  it('returns everything without filters', () => expect(filterProjects(list, {})).toHaveLength(2));
  it('filters by technology', () => expect(filterProjects(list, { tech: 'HTML' }).map((p) => p.title)).toEqual(['FocusFlow']));
  it('searches title, summary and stack, case-insensitively', () => {
    expect(filterProjects(list, { q: 'spend' }).map((p) => p.title)).toEqual(['BudgetWise']);
    expect(filterProjects(list, { q: 'javascript' })).toHaveLength(2);
  });
  it('combines category and search', () => expect(filterProjects(list, { q: 'timer', category: 'Finance' })).toHaveLength(0));
});

describe('completeProjects', () => {
  const cms = [{ slug: 'a', title: 'A', level: 'Beginner', order: 1 }, { slug: 'b', title: 'B (CMS)', level: 'Advanced', order: 9, coverImage: null }];
  const bundled = [
    { slug: 'b', title: 'B', coverImage: { url: '/b.jpg' }, level: 'Advanced' },
    { slug: 'c', title: 'C', level: 'Advanced', order: 1 },
    { slug: 'removed', title: 'Removed in the CMS', level: 'Advanced' },
  ];
  const out = completeProjects(cms, bundled, ['b', 'c']);
  it('adds listed bundled projects once and sorts by level, then order', () => expect(out.map((p) => p.slug)).toEqual(['c', 'b', 'a']));
  it('keeps the CMS version and fills a missing cover', () => {
    expect(out[1].title).toBe('B (CMS)');
    expect(out[1].coverImage.url).toBe('/b.jpg');
  });
  it('finds neighbours at the ends and for unknown slugs', () => {
    expect(neighbours(out, 'c')).toEqual({ prev: null, next: { slug: 'b', title: 'B (CMS)' } });
    expect(neighbours(out, 'x')).toEqual({ prev: null, next: null });
  });
});

describe('techUsage', () => {
  it('lists technologies by how many projects use them', () => {
    const usage = techUsage(list);
    expect(usage[0]).toMatchObject({ name: 'JavaScript', projects: [{ title: 'FocusFlow' }, { title: 'BudgetWise' }] });
    expect(usage).toHaveLength(3);
  });
});
