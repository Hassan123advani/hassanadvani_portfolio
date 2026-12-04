import { describe, expect, it } from 'vitest';
import { filterProjects } from './projects.js';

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
