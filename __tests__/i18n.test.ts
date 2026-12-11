// اللغات الثلاث: كل نص عربي يمر من t() في الشيفرة له ترجمة تركية وإنجليزية، والبيانات التجريبية تُترجم.
import fs from 'node:fs';
import path from 'node:path';
import { UI } from '../src/i18n/dict';
import { translate, setLangState } from '../src/i18n/lang';
import { lx } from '../src/i18n/localize';
import { createMockApi, type MockData } from '../src/api/mock/mockApi';

const SRC = path.join(__dirname, '..', 'src');
const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));

describe('i18n', () => {
  it('every t()/tNow() text in the app has Turkish and English', () => {
    const missing: string[] = [];
    for (const f of [...files(SRC), path.join(__dirname, '..', 'App.tsx')]) {
      if (f.includes(`${path.sep}i18n${path.sep}`)) continue;
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bt(?:Now)?\('((?:[^'\\]|\\.)*)'/g)) {
        const k = m[1].replace(/\\'/g, "'");
        if (/[؀-ۿ]/.test(k) && !(UI[k]?.[0] && UI[k]?.[1])) missing.push(`${path.basename(f)}: ${k}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('translate fills placeholders and falls back to Arabic', () => {
    expect(translate('tr', '{n} منتج', { n: 7 })).toBe('7 ürün');
    expect(translate('en', 'السلة')).toBe('Bag');
    expect(translate('ar', 'السلة')).toBe('السلة');
    expect(translate('en', 'نص بلا ترجمة')).toBe('نص بلا ترجمة');
  });

  it('demo data is returned in the chosen language (values like sizes stay unchanged)', async () => {
    const data = require('../src/api/mock/data.json') as MockData;
    const mock = createMockApi(data, {}, { latencyMs: 0 });
    setLangState('en');
    const bag = await mock.product('leather-crossbody-bag');
    expect(bag.name).toBe('Leather crossbody bag');
    expect(bag.colors.map((c) => c.name)).toEqual(['Cognac', 'Burgundy']);
    expect(bag.sizes).toEqual(['مقاس واحد']);
    expect(bag.size_labels?.['مقاس واحد']).toBe('One size');
    setLangState('tr');
    const found = await mock.products({ q: 'bot' });
    expect(found.items.map((p) => p.name)).toContain('Süet Chelsea bot');
    expect((await mock.categories()).map((c) => c.name)).toEqual(expect.arrayContaining(['Giyim', 'Ayakkabı', 'Aksesuar']));
    setLangState('ar');
    expect((await mock.product('leather-crossbody-bag')).name).toBe('حقيبة كتف جلدية');
    expect(lx('عاجي', 'en')).toBe('Ivory');
  });
});
