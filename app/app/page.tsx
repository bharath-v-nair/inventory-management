"use client";

import { useState } from "react";
import AddProductForm from "@/components/AddProductForm";
import InventoryTable from "@/components/InventoryTable";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="page-root">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon">📦</span>
            <div>
              <h1 className="brand-name">Shelf Control</h1>
            </div>
          </div>
          <div className="header-chip">
            <span className="chip-dot" />
            Live
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="card add-card">
          <AddProductForm onProductAdded={() => setRefreshKey((k) => k + 1)} />
        </div>
        <div className="card inventory-card">
          <InventoryTable refreshKey={refreshKey} />
        </div>
      </main>

      <footer className="app-footer">
        <span>Shelf Control · Data stored locally via SQLite</span>
      </footer>
    </div>
  );
}
