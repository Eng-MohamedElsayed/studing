import type { ReactNode } from "react";
import type {
  DataEditorProps,
  GridCell,
  GridColumn,
  GridSelection,
  Item,
} from "@glideapps/glide-data-grid";

/** A Glide column with optional metadata for later column-picker interfaces. */
export type AvailableColumn = GridColumn & {
  readonly id: string;
  readonly width: number;
  readonly metaGroup?: string;
  readonly pickerTitle?: string;
};

type SupportedDataEditorProps = Pick<
  DataEditorProps,
  | "rows"
  | "width"
  | "height"
  | "rowHeight"
  | "headerHeight"
  | "verticalBorder"
  | "freezeColumns"
  | "smoothScrollX"
  | "smoothScrollY"
  | "rowMarkers"
  | "rowSelect"
  | "rowSelectionMode"
  | "columnSelect"
  | "rangeSelect"
  | "rowMarkerWidth"
  | "drawFocusRing"
  | "gridSelection"
  | "onGridSelectionChange"
  | "rowSelectionBlending"
  | "rangeSelectionBlending"
  | "columnSelectionBlending"
>;

/** Public, resource-agnostic contract for the shared Glide datagrid. */
export type DatagridProps = SupportedDataEditorProps & {
  availableColumns: readonly AvailableColumn[];
  getCellContent: (cell: Item) => GridCell;
  /** Initial selection for the grid's internal (uncontrolled) selection state. */
  defaultGridSelection?: GridSelection;
  /** Row indexes explicitly selected by Glide's row selection markers. */
  onRowSelectionChange?: (
    selectedRowIndexes: number[],
    clearSelection: () => void,
  ) => void;
  loading?: boolean;
  emptyText?: string;
  emptyState?: ReactNode;
  className?: string;
};
