import type { Product } from "../data/types";

export const sorts = [
  { id: "featured", label: "Featured" },
  { id: "discount", label: "Discount %" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "brand", label: "Brand" },
] as const;

export type SortId = (typeof sorts)[number]["id"];

export type AudienceFilter = "all" | "women" | "men";

export type Filters = {
  query: string;
  category: string;
  brands: string[];
  audience: AudienceFilter;
  offOnly: boolean;
  sort: SortId;
};

export function discountPercent(price: number, was?: number): number {
  if (was == null || !(was > price) || price < 0) return 0;
  return Math.round(((was - price) / was) * 100);
}

export function applyCatalog(
  products: Product[],
  brandNames: Record<string, string>,
  filters: Filters,
): Product[] {
  const query = filters.query.trim().toLowerCase();
  const selected = new Set(filters.brands);

  const matched = products.filter((product, index) => {
    void index;
    if (filters.category !== "all" && product.category !== filters.category) return false;
    if (selected.size > 0 && !selected.has(product.brand)) return false;
    if (filters.audience !== "all" && !product.audience.includes(filters.audience)) return false;
    if (filters.offOnly && discountPercent(product.price, product.was) <= 0) return false;
    if (query) {
      const haystack = `${product.name} ${brandNames[product.brand] ?? ""} ${product.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const ranked = matched.map((product, index) => ({
    product,
    index,
    off: discountPercent(product.price, product.was),
    brand: brandNames[product.brand] ?? product.brand,
  }));

  ranked.sort((a, b) => {
    switch (filters.sort) {
      case "discount":
        return b.off - a.off || a.product.price - b.product.price || a.index - b.index;
      case "price-asc":
        return a.product.price - b.product.price || a.index - b.index;
      case "price-desc":
        return b.product.price - a.product.price || a.index - b.index;
      case "brand":
        return a.brand.localeCompare(b.brand) || a.product.name.localeCompare(b.product.name);
      default:
        return a.index - b.index;
    }
  });

  return ranked.map((row) => row.product);
}
