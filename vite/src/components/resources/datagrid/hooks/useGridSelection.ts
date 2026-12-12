import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GridSelection } from "@glideapps/glide-data-grid";
import {
  createEmptyGridSelection,
  gridSelectionsEqual,
  getSelectedRowIndexes,
  normalizeGridSelection,
  pruneGridSelection,
} from "../../utils/selection";

export interface UseGridSelectionOptions {
  /** The externally owned selection. `isControlled` distinguishes an omitted value from `undefined`. */
  gridSelection?: GridSelection | undefined;
  defaultGridSelection?: GridSelection;
  isControlled: boolean;
  rows: number;
  columns: number;
  loading?: boolean;
  onGridSelectionChange?: (selection: GridSelection) => void;
  onRowSelectionChange?: (
    selectedRowIndexes: number[],
    clearSelection: () => void,
  ) => void;
}

export interface UseGridSelectionResult {
  /** Complete, normalized selection to pass to Glide. */
  gridSelection: GridSelection;
  selectedRowIndexes: number[];
  selectedCount: number;
  setSelection: (selection: GridSelection) => void;
  handleGridSelectionChange: (selection: GridSelection) => void;
  clearSelection: () => void;
}

interface PruneRequest {
  source: GridSelection;
  effective: GridSelection;
}

function numberArraysEqual(left: readonly number[], right: readonly number[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

/**
 * Owns Glide selection state for the shared grid. Glide itself is always controlled here;
 * `isControlled` decides whether the source of truth belongs to the caller or this hook.
 */
export function useGridSelection({
  gridSelection: externalGridSelection,
  defaultGridSelection,
  isControlled,
  rows,
  columns,
  loading = false,
  onGridSelectionChange,
  onRowSelectionChange,
}: UseGridSelectionOptions): UseGridSelectionResult {
  const [internalSelection, setInternalSelection] = useState<GridSelection>(() =>
    normalizeGridSelection(defaultGridSelection),
  );
  const sourceSelection = normalizeGridSelection(
    isControlled ? externalGridSelection : internalSelection,
  );
  const effectiveSelection = useMemo(
    () =>
      loading
        ? sourceSelection
        : pruneGridSelection(sourceSelection, rows, columns),
    [columns, loading, rows, sourceSelection],
  );
  const selectedRowIndexes = useMemo(
    () => getSelectedRowIndexes(effectiveSelection, loading ? undefined : rows),
    [effectiveSelection, loading, rows],
  );

  const optionsRef = useRef({
    isControlled,
    loading,
    rows,
    columns,
    onGridSelectionChange,
    onRowSelectionChange,
  });
  optionsRef.current = {
    isControlled,
    loading,
    rows,
    columns,
    onGridSelectionChange,
    onRowSelectionChange,
  };

  const effectiveSelectionRef = useRef(effectiveSelection);
  effectiveSelectionRef.current = effectiveSelection;

  const handleGridSelectionChange = useCallback((nextSelection: GridSelection) => {
    const options = optionsRef.current;
    const normalizedSelection = options.loading
      ? nextSelection
      : pruneGridSelection(nextSelection, options.rows, options.columns);

    if (gridSelectionsEqual(normalizedSelection, effectiveSelectionRef.current)) {
      return;
    }

    if (!options.isControlled) {
      // Also suppress duplicate uncontrolled events before React commits a render.
      effectiveSelectionRef.current = normalizedSelection;
      setInternalSelection(normalizedSelection);
    }

    options.onGridSelectionChange?.(normalizedSelection);
  }, []);

  const clearSelection = useCallback(() => {
    handleGridSelectionChange(createEmptyGridSelection());
  }, [handleGridSelectionChange]);

  const lastPruneRequestRef = useRef<PruneRequest | undefined>(undefined);
  useEffect(() => {
    if (loading || gridSelectionsEqual(sourceSelection, effectiveSelection)) {
      lastPruneRequestRef.current = undefined;
      return;
    }

    if (!isControlled) {
      setInternalSelection(current =>
        gridSelectionsEqual(current, sourceSelection) ? effectiveSelection : current,
      );
    }

    const previousRequest = lastPruneRequestRef.current;
    const alreadyReported =
      previousRequest !== undefined &&
      gridSelectionsEqual(previousRequest.source, sourceSelection) &&
      gridSelectionsEqual(previousRequest.effective, effectiveSelection);

    if (!alreadyReported && onGridSelectionChange) {
      lastPruneRequestRef.current = {
        source: sourceSelection,
        effective: effectiveSelection,
      };
      onGridSelectionChange(effectiveSelection);
    }
  }, [
    effectiveSelection,
    isControlled,
    loading,
    onGridSelectionChange,
    sourceSelection,
  ]);

  const previousRowSelectionRef = useRef(selectedRowIndexes);
  useEffect(() => {
    if (numberArraysEqual(previousRowSelectionRef.current, selectedRowIndexes)) {
      return;
    }

    previousRowSelectionRef.current = selectedRowIndexes;
    optionsRef.current.onRowSelectionChange?.([...selectedRowIndexes], clearSelection);
  }, [clearSelection, selectedRowIndexes]);

  return {
    gridSelection: effectiveSelection,
    selectedRowIndexes,
    selectedCount: selectedRowIndexes.length,
    setSelection: handleGridSelectionChange,
    handleGridSelectionChange,
    clearSelection,
  };
}
