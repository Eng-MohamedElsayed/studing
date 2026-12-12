import { useEffect, useState } from "react";
import type { DataEditorProps, GridSelection } from "@glideapps/glide-data-grid";
import type { DatagridProps } from "./types";
import { useGridSelection } from "./useGridSelection";

type GlideDataEditor = typeof import("@glideapps/glide-data-grid").DataEditor;

export function Datagrid(props: DatagridProps) {
  const isSelectionControlled = Object.prototype.hasOwnProperty.call(props, "gridSelection");
  const {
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
    rowMarkers = "checkbox",
    rowSelect = "multi",
    rowSelectionMode = "multi",
    columnSelect = "none",
    rangeSelect = "multi-rect",
    rowMarkerWidth,
    drawFocusRing,
    gridSelection: controlledGridSelection,
    defaultGridSelection,
    onGridSelectionChange,
    onRowSelectionChange,
    rowSelectionBlending,
    rangeSelectionBlending,
    columnSelectionBlending,
    loading = false,
    emptyText = "No data to display.",
    emptyState,
    className,
  } = props;

  const selection = useGridSelection({
    gridSelection: controlledGridSelection,
    defaultGridSelection,
    isControlled: isSelectionControlled,
    rows,
    columns: availableColumns.length,
    loading,
    onGridSelectionChange,
    onRowSelectionChange,
  });

  const [DataEditor, setDataEditor] = useState<GlideDataEditor | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const hasRows = rows > 0;

  useEffect(() => {
    if (loading || !hasRows || DataEditor !== null) {
      return;
    }

    let active = true;

    void import("@glideapps/glide-data-grid")
      .then(glide => {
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

  const columns: DataEditorProps["columns"] = availableColumns.map(availableColumn => {
    const column = { ...availableColumn };
    Reflect.deleteProperty(column, "metaGroup");
    Reflect.deleteProperty(column, "pickerTitle");
    return column;
  });
  const resolvedGridSelection: GridSelection = selection.gridSelection;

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
      rowMarkers={rowMarkers}
      rowSelect={rowSelect}
      rowSelectionMode={rowSelectionMode}
      columnSelect={columnSelect}
      rangeSelect={rangeSelect}
      rowMarkerWidth={rowMarkerWidth}
      drawFocusRing={drawFocusRing}
      rowSelectionBlending={rowSelectionBlending}
      rangeSelectionBlending={rangeSelectionBlending}
      columnSelectionBlending={columnSelectionBlending}
      gridSelection={resolvedGridSelection}
      onGridSelectionChange={selection.handleGridSelectionChange}
      className={className}
    />
  );
}

export default Datagrid;
