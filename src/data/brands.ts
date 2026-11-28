export const brands = [
  {
    id: "zara",
    name: "Zara",
    host: "www.zara.com",
    search: (q: string) =>
      `https://www.zara.com/hu/en/search?searchTerm=${q}`,
  },
  {
    id: "hm",
    name: "H&M",
    host: "www2.hm.com",
    search: (q: string) =>
      `https://www2.hm.com/en_eur/search-results.html?q=${q}`,
  },
  {
    id: "reserved",
    name: "Reserved",
    host: "www.reserved.com",
    search: (q: string) =>
      `https://www.reserved.com/hu/hu/catalogsearch/result/?q=${q}`,
  },
  {
    id: "mango",
    name: "Mango",
    host: "shop.mango.com",
    search: (q: string) => `https://shop.mango.com/hu/en/search?kw=${q}`,
  },
  {
    id: "cos",
    name: "COS",
    host: "www.cos.com",
    search: (q: string) => `https://www.cos.com/en_eur/search.html?q=${q}`,
  },
  {
    id: "massimo",
    name: "Massimo Dutti",
    host: "www.massimodutti.com",
    search: (q: string) =>
      `https://www.massimodutti.com/hu/en/search?searchTerm=${q}`,
  },
  {
    id: "pull",
    name: "Pull&Bear",
    host: "www.pullandbear.com",
    search: (q: string) =>
      `https://www.pullandbear.com/hu/en/search?searchTerm=${q}`,
  },
  {
    id: "bershka",
    name: "Bershka",
    host: "www.bershka.com",
    search: (q: string) =>
      `https://www.bershka.com/hu/en/search?searchTerm=${q}`,
  },
  {
    id: "uniqlo",
    name: "Uniqlo",
    host: "www.uniqlo.com",
    search: (q: string) => `https://www.uniqlo.com/eu-hu/en/search?q=${q}`,
  },
  {
    id: "arket",
    name: "Arket",
    host: "www.arket.com",
    search: (q: string) => `https://www.arket.com/en_eur/search?q=${q}`,
  },
  {
    id: "stories",
    name: "& Other Stories",
    host: "www.stories.com",
    search: (q: string) => `https://www.stories.com/en/search?q=${q}`,
  },
  {
    id: "nike",
    name: "Nike",
    host: "www.nike.com",
    search: (q: string) => `https://www.nike.com/w?q=${q}`,
  },
  {
    id: "adidas",
    name: "Adidas",
    host: "www.adidas.com",
    search: (q: string) => `https://www.adidas.com/us/search?q=${q}`,
  },
  {
    id: "levis",
    name: "Levi's",
    host: "www.levi.com",
    search: (q: string) => `https://www.levi.com/HU/en/search?q=${q}`,
  },
] as const;

export type BrandId = (typeof brands)[number]["id"];

const byId = Object.fromEntries(brands.map((brand) => [brand.id, brand])) as Record<
  BrandId,
  (typeof brands)[number]
>;

export function brandById(id: BrandId) {
  return byId[id];
}

export function productUrl(id: BrandId, name: string): string {
  const brand = byId[id];
  const url = new URL(brand.search(encodeURIComponent(name)));
  if (url.protocol !== "https:" || url.hostname !== brand.host) {
    throw new Error(`Refusing outbound link for ${id}`);
  }
  return url.toString();
}
