import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Wallet } from "lucide-react";
import Layout from "@/components/Layout";
import { EmptyState, MetricTile, PageHeader } from "@/components/presentation";

describe("presentation components", () => {
  it("renders page headers with stable left-aligned hierarchy", () => {
    render(
      <PageHeader
        eyebrow="Operasional"
        title="Ringkasan Bulanan"
        description="Pantau pemasukan, pengeluaran, dan sisa dana."
      />,
    );

    expect(screen.getByRole("heading", { name: "Ringkasan Bulanan" })).toHaveClass(
      "tracking-tight",
    );
    expect(screen.getByText("Pantau pemasukan, pengeluaran, dan sisa dana.")).toHaveClass(
      "max-w-2xl",
    );
  });

  it("renders metric values with tabular number alignment", () => {
    render(
      <MetricTile
        label="Profit / Sisa"
        value="Rp1.250.000"
        icon={Wallet}
        tone="success"
      />,
    );

    expect(screen.getByText("Rp1.250.000")).toHaveClass("tabular-nums");
    expect(screen.getByLabelText("Profit / Sisa")).toBeInTheDocument();
  });

  it("renders compact empty states with optional actions", () => {
    render(<EmptyState title="Belum ada trip" description="Buat trip pertama dari tanggal terpilih." />);

    expect(screen.getByText("Belum ada trip")).toBeInTheDocument();
    expect(screen.getByText("Buat trip pertama dari tanggal terpilih.")).toHaveClass("text-muted-foreground");
  });
});

describe("layout shell", () => {
  it("uses a stable max-width app shell and segmented navigation", () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("app-shell-header")).toHaveClass("max-w-7xl");
    expect(screen.getByRole("navigation", { name: "Navigasi utama" })).toHaveClass(
      "rounded-full",
    );
  });
});
