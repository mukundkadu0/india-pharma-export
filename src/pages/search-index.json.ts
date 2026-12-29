import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PAGE_SIZE, categoryPageUrl, productsByCategory } from '../lib/catalogue';
import { imageUrl, productImage } from '../lib/product-image';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [products, markets, glossary, faqs, resources] = await Promise.all([
    productsByCategory(),
    getCollection('markets'),
    getCollection('glossary'),
    getCollection('faqs'),
    getCollection('resources'),
  ]);

  const items = [
    ...[...products].flatMap(([category, list]) =>
      list.map((p, i) => ({
        type: 'product',
        title: p.name,
        subtitle: p.group,
        keywords: [p.cas, ...p.variants.map((v) => v.code)].filter(Boolean),
        image: imageUrl(productImage(p)),
        url: `${categoryPageUrl(category, Math.floor(i / PAGE_SIZE) + 1)}#${p.id}`,
      })),
    ),
    ...markets.map((m) => ({
      type: 'market',
      title: m.data.name,
      subtitle: m.data.countries.join(', '),
      url: `/markets/${m.data.id}/`,
      keywords: m.data.countries,
    })),
    ...glossary.map((g) => ({
      type: 'glossary',
      title: g.data.term,
      subtitle: g.data.shortDef,
      url: `/glossary/${g.data.id}/`,
      keywords: [],
    })),
    ...faqs.map((f) => ({
      type: 'faq',
      title: f.data.question,
      subtitle: f.data.category,
      url: `/faqs/`,
      keywords: [],
    })),
    ...resources.map((r) => ({
      type: 'resource',
      title: r.data.title,
      subtitle: r.data.category,
      url: `/resources/${r.data.id}/`,
      keywords: [],
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json' },
  });
};
