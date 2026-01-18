import React from "react";
import { DataGrid } from "@mui/x-data-grid";
import type { TableProps } from "../interface/table.interface";

const Table: React.FC<TableProps> = ({ cols, tableRows, setTableRows }) => {


  // Called when a cell edit is committed (user presses Enter or leaves cell)
  const handleProcessRowUpdate = (newRow: any) => {
    console.log("Row updated:", newRow);
    setTableRows((prevRows) => prevRows.map((row) => (row.id === newRow.id ? newRow : row)));
    return newRow;
  };

  return (
    <div style={{ width: "100%" }}>
      <DataGrid
        rows={tableRows}
        columns={cols}
        initialState={{
          pagination: { paginationModel: { page: 0, pageSize: 10 } },
        }}
        pageSizeOptions={[5]}
        processRowUpdate={handleProcessRowUpdate}
      />
    </div>
  );
};

export default Table;
