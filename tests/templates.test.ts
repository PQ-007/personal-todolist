import { describe, expect, it } from 'vitest';
import { createTemplateStore } from '../src/data/templateStore';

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
