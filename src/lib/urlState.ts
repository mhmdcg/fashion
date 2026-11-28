import type { Filters, SortId } from "./filter";

const sorts = new Set<SortId>(["featured", "discount", "price-asc", "price-desc", "brand"]);

export function parseFilters(
  search: string,
  allowed: { categories: readonly string[]; brandIds: readonly string[] },
): Filters {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const category = params.get("cat") ?? "all";
  const sort = params.get("sort") ?? "featured";
  const audience = params.get("who") ?? "all";
  const knownBrands = new Set(allowed.brandIds);
  const brands = (params.get("brand") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => knownBrands.has(id));

  return {
    query: (params.get("q") ?? "").slice(0, 80),
    category: category === "all" || allowed.categories.includes(category) ? category : "all",
    brands,
    audience: audience === "women" || audience === "men" ? audience : "all",
    offOnly: params.get("off") === "1",
    sort: sorts.has(sort as SortId) ? (sort as SortId) : "featured",
  };
}

export function writeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.category !== "all") params.set("cat", filters.category);
  if (filters.brands.length) params.set("brand", filters.brands.join(","));
  if (filters.audience !== "all") params.set("who", filters.audience);
  if (filters.offOnly) params.set("off", "1");
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  const value = params.toString();
  return value ? `?${value}` : "";
}
