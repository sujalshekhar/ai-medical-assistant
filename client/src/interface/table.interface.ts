import type { GridRowsProp, GridColDef } from "@mui/x-data-grid";

export interface TableProps {
  tableRows: GridRowsProp;
  cols: GridColDef[];
  setTableRows: React.Dispatch<React.SetStateAction<GridRowsProp>>;
}

// use named exports for types
