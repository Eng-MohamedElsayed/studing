import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { GridSelection } from "@glideapps/glide-data-grid";
import {
  EMPTY_GRID_SELECTION,
  createEmptyGridSelection,
  getRowIdsFromSelection,
} from "../components/resources/datagrid/selection-utils";

export interface UseRowSelectionOptions {
  /** Keep the current selection while a query is temporarily loading or skipped. */
  loading?: boolean;
  /** A cursor, page number, or other key that identifies the visible page. */
  pageKey?: string | number | null;
}

export interface UseRowSelectionResult {
  /** Complete Glide selection, suitable for a controlled Datagrid. */
  selection: GridSelection;
  setSelection: Dispatch<SetStateAction<GridSelection>>;
  selectedRowIds: string[];
  selectedCount: number;
  clearSelection: () => void;
}

interface ResolvedRowsSnapshot {
  rowIds: readonly string[];
  pageKey: string | number | null | undefined;
}

function sameRowIds(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

function sameSnapshot(
  left: ResolvedRowsSnapshot,
  right: ResolvedRowsSnapshot,
): boolean {
  return Object.is(left.pageKey, right.pageKey) && sameRowIds(left.rowIds, right.rowIds);
}

/**
 * Resource-level selection adapter. Glide stores row indexes; this hook resolves them to IDs
 * using the currently loaded resource rows and resets stale indexes when that row order changes.
 */
export function useRowSelection<T extends { readonly id: string }>(
  rows: readonly T[] | null | undefined,
  { loading = false, pageKey }: UseRowSelectionOptions = {},
): UseRowSelectionResult {
  const [selection, setSelection] = useState<GridSelection>(() =>
    createEmptyGridSelection(),
  );
  const lastResolvedRowsRef = useRef<readonly T[] | undefined>(undefined);
  const lastResolvedSnapshotRef = useRef<ResolvedRowsSnapshot | undefined>(undefined);

  const hasResolvedRows = !loading && rows !== null && rows !== undefined;
  const currentSnapshot = useMemo<ResolvedRowsSnapshot | undefined>(() => {
    if (!hasResolvedRows || !rows) {
      return undefined;
    }

    return {
      rowIds: rows.map(row => row.id),
      pageKey,
    };
  }, [hasResolvedRows, pageKey, rows]);
  const hasRowsChanged =
    currentSnapshot !== undefined &&
    lastResolvedSnapshotRef.current !== undefined &&
    !sameSnapshot(lastResolvedSnapshotRef.current, currentSnapshot);

  const resolvedRows = hasResolvedRows ? rows : lastResolvedRowsRef.current;
  const effectiveSelection = hasRowsChanged ? EMPTY_GRID_SELECTION : selection;

  useEffect(() => {
    if (!hasResolvedRows || !rows || !currentSnapshot) {
      return;
    }

    if (hasRowsChanged) {
      setSelection(createEmptyGridSelection());
    }

    lastResolvedRowsRef.current = rows;
    lastResolvedSnapshotRef.current = currentSnapshot;
  }, [currentSnapshot, hasResolvedRows, hasRowsChanged, rows]);

  const selectedRowIds = useMemo(
    () => getRowIdsFromSelection(effectiveSelection, resolvedRows),
    [effectiveSelection, resolvedRows],
  );
  const clearSelection = useCallback(() => {
    setSelection(createEmptyGridSelection());
  }, []);

  return {
    selection: effectiveSelection,
    setSelection,
    selectedRowIds,
    selectedCount: selectedRowIds.length,
    clearSelection,
  };
}
