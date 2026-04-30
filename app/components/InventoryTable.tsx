"use client";

import { useState, useEffect, useRef } from "react";

export interface Product {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  refreshKey: number;
}

export default function InventoryTable({ refreshKey }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<string>("");
  const [editError, setEditError] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function fetchProducts(q = "") {
    setLoading(true);
    try {
      const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setProducts(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setSearch(val);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => fetchProducts(val), 300);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setEditQty(String(product.quantity));
    setEditError("");
    setConfirmId(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditQty("");
    setEditError("");
  }

  async function saveEdit(id: string) {
    const qty = Number(editQty);
    if (!Number.isInteger(qty) || qty < 0) {
      setEditError("Must be a non-negative whole number.");
      return;
    }
    setEditError("");
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: qty }),
    });
    if (res.ok) {
      const updated: Product = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? updated : p))
      );
      setEditingId(null);
    } else {
      const data = await res.json();
      setEditError(data.error ?? "Failed to update.");
    }
  }

  function requestDelete(id: string) {
    setConfirmId(id);
    setEditingId(null);
  }

  async function confirmDelete(id: string) {
    setDeletingId(id);
    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmId(null);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="inventory-section">
      <div className="inventory-header">
        <h2 className="section-title">Inventory</h2>
        <div className="search-wrapper">
          <span className="search-icon">⌕</span>
          <input
            id="search-input"
            type="text"
            className="search-input"
            placeholder="Search by name or SKU…"
            value={search}
            onChange={handleSearchChange}
          />
          {search && (
            <button
              className="search-clear"
              onClick={() => {
                setSearch("");
                fetchProducts("");
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="table-loading">
          <div className="loading-dots">
            <span /><span /><span />
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <p>{search ? `No products match "${search}".` : "No products yet. Add your first one above!"}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Quantity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className={`
                    ${editingId === product.id ? "row-editing" : ""}
                    ${confirmId === product.id ? "row-deleting" : ""}
                    ${deletingId === product.id ? "row-fading" : ""}
                  `}
                >
                  <td className="td-name">{product.name}</td>
                  <td className="td-sku">
                    {product.sku ? (
                      <span className="sku-badge">{product.sku}</span>
                    ) : (
                      <span className="no-sku">—</span>
                    )}
                  </td>
                  <td className="td-qty">
                    {editingId === product.id ? (
                      <div className="qty-edit-group">
                        <input
                          id={`qty-edit-${product.id}`}
                          type="number"
                          min="0"
                          step="1"
                          className={`qty-input ${editError ? "input-error" : ""}`}
                          value={editQty}
                          onChange={(e) => setEditQty(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit(product.id);
                            if (e.key === "Escape") cancelEdit();
                          }}
                          autoFocus
                        />
                        {editError && <span className="error-msg">{editError}</span>}
                      </div>
                    ) : (
                      <span className={`qty-badge ${product.quantity === 0 ? "qty-zero" : product.quantity < 5 ? "qty-low" : "qty-ok"}`}>
                        {product.quantity}
                      </span>
                    )}
                  </td>
                  <td className="td-actions">
                    {confirmId === product.id ? (
                      <div className="confirm-group">
                        <span className="confirm-label">Delete?</span>
                        <button
                          id={`confirm-delete-${product.id}`}
                          className="btn btn-danger btn-sm"
                          onClick={() => confirmDelete(product.id)}
                          disabled={deletingId === product.id}
                        >
                          Yes
                        </button>
                        <button
                          id={`cancel-delete-${product.id}`}
                          className="btn btn-ghost btn-sm"
                          onClick={() => setConfirmId(null)}
                        >
                          No
                        </button>
                      </div>
                    ) : editingId === product.id ? (
                      <div className="edit-actions">
                        <button
                          id={`save-qty-${product.id}`}
                          className="btn btn-primary btn-sm"
                          onClick={() => saveEdit(product.id)}
                        >
                          Save
                        </button>
                        <button
                          id={`cancel-edit-${product.id}`}
                          className="btn btn-ghost btn-sm"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="action-btns">
                        <button
                          id={`edit-${product.id}`}
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEdit(product)}
                          title="Edit quantity"
                        >
                          ✎ Edit
                        </button>
                        <button
                          id={`delete-${product.id}`}
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => requestDelete(product.id)}
                          title="Delete product"
                        >
                          🗑 Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="table-count">{products.length} product{products.length !== 1 ? "s" : ""}</p>
        </div>
      )}
    </section>
  );
}
