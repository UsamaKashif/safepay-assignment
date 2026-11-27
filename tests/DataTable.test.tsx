import { fireEvent, render, screen } from "@testing-library/react";
import { DataTable, type Column } from "@/components/DataTable";

type Row = { id: string; name: string; amount: number };

const columns: Column<Row>[] = [
  {
    id: "name",
    header: "Merchant",
    cell: (row) => row.name,
  },
  {
    id: "amount",
    header: "Amount",
    cell: (row) => `$${row.amount}`,
    align: "right",
  },
];

const sampleRows: Row[] = [
  { id: "m1", name: "Acme Corp", amount: 120 },
  { id: "m2", name: "Globex", amount: 450 },
];

describe("DataTable", () => {
  it("renders column headers and row cell content", () => {
    render(
      <DataTable columns={columns} rows={sampleRows} getRowId={(row) => row.id} />
    );

    expect(screen.getByRole("columnheader", { name: "Merchant" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Amount" })).toBeInTheDocument();
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("Globex")).toBeInTheDocument();
    expect(screen.getByText("$120")).toBeInTheDocument();
    expect(screen.getByText("$450")).toBeInTheDocument();
  });

  it("shows the default empty state when there are no rows", () => {
    render(<DataTable columns={columns} rows={[]} getRowId={(row) => row.id} />);

    expect(screen.getByText("No results.")).toBeInTheDocument();
  });

  it("calls onPageChange with the next page when Next is clicked", () => {
    const onPageChange = jest.fn();

    render(
      <DataTable
        columns={columns}
        rows={sampleRows}
        getRowId={(row) => row.id}
        pagination={{
          page: 1,
          pageSize: 2,
          total: 10,
          onPageChange,
        }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});