import assert from "node:assert/strict";
import test from "node:test";
import { brands } from "../src/data/brands.ts";
import { products } from "../src/data/products.ts";
import { categories } from "../src/data/types.ts";
import { applyCatalog, discountPercent, type Filters } from "../src/lib/filter.ts";
import { parseFilters, writeFilters } from "../src/lib/urlState.ts";

const names = Object.fromEntries(brands.map((brand) => [brand.id, brand.name]));
const allowed = {
  categories: categories.map((category) => category.id),
  brandIds: brands.map((brand) => brand.id),
};

const base: Filters = {
  query: "",
  category: "all",
  brands: [],
  audience: "all",
  offOnly: false,
  sort: "featured",
};

test("discount percent rounds the cut and ignores full price", () => {
  assert.equal(discountPercent(79.99, 129.99), 38);
  assert.equal(discountPercent(35, 35), 0);
  assert.equal(discountPercent(40, undefined), 0);
  assert.equal(discountPercent(50, 40), 0);
});

test("Off keeps only discounted pieces", () => {
  const sale = applyCatalog(products, names, { ...base, offOnly: true });
  assert.ok(sale.length > 0);
  assert.ok(sale.length < products.length);
  assert.ok(sale.every((product) => discountPercent(product.price, product.was) > 0));
});

test("discount sort puts the deepest cut first", () => {
  const ranked = applyCatalog(products, names, { ...base, sort: "discount" });
  const percents = ranked.map((product) => discountPercent(product.price, product.was));
  const sorted = [...percents].sort((a, b) => b - a);
  assert.deepEqual(percents, sorted);
  assert.ok(percents[0] >= percents[percents.length - 1]);
  assert.equal(ranked[0].id, "hm-overcoat");
});

test("brand and category filters narrow the floor", () => {
  const zaraShoes = applyCatalog(products, names, {
    ...base,
    brands: ["zara"],
    category: "shoes",
  });
  assert.ok(zaraShoes.length > 0);
  assert.ok(zaraShoes.every((product) => product.brand === "zara" && product.category === "shoes"));
});

test("search matches the brand name", () => {
  const found = applyCatalog(products, names, { ...base, query: "massimo" });
  assert.ok(found.length > 0);
  assert.ok(found.every((product) => product.brand === "massimo"));
});

test("url state round-trips the sale rail", () => {
  const filters: Filters = {
    query: "boot",
    category: "shoes",
    brands: ["reserved", "hm"],
    audience: "women",
    offOnly: true,
    sort: "discount",
  };
  const parsed = parseFilters(writeFilters(filters), allowed);
  assert.deepEqual(parsed, filters);
});

test("unknown url values fall back", () => {
  const parsed = parseFilters("?cat=nope&sort=nope&brand=nope,zara&who=all&off=1", allowed);
  assert.equal(parsed.category, "all");
  assert.equal(parsed.sort, "featured");
  assert.deepEqual(parsed.brands, ["zara"]);
  assert.equal(parsed.offOnly, true);
});
