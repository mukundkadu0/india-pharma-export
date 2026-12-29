// Rebuilds src/content/products.json from a CSV export of the supplier price-list sheet:
//   node scripts/import-catalogue.mjs <export.csv>
// The sheet is confidential. Only product name, category, pack size, catalogue code and the
// CAS / HSN / GST / grade facts quoted in the notes are published. Supplier names, contacts,
// prices, terms and the notes themselves are never written out. Do not commit the CSV.
import { readFileSync, writeFileSync } from 'node:fs';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') field += ch;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

const byCategory = {
  'Lab chemicals': 'lab-chemicals',
  'Lab chemicals liquid reagent': 'lab-chemicals',
  'Lab chemicals & reagent powder': 'lab-chemicals',
  'Dehydrated culture media': 'culture-media',
  'Rapid test': 'diagnostics',
  'Rapid test kit': 'diagnostics',
  Serology: 'diagnostics',
  'Serology - agglutination': 'diagnostics',
  Biochemistry: 'diagnostics',
  'Clinical chemistry reagent (liquid)': 'diagnostics',
  'Clinical chemistry reagent (lyophilized/powder)': 'diagnostics',
  'Urine strips': 'diagnostics',
  'Water & iodine testing kit': 'diagnostics',
  'Lab plasticware': 'labware',
  'Lab glassware': 'labware',
  'Lab accessories': 'labware',
  'Micropipette tips': 'labware',
  'Slide boxes': 'labware',
  Micropipettes: 'lab-equipment',
  'Face masks': 'medical-consumables',
  Tourniquets: 'medical-consumables',
  'Blood lancets': 'medical-consumables',
  'Gynaecological range': 'medical-consumables',
  'Other products': 'medical-consumables',
};

function classify(source) {
  if (byCategory[source]) return byCategory[source];
  // Hierarchical categories are "Section / Product family".
  if (!source.includes('/')) throw new Error(`Unmapped category "${source}": add it to byCategory`);
  const [section, family] = source.split('/').map((s) => s.trim());
  if (section === 'Equipments' || section.startsWith('Electrophoresis')) return 'lab-equipment';
  if (section === 'Liquid Handling' && /Pipettes?\b(?!.*(Tips|Rack|Stand))|Dispenser|Stepper|Controller|Filler|Pipette Aid/.test(family) && !/Pasteur|Serological/.test(family))
    return 'lab-equipment';
  return 'labware';
}

const clean = (s) => s.replace(/\s+/g, ' ').replace(/\s*#+$/, '').trim();
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'item';

const csvPath = process.argv[2];
if (!csvPath) throw new Error('Usage: node scripts/import-catalogue.mjs <export.csv>');
const [header, ...rows] = parseCsv(readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, ''));
const column = (name) => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`Missing column "${name}"`);
  return i;
};
const [nameAt, categoryAt, packAt, codeAt, notesAt] = ['Product name', 'Category', 'Pack size / unit', 'Catalogue / SKU', 'Notes'].map(column);

const facts = {
  cas: /\bCAS (\d{2,7}-\d{2}-\d)\b/,
  hsn: /\bHSN (\d{4,8})\b/,
  gst: /\bGST (\d+(?:\.\d+)?%)/,
  grade: /\bGrade ([A-Za-z0-9+-]+)\./,
};

// One listing per category + product name; rows that differ only by pack size (or supplier) merge.
const items = new Map();
for (const row of rows) {
  const name = clean(row[nameAt] ?? '');
  if (!name) continue;
  const source = (row[categoryAt] ?? '').trim();
  const category = classify(source);
  const key = `${category}|${name.toLowerCase()}`;
  let item = items.get(key);
  if (!item) {
    const group = source.includes('/') ? clean(source.slice(source.indexOf('/') + 1)) : source;
    item = { name, category, group, variants: new Map(), facts: {} };
    items.set(key, item);
  }
  const pack = clean(row[packAt] ?? '');
  const code = clean(row[codeAt] ?? '');
  if (pack || code) item.variants.set(`${pack.toLowerCase().replace(/\s/g, '')}|${code}`, { pack, code });
  for (const [field, pattern] of Object.entries(facts)) {
    const value = pattern.exec(row[notesAt] ?? '')?.[1];
    if (value) (item.facts[field] ??= new Set()).add(value);
  }
}

const used = new Set();
const out = [...items.values()]
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }) || a.category.localeCompare(b.category))
  .map(({ variants, facts: found, ...item }) => {
    const base = slugify(item.name);
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    const details = Object.fromEntries(Object.entries(found).map(([field, values]) => [field, [...values].join(', ')]));
    return { id, ...item, ...details, variants: [...variants.values()] };
  });

writeFileSync(new URL('../src/content/products.json', import.meta.url), `[\n${out.map((p) => JSON.stringify(p)).join(',\n')}\n]\n`);
const counts = Object.groupBy(out, (p) => p.category);
console.log(`${rows.length} rows -> ${out.length} products`, Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v.length])));
