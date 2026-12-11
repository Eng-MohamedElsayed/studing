import type { GridCell, Item, TextCell } from "@glideapps/glide-data-grid";
import { Datagrid, type AvailableColumn } from "./components/resources/datagrid";
import "@glideapps/glide-data-grid/dist/index.css";

const products = [
  { name: "Canvas Backpack", sku: "BAG-001", stock: "42", status: "In stock" },
  { name: "Everyday Tote", sku: "BAG-002", stock: "18", status: "Low stock" },
  { name: "Travel Pouch", sku: "BAG-003", stock: "0", status: "Out of stock" },
];

const availableColumns: AvailableColumn[] = [
  { id: "name", title: "Product", width: 260 },
  { id: "sku", title: "SKU", width: 160 },
  { id: "stock", title: "Stock", width: 120 },
  { id: "status", title: "Status", width: 180 },
];

function getCellContent([columnIndex, rowIndex]: Item): GridCell {
  const product = products[rowIndex];
  const column = availableColumns[columnIndex];
  const value = product && column ? product[column.id as keyof typeof product] : "";

  return {
    kind: "text" as TextCell["kind"],
    data: value,
    displayData: value,
    allowOverlay: false,
    readonly: true,
  };
}

export default function App() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-7xl flex-col gap-8 px-4 py-10 md:px-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">Inventory</p>
        <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
        <p className="text-muted-foreground">
          A minimal mock-data example of the shared datagrid.
        </p>
      </header>

      <Datagrid
        availableColumns={availableColumns}
        rows={products.length}
        getCellContent={getCellContent}
        width="100%"
        height={360}
        rowHeight={44}
        headerHeight={44}
        verticalBorder={false}
        className="overflow-hidden rounded-lg border border-slate-200 bg-white"
      />
    </main>
  );
}
