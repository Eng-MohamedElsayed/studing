import { useEffect, useState, type ReactNode } from "react";
import type { DataEditorProps, GridCell, Item } from "@glideapps/glide-data-grid";
import type { AvailableColumn } from "./types";

type GlideDataEditor = typeof import("@glideapps/glide-data-grid").DataEditor;
type SupportedDataEditorProps = Pick<
  DataEditorProps,
  | "columns"
  | "rows"
  | "width"
  | "height"
  | "rowHeight"
  | "headerHeight"
  | "verticalBorder"
  | "freezeColumns"
  | "smoothScrollX"
  | "smoothScrollY"
>;

/** Public, resource-agnostic contract for the shared Glide datagrid. */
 type DatagridProps = Omit<SupportedDataEditorProps, "columns"> & {
   availableColumns:  AvailableColumn[];
   getCellContent: (cell: Item) => GridCell;
   loading?: boolean;
   emptyText?: string;
   emptyState?: ReactNode;
   className?: string;
};

export function Datagrid({
  availableColumns,
  rows,
  getCellContent,
  width,
  height,
  rowHeight,
  headerHeight,
  verticalBorder,
  freezeColumns,
  smoothScrollX,
  smoothScrollY,
  loading = false,
  emptyText = "No data to display.",
  emptyState,
  className,
}: DatagridProps) {
  const [DataEditor, setDataEditor] = useState<GlideDataEditor | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const hasRows = rows > 0;

  useEffect(() => {
    if (loading || !hasRows || DataEditor !== null) {
      return;
    }

    let active = true;

    void import("@glideapps/glide-data-grid")
      .then((glide) => {
        if (active) {
          setDataEditor(() => glide.DataEditor);
        }
      })
      .catch(() => {
        if (active) {
          setLoadFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [DataEditor, hasRows, loading]);

  if (loading) {
    return (
      <div className={className} style={{ width, height }} role="status" aria-busy="true">
        Loading…
      </div>
    );
  }

  if (!hasRows) {
    return (
      <div className={className} style={{ width, height }}>
        {emptyState !== undefined ? emptyState : emptyText}
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className={className} style={{ width, height }} role="alert">
        Unable to load the data grid.
      </div>
    );
  }

  if (DataEditor === null) {
    return (
      <div className={className} style={{ width, height }} role="status" aria-busy="true">
        Loading grid…
      </div>
    );
  }

  const columns: DataEditorProps["columns"] = availableColumns.map((availableColumn) => {
    const column = { ...availableColumn };
    delete column.metaGroup;
    delete column.pickerTitle;
    return column;
  });

  return (
    <DataEditor
      columns={columns}
      rows={rows}
      getCellContent={getCellContent}
      width={width}
      height={height}
      rowHeight={rowHeight}
      headerHeight={headerHeight}
      verticalBorder={verticalBorder}
      freezeColumns={freezeColumns}
      smoothScrollX={smoothScrollX}
      smoothScrollY={smoothScrollY}
      className={className}
    />
  );
}

export default Datagrid;
