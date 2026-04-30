"use client";

import { useState } from "react";

interface FormState {
  name: string;
  sku: string;
  quantity: string;
}

interface Props {
  onProductAdded: () => void;
}

export default function AddProductForm({ onProductAdded }: Props) {
  const [form, setForm] = useState<FormState>({ name: "", sku: "", quantity: "0" });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate(): boolean {
    const errs: Partial<FormState> = {};
    if (!form.name.trim()) errs.name = "Name is required.";
    const qty = Number(form.quantity);
    if (form.quantity === "" || !Number.isInteger(qty) || qty < 0) {
      errs.quantity = "Must be a non-negative whole number.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          sku: form.sku.trim() || null,
          quantity: Number(form.quantity),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setErrors({ name: data.error });
        return;
      }
      setForm({ name: "", sku: "", quantity: "0" });
      setErrors({});
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
      onProductAdded();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="add-form" noValidate>
      <h2 className="section-title">Add Product</h2>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="product-name">Name *</label>
          <input
            id="product-name"
            type="text"
            placeholder="e.g. Wireless Mouse"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={errors.name ? "input-error" : ""}
          />
          {errors.name && <span className="error-msg">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="product-sku">SKU (optional)</label>
          <input
            id="product-sku"
            type="text"
            placeholder="e.g. WM-001"
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="product-qty">Quantity *</label>
          <input
            id="product-qty"
            type="number"
            min="0"
            step="1"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className={errors.quantity ? "input-error" : ""}
          />
          {errors.quantity && <span className="error-msg">{errors.quantity}</span>}
        </div>
      </div>

      <div className="form-actions">
        <button
          id="add-product-btn"
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner" />
          ) : (
            <>
              <span className="btn-icon">+</span> Add Product
            </>
          )}
        </button>
        {success && <span className="success-toast">✓ Product added!</span>}
      </div>
    </form>
  );
}
