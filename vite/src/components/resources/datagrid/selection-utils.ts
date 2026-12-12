import {
  CompactSelection,
  type GridSelection,
} from "@glideapps/glide-data-grid";

type GridRectangle = NonNullable<GridSelection["current"]>["range"];

/** A stable empty value for normalizing an omitted external selection. */
export const EMPTY_GRID_SELECTION: GridSelection = {
  columns: CompactSelection.empty(),
  rows: CompactSelection.empty(),
};

/** Create a fresh empty selection when clearing state. */
export function createEmptyGridSelection(): GridSelection {
  return {
    columns: CompactSelection.empty(),
    rows: CompactSelection.empty(),
  };
}

export function normalizeGridSelection(
  selection: GridSelection | undefined,
): GridSelection {
  return selection ?? EMPTY_GRID_SELECTION;
}

/** Return valid, explicitly selected row indexes. Cell ranges are not row selections. */
export function getSelectedRowIndexes(
  selection: GridSelection | undefined,
  rowCount?: number,
): number[] {
  if (!selection) {
    return [];
  }

  const limit =
    rowCount === undefined
      ? undefined
      : Number.isFinite(rowCount)
        ? Math.max(0, Math.floor(rowCount))
        : 0;
  const indexes: number[] = [];

  for (const index of selection.rows) {
    if (Number.isInteger(index) && index >= 0 && (limit === undefined || index < limit)) {
      indexes.push(index);
    }
  }

  return indexes;
}

/** Resolve selected row indexes to IDs without assuming every index still has a row. */
export function getRowIdsFromSelection<T extends { readonly id: string }>(
  selection: GridSelection | undefined,
  items: readonly T[] | null | undefined,
): string[] {
  if (!items) {
    return [];
  }

  return getSelectedRowIndexes(selection, items.length)
    .map(index => items[index]?.id)
    .filter((id): id is string => typeof id === "string" && id.length > 0);
}

function compactSelectionWithin(
  selection: CompactSelection,
  limit: number,
): CompactSelection {
  const validLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0;
  let nextSelection = CompactSelection.empty();

  for (const index of selection) {
    if (Number.isInteger(index) && index >= 0 && index < validLimit) {
      nextSelection = nextSelection.add(index);
    }
  }

  return selection.equals(nextSelection) ? selection : nextSelection;
}

function clipRectangle(
  rectangle: GridRectangle | undefined,
  rowCount: number,
  columnCount: number,
): GridRectangle | undefined {
  if (
    !rectangle ||
    !Number.isFinite(rectangle.x) ||
    !Number.isFinite(rectangle.y) ||
    !Number.isFinite(rectangle.width) ||
    !Number.isFinite(rectangle.height) ||
    rectangle.width <= 0 ||
    rectangle.height <= 0
  ) {
    return undefined;
  }

  const x = Math.max(0, rectangle.x);
  const y = Math.max(0, rectangle.y);
  const right = Math.min(columnCount, rectangle.x + rectangle.width);
  const bottom = Math.min(rowCount, rectangle.y + rectangle.height);

  if (right <= x || bottom <= y) {
    return undefined;
  }

  return {
    x,
    y,
    width: right - x,
    height: bottom - y,
  };
}

function isCellInRectangle(
  column: number,
  row: number,
  rectangle: GridRectangle,
): boolean {
  return (
    column >= rectangle.x &&
    column < rectangle.x + rectangle.width &&
    row >= rectangle.y &&
    row < rectangle.y + rectangle.height
  );
}

function pruneCurrentSelection(
  current: GridSelection["current"],
  rowCount: number,
  columnCount: number,
): GridSelection["current"] {
  if (!current) {
    return undefined;
  }

  const [column, row] = current.cell;
  if (
    !Number.isInteger(column) ||
    !Number.isInteger(row) ||
    column < 0 ||
    column >= columnCount ||
    row < 0 ||
    row >= rowCount
  ) {
    return undefined;
  }

  const clippedRange = clipRectangle(current.range, rowCount, columnCount);
  const range =
    clippedRange && isCellInRectangle(column, row, clippedRange)
      ? clippedRange
      : { x: column, y: row, width: 1, height: 1 };
  const rangeStack = (current.rangeStack ?? [])
    .map(rectangle => clipRectangle(rectangle, rowCount, columnCount))
    .filter((rectangle): rectangle is GridRectangle => rectangle !== undefined);

  const rangeStackUnchanged =
    rangeStack.length === (current.rangeStack?.length ?? 0) &&
    rangeStack.every((rectangle, index) => {
      const previous = current.rangeStack?.[index];
      return previous !== undefined && rectanglesEqual(previous, rectangle);
    });
  const currentUnchanged =
    rectanglesEqual(current.range, range) && rangeStackUnchanged;

  if (currentUnchanged) {
    return current;
  }

  return {
    ...current,
    range,
    rangeStack,
  };
}

function rectanglesEqual(
  left: GridRectangle | undefined,
  right: GridRectangle | undefined,
): boolean {
  return (
    left === right ||
    (left !== undefined &&
      right !== undefined &&
      left.x === right.x &&
      left.y === right.y &&
      left.width === right.width &&
      left.height === right.height)
  );
}

function currentSelectionsEqual(
  left: GridSelection["current"],
  right: GridSelection["current"],
): boolean {
  if (left === right) {
    return true;
  }

  if (!left || !right) {
    return false;
  }

  return (
    left.cell[0] === right.cell[0] &&
    left.cell[1] === right.cell[1] &&
    rectanglesEqual(left.range, right.range) &&
    left.rangeStack.length === right.rangeStack.length &&
    left.rangeStack.every((rectangle, index) =>
      rectanglesEqual(rectangle, right.rangeStack[index]),
    )
  );
}

/** Structural equality for Glide's immutable selection value. */
export function gridSelectionsEqual(
  left: GridSelection | undefined,
  right: GridSelection | undefined,
): boolean {
  if (left === right) {
    return true;
  }

  if (!left || !right) {
    return false;
  }

  return (
    left.rows.equals(right.rows) &&
    left.columns.equals(right.columns) &&
    currentSelectionsEqual(left.current, right.current)
  );
}

/** Prune invalid indexes and cell ranges from the selection itself. */
export function pruneGridSelection(
  selection: GridSelection,
  rowCount: number,
  columnCount: number,
): GridSelection {
  const validRows = compactSelectionWithin(selection.rows, rowCount);
  const validColumns = compactSelectionWithin(selection.columns, columnCount);
  const validCurrent = pruneCurrentSelection(selection.current, rowCount, columnCount);

  if (
    validRows === selection.rows &&
    validColumns === selection.columns &&
    validCurrent === selection.current
  ) {
    return selection;
  }

  return {
    ...selection,
    rows: validRows,
    columns: validColumns,
    current: validCurrent,
  };
}
