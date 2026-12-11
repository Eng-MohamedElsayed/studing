import type {
  GridColumn,
} from "@glideapps/glide-data-grid";

/** A Glide column with optional metadata for later column-picker interfaces. */
export type AvailableColumn = GridColumn & {
  readonly id: string;
  readonly width: number;
  readonly metaGroup?: string;
  readonly pickerTitle?: string;
};

