import { getCollection } from 'astro:content';

export const PAGE_SIZE = 60;

/** Products of each category, in the order they are listed (the importer sorts by name). */
export async function productsByCategory() {
  const products = (await getCollection('products')).map((p) => p.data);
  return Map.groupBy(products, (p) => p.category);
}

export const categoryPageUrl = (category: string, page: number) =>
  page === 1 ? `/products/${category}/` : `/products/${category}/${page}/`;
