import { describe, expect, it } from 'vitest';
import { exampleTemplates } from '../src/data/templateExamples';
import { createTemplateStore } from '../src/data/templateStore';
import { BUILTIN_CATEGORIES } from '../src/domain/labels';
import { LENGTHS } from '../src/domain/stack';

describe('templates', () => {
  it('adds, replaces by name and removes', () => {
    localStorage.clear();
    const store = createTemplateStore(localStorage);
    store.add({ name: 'Packing', title: 'Pack', description: '- [ ] Passport', colorId: '9' });
    const list = store.add({ name: 'packing', title: 'Pack', description: '- [ ] Passport\n- [ ] Charger', colorId: '9' });
    expect(list).toHaveLength(1);
    expect(list[0]!.description).toContain('Charger');
    expect(store.remove(list[0]!.id)).toEqual([]);
  });
});

describe('example templates', () => {
  const examples = () => [{ id: 'ex-a', name: 'Alpha', title: 'Alpha', description: '- [ ] a', colorId: '9', minutes: 30 }];

  it('shows the examples until the list is first changed, then keeps them', () => {
    localStorage.clear();
    const store = createTemplateStore(localStorage, examples);
    expect(store.load().map((x) => x.id)).toEqual(['ex-a']);
    const list = store.add({ name: 'Mine', title: 'Mine', description: '', colorId: '3' });
    expect(list.map((x) => x.name)).toEqual(['Alpha', 'Mine']);
  });

  it('brings deleted examples back', () => {
    localStorage.clear();
    const store = createTemplateStore(localStorage, examples);
    store.remove('ex-a');
    expect(store.missingExamples()).toHaveLength(1);
    expect(store.addExamples()).toBe(1);
    expect(store.load().map((x) => x.id)).toEqual(['ex-a']);
    expect(store.addExamples()).toBe(0);
  });
});

describe('the example list', () => {
  for (const lang of ['en', 'mn', 'ja'] as const) {
    it(`has unique ids and names, built-in categories and to-do lengths (${lang})`, () => {
      const list = exampleTemplates(lang);
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      expect(new Set(list.map((x) => x.name.toLocaleLowerCase())).size).toBe(list.length);
      for (const x of list) {
        expect(x.name.trim(), x.id).not.toBe('');
        if (x.label) expect(BUILTIN_CATEGORIES.map((c) => c.id), x.id).toContain(x.label);
        // The new stand-alone ones fit the to-do lengths exactly.
        if (x.minutes) expect(LENGTHS, x.id).toContain(x.minutes);
      }
    });
  }
});
