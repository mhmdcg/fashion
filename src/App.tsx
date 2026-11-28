import { useEffect, useMemo, useState } from "react";
import { brandById, brands, productUrl } from "./data/brands";
import { products } from "./data/products";
import { categories } from "./data/types";
import { Garment } from "./components/Garment";
import { applyCatalog, discountPercent, sorts, type Filters } from "./lib/filter";
import { parseFilters, writeFilters } from "./lib/urlState";

const amount = new Intl.NumberFormat("hu-HU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function money(value: number) {
  return `${amount.format(value)} €`;
}

const allowed = {
  categories: categories.map((category) => category.id),
  brandIds: brands.map((brand) => brand.id),
};

const brandNames = Object.fromEntries(brands.map((brand) => [brand.id, brand.name]));

function readFilters() {
  return parseFilters(window.location.search, allowed);
}

export function App() {
  const [filters, setFilters] = useState<Filters>(readFilters);

  useEffect(() => {
    const onPop = () => setFilters(readFilters());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const category = categories.find((item) => item.id === filters.category);
    document.title = category ? `Aisle · ${category.label}` : filters.offOnly ? "Aisle · Off" : "Aisle";
  }, [filters.category, filters.offOnly]);

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    const href = writeFilters(next);
    window.history.pushState(null, "", href || window.location.pathname);
    setFilters(next);
  }

  function toggleBrand(id: string) {
    const brandsSelected = filters.brands.includes(id)
      ? filters.brands.filter((brand) => brand !== id)
      : [...filters.brands, id];
    update({ brands: brandsSelected });
  }

  const visible = useMemo(
    () => applyCatalog(products, brandNames, filters),
    [filters],
  );

  const categoryCounts = useMemo(() => {
    const base = applyCatalog(products, brandNames, { ...filters, category: "all" });
    const counts = new Map<string, number>();
    for (const product of base) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return { all: base.length, counts };
  }, [filters]);

  const saleCount = useMemo(
    () => products.filter((product) => discountPercent(product.price, product.was) > 0).length,
    [],
  );

  return (
    <div className="page">
      <header className="mast">
        <button
          className="mark"
          type="button"
          onClick={() =>
            update({
              query: "",
              category: "all",
              brands: [],
              audience: "all",
              offOnly: false,
              sort: "featured",
            })
          }
        >
          <strong>Aisle</strong>
          <span>Clothing, shoes, accessories</span>
        </button>
        <label className="search">
          <span className="sr-only">Search</span>
          <input
            type="search"
            placeholder="Search a piece or a label"
            value={filters.query}
            onChange={(event) => update({ query: event.target.value })}
          />
        </label>
        <button
          className={filters.offOnly ? "ticket is-on" : "ticket"}
          type="button"
          aria-pressed={filters.offOnly}
          onClick={() => update({ offOnly: !filters.offOnly })}
        >
          <small>{filters.offOnly ? "Showing" : "Only"}</small>
          <b>Off</b>
        </button>
      </header>

      <div className="lede">
        <p>
          One floor for Zara, H&amp;M, Reserved, Mango, and the labels beside them.
          <em> Open any piece on the brand’s own page.</em>
        </p>
      </div>

      <nav className="cats" aria-label="Categories">
        <button
          type="button"
          className={filters.category === "all" ? "cat is-on" : "cat"}
          onClick={() => update({ category: "all" })}
        >
          All <i>{categoryCounts.all}</i>
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={filters.category === category.id ? "cat is-on" : "cat"}
            onClick={() => update({ category: category.id })}
          >
            {category.label} <i>{categoryCounts.counts.get(category.id) ?? 0}</i>
          </button>
        ))}
      </nav>

      <div className="toolbar">
        <div className="audience" role="group" aria-label="Who it’s for">
          {(
            [
              ["all", "All"],
              ["women", "Women"],
              ["men", "Men"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={filters.audience === id ? "is-on" : ""}
              aria-pressed={filters.audience === id}
              onClick={() => update({ audience: id })}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="count" aria-live="polite">
          <strong>{visible.length}</strong> {visible.length === 1 ? "piece" : "pieces"}
          {filters.offOnly ? " on the sale rail" : ` · ${saleCount} marked off`}
        </p>
        <label className="sort">
          Sort
          <select
            className="select"
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value as Filters["sort"] })}
          >
            {sorts.map((sort) => (
              <option key={sort.id} value={sort.id}>
                {sort.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="brands" role="group" aria-label="Brands">
        <button
          type="button"
          className={filters.brands.length === 0 ? "chip is-on" : "chip"}
          onClick={() => update({ brands: [] })}
        >
          All labels
        </button>
        {brands.map((brand) => (
          <button
            key={brand.id}
            type="button"
            className={filters.brands.includes(brand.id) ? "chip is-on" : "chip"}
            aria-pressed={filters.brands.includes(brand.id)}
            onClick={() => toggleBrand(brand.id)}
          >
            {brand.name}
          </button>
        ))}
      </div>

      <p className="note">
        Sample prices, in euro. The brand page is where the current price, sizes, and photos live.
      </p>

      {visible.length === 0 ? (
        <div className="empty">
          <h2>Nothing on this rail.</h2>
          <p>Clear Off, or pick another label.</p>
          <button
            type="button"
            onClick={() =>
              update({ offOnly: false, brands: [], category: "all", query: "", audience: "all" })
            }
          >
            Reset the floor
          </button>
        </div>
      ) : (
        <section className="grid" aria-label="Products">
          {visible.map((product) => {
            const brand = brandById(product.brand);
            const off = discountPercent(product.price, product.was);
            const href = productUrl(product.brand, product.name);
            return (
              <a
                key={product.id}
                className="card"
                href={href}
                target="_blank"
                rel="noreferrer noopener"
              >
                <div className="stage" style={{ ["--ground" as string]: product.ground }}>
                  <Garment kind={product.silhouette} ink={product.ink} ground={product.ground} />
                  {off > 0 ? <span className="stamp">−{off}%</span> : null}
                </div>
                <div className="meta">
                  <p className="brand-name">{brand.name}</p>
                  <h2 className="product-name">{product.name}</h2>
                  <p className="price">
                    <span className={off > 0 ? "now is-sale" : "now"}>{money(product.price)}</span>
                    {product.was ? <span className="was">{money(product.was)}</span> : null}
                  </p>
                  <span className="open">Open on {brand.name}</span>
                </div>
              </a>
            );
          })}
        </section>
      )}

      <footer className="foot">
        <span>Aisle keeps a curated sample so the labels can sit on one floor.</span>
        <span>{categories.map((category) => category.label).join(" · ")}</span>
      </footer>
    </div>
  );
}
