"use client";

import { useMemo, useState, type FormEvent } from "react";
import { LOGOUT_NOTICE_KEY, useAuth } from "./auth-provider";

type StockState = "ok" | "low" | "out";
type StockFilter = "all" | StockState;

type Product = {
  sku: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  price: number;
  location: string;
};

const products: Product[] = [
  {
    sku: "MBP-14-M4",
    name: "MacBook Pro 14” M4",
    category: "Portátiles",
    stock: 12,
    minStock: 4,
    price: 1999,
    location: "A-01",
  },
  {
    sku: "XPS-15-9540",
    name: "Dell XPS 15",
    category: "Portátiles",
    stock: 3,
    minStock: 4,
    price: 1649,
    location: "A-02",
  },
  {
    sku: "IP16-PRO",
    name: "iPhone 16 Pro",
    category: "Smartphones",
    stock: 28,
    minStock: 8,
    price: 999,
    location: "B-04",
  },
  {
    sku: "S25-ULTRA",
    name: "Samsung Galaxy S25 Ultra",
    category: "Smartphones",
    stock: 0,
    minStock: 6,
    price: 1299,
    location: "B-05",
  },
  {
    sku: "IPAD-13-M4",
    name: "iPad Pro 13”",
    category: "Tablets",
    stock: 9,
    minStock: 3,
    price: 1299,
    location: "B-11",
  },
  {
    sku: "LG-27GR",
    name: "LG UltraGear 27”",
    category: "Monitores",
    stock: 6,
    minStock: 3,
    price: 449,
    location: "C-02",
  },
  {
    sku: "XM5-BLK",
    name: "Sony WH-1000XM5",
    category: "Audio",
    stock: 2,
    minStock: 5,
    price: 348,
    location: "D-07",
  },
  {
    sku: "MXM-3S",
    name: "Logitech MX Master 3S",
    category: "Periféricos",
    stock: 41,
    minStock: 10,
    price: 99,
    location: "D-01",
  },
  {
    sku: "KEY-Q1",
    name: "Keychron Q1 Pro",
    category: "Periféricos",
    stock: 7,
    minStock: 4,
    price: 199,
    location: "D-03",
  },
  {
    sku: "T7-2TB",
    name: "Samsung T7 Shield 2 TB",
    category: "Almacenamiento",
    stock: 15,
    minStock: 6,
    price: 169,
    location: "E-02",
  },
  {
    sku: "ROG-G16",
    name: "ASUS ROG Strix G16",
    category: "Portátiles",
    stock: 1,
    minStock: 2,
    price: 1799,
    location: "A-08",
  },
  {
    sku: "ANK-140W",
    name: "Anker GaN 140W",
    category: "Accesorios",
    stock: 34,
    minStock: 12,
    price: 89,
    location: "E-09",
  },
];

const stockFilters: { id: StockFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "low", label: "Bajo stock" },
  { id: "out", label: "Agotados" },
  { id: "ok", label: "Disponibles" },
];

function stockState(product: Product): StockState {
  if (product.stock === 0) return "out";
  if (product.stock <= product.minStock) return "low";
  return "ok";
}

const stockLabel: Record<StockState, string> = {
  ok: "En stock",
  low: "Bajo",
  out: "Agotado",
};

const stockClass: Record<StockState, string> = {
  ok: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  low: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  out: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function Home() {
  const [productRecords, setProductRecords] = useState<Product[]>(products);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editStock, setEditStock] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editError, setEditError] = useState("");
  const { logout } = useAuth();

  const categories = useMemo(
    () => [
      "Todas",
      ...new Set(productRecords.map((product) => product.category)),
    ],
    [productRecords],
  );

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return productRecords.filter((product) => {
      const matchesQuery =
        term.length === 0 ||
        product.name.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term);
      const matchesCategory =
        category === "Todas" || product.category === category;
      const state = stockState(product);
      const matchesStock = stockFilter === "all" || state === stockFilter;
      return matchesQuery && matchesCategory && matchesStock;
    });
  }, [productRecords, query, category, stockFilter]);

  const units = productRecords.reduce((sum, product) => sum + product.stock, 0);
  const value = productRecords.reduce(
    (sum, product) => sum + product.stock * product.price,
    0,
  );
  const lowCount = productRecords.filter(
    (product) => stockState(product) !== "ok",
  ).length;
  const categoryCount = new Set(
    productRecords.map((product) => product.category),
  )
    .size;

  function startEditing(product: Product) {
    setEditingProduct(product);
    setEditStock(String(product.stock));
    setEditLocation(product.location);
    setEditPrice(String(product.price));
    setEditError("");
  }

  function closeEditor() {
    setEditingProduct(null);
    setEditError("");
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingProduct) return;

    const stock = Number(editStock);
    const price = Number(editPrice);
    const location = editLocation.trim();
    if (
      !editStock.trim() ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      !location ||
      !editPrice.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setEditError(
        "Revisa los datos: el stock debe ser un entero no negativo, el precio no puede ser negativo y la ubicación es obligatoria.",
      );
      return;
    }

    setProductRecords((current) =>
      current.map((product) =>
        product.sku === editingProduct.sku
          ? { ...product, stock, location, price }
          : product,
      ),
    );
    closeEditor();
  }

  return (
    <div className="min-h-full bg-zinc-50 font-sans text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-950 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950">
              MI
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight">Nodo</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Inventario de tecnología
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="hidden text-xs text-zinc-500 sm:block dark:text-zinc-400">
              Almacén central · Hoy
            </p>
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem(
                  LOGOUT_NOTICE_KEY,
                  "Sesión cerrada correctamente. Ingresa tu contraseña para volver a acceder.",
                );
                logout();
              }}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-rose-400/30 dark:hover:bg-rose-400/10 dark:hover:text-rose-300"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
        <section className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-[0.16em] text-zinc-500 uppercase dark:text-zinc-400">
            Panel inicial
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Productos en almacén
            </h1>
            <p className="max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Existencias, ubicación y valor del catálogo de equipos y
              accesorios.
            </p>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Referencias" value={String(productRecords.length)} />
          <Stat label="Unidades" value={units.toLocaleString("es-MX")} />
          <Stat label="Valor en stock" value={currency.format(value)} />
          <Stat
            label="Requieren atención"
            value={String(lowCount)}
            hint="Bajo mínimo o agotados"
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <div className="flex flex-col gap-4 border-b border-zinc-200 p-4 dark:border-white/10 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <label className="relative block w-full lg:max-w-sm">
                <span className="sr-only">Buscar producto</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por nombre o SKU"
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 caret-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-50 dark:caret-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-white/30 dark:focus:bg-zinc-900"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {stockFilters.map((filter) => {
                  const active = stockFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setStockFilter(filter.id)}
                      className={`h-9 rounded-full px-3 text-sm transition ${
                        active
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {categories.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/5"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="text-xs tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Producto</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3 font-medium">Ubicación</th>
                  <th className="px-5 py-3 font-medium">Stock</th>
                  <th className="px-5 py-3 text-right font-medium">Precio</th>
                  <th className="px-5 py-3 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-zinc-500 dark:text-zinc-400"
                    >
                      Ningún producto coincide con ese filtro.
                    </td>
                  </tr>
                ) : (
                  visible.map((product) => {
                    const state = stockState(product);
                    return (
                      <tr
                        key={product.sku}
                        className="border-t border-zinc-100 dark:border-white/5"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium">{product.name}</p>
                          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {product.sku}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-zinc-600 dark:text-zinc-300">
                          {product.category}
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-zinc-600 dark:text-zinc-300">
                          {product.location}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums">{product.stock}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium ${stockClass[state]}`}
                            >
                              {stockLabel[state]}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400">
                            Mín. {product.minStock}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-right tabular-nums">
                          {currency.format(product.price)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => startEditing(product)}
                            aria-label={`Editar ${product.name}`}
                            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-white/10 dark:text-zinc-300 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-400/10 dark:hover:text-indigo-300"
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
            <span>
              {visible.length} de {productRecords.length} referencias
            </span>
            <span>{categoryCount} categorías</span>
          </div>
        </section>
      </main>

      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 px-4 py-6 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") closeEditor();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
            className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900 sm:p-7"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                  {editingProduct.sku}
                </p>
                <h2
                  id="edit-product-title"
                  className="mt-1 text-xl font-semibold tracking-tight"
                >
                  Editar producto
                </h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {editingProduct.name}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                aria-label="Cerrar edición"
                className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M4.22 4.22a.75.75 0 0 1 1.06 0L10 8.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L11.06 10l4.72 4.72a.75.75 0 1 1-1.06 1.06L10 11.06l-4.72 4.72a.75.75 0 1 1-1.06-1.06L8.94 10 4.22 5.28a.75.75 0 0 1 0-1.06Z" />
                </svg>
              </button>
            </div>

            <form onSubmit={saveProduct} className="flex flex-col gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Stock disponible
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  autoFocus
                  value={editStock}
                  onChange={(event) => setEditStock(event.target.value)}
                  className="h-11 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-zinc-950 dark:focus:border-indigo-400 dark:focus:bg-zinc-900"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Ubicación
                </span>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={editLocation}
                  onChange={(event) => setEditLocation(event.target.value)}
                  placeholder="Ej. A-01"
                  className="h-11 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-zinc-950 dark:focus:border-indigo-400 dark:focus:bg-zinc-900"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Precio (USD)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={editPrice}
                  onChange={(event) => setEditPrice(event.target.value)}
                  className="h-11 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-zinc-950 dark:focus:border-indigo-400 dark:focus:bg-zinc-900"
                />
              </label>

              {editError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                >
                  {editError}
                </p>
              )}

              <div className="mt-1 flex flex-col-reverse gap-2 border-t border-zinc-200 pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="h-10 rounded-lg border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-zinc-400">{hint}</p>
      ) : (
        <p className="mt-1 text-xs text-transparent" aria-hidden>
          .
        </p>
      )}
    </article>
  );
}
