import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ADAPTERS, GUIDED } from '../../src/adapters/index.js';

// Floo is a guided provider (like Railway and Render): one account covers hosting and managed
// Postgres, but golive has no automated adapter for it yet, so it must appear in the menu as
// guided only, never as an automated adapter.
describe('Floo guided provider', () => {
  it('is registered once as a guided hosting + db provider', () => {
    const guided = GUIDED.filter((g) => g.id === 'floo');
    expect(guided).toHaveLength(1);
    expect(guided[0]).toMatchObject({ title: 'Floo', axes: ['hosting', 'db'] });
    expect(ADAPTERS.some((a) => a.id === 'floo')).toBe(false);
  });

  it('keeps the guided hosting list alphabetical', () => {
    const hosting = GUIDED.filter((g) => g.axes.includes('hosting')).map((g) => g.id);
    expect(hosting).toEqual([...hosting].sort());
  });

  it('documents the MCP connection and the FLOO_KEY secret rule in its reference', () => {
    const ref = readFileSync(new URL('../../skills/golive/references/floo.md', import.meta.url), 'utf8');
    expect(ref).toContain('https://api.getfloo.com/mcp');
    expect(ref).toContain('FLOO_KEY');
    expect(ref).toContain('Never print or inspect the key');
    expect(ref).toContain('guided.md');
  });
});
