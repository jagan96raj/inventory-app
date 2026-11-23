import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { FiscalYearSummary } from "../../api/client";
import { formatQtyKg } from "../../lib/format";
import { Card, CardBody, CardHeader } from "../ui/Card";
import SegmentedControl from "../ui/SegmentedControl";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DASH_TABLE =
  "v2-data-table dashboard-summary-table w-full min-w-[18rem] sm:min-w-[22rem] lg:min-w-[26rem] text-sm";
const DASH_LABEL_TH =
  "dashboard-summary-table__label px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide";
const DASH_NUM_TH =
  "dashboard-summary-table__num px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide";
const DASH_LABEL_TD = "dashboard-summary-table__label px-3 py-2.5 text-ink";
const DASH_NUM_TD = "dashboard-summary-table__num px-3 py-2.5 text-right v2-mono text-sm tabular-nums";

const SALES_COLOR = "#737c50";
const PURCHASE_COLOR = "#c4a574";
const PIE_COLORS = ["#737c50", "#c4a574", "#5b6b4a", "#a88b5c", "#8a9470", "#d4bc8a", "#4f5c3f", "#b89a6a", "#6e7a58", "#e0c99a", "#9aa684", "#c9ae7e"];

type ChartKind = "bar" | "line" | "pie";

type Props = {
  fiscalYear: FiscalYearSummary;
};

export default function FiscalYearKgReport({ fiscalYear }: Props) {
  const [chartKind, setChartKind] = useState<ChartKind>("bar");

  const rows = useMemo(
    () =>
      fiscalYear.months.map((row) => ({
        key: `${row.year}-${row.month}`,
        label: `${MONTHS[row.month - 1].slice(0, 3)} ${String(row.year).slice(2)}`,
        fullLabel: `${MONTHS[row.month - 1]} ${row.year}`,
        salesKg: Number(row.sales_qty_ordered_kg ?? 0),
        purchaseKg: Number(row.purchase_qty_ordered_kg ?? 0),
      })),
    [fiscalYear.months]
  );

  const fySalesKg = Number(fiscalYear.sales.qty_ordered_kg ?? 0);
  const fyPurchaseKg = Number(fiscalYear.purchase.qty_ordered_kg ?? 0);

  const pieData = useMemo(
    () => [
      { name: "Sales kg", value: fySalesKg },
      { name: "Purchase kg", value: fyPurchaseKg },
    ].filter((d) => d.value > 0),
    [fySalesKg, fyPurchaseKg]
  );

  return (
    <Card className="mb-0">
      <CardHeader
        title={`${fiscalYear.label} kg report`}
        subtitle="Ordered kg on finalized non-void bills · same basis as month sales/purchase qty cards"
        actions={
          <SegmentedControl
            ariaLabel="Graph view"
            size="sm"
            value={chartKind}
            onChange={(v) => setChartKind(v)}
            options={[
              { value: "bar", label: "Bar" },
              { value: "line", label: "Line" },
              { value: "pie", label: "Pie" },
            ]}
          />
        }
      />
      <CardBody className="space-y-5 pt-0">
        <div className="overflow-x-auto">
          <table className={DASH_TABLE}>
            <caption className="sr-only">
              Month-wise sales and purchase ordered kg for {fiscalYear.label}
            </caption>
            <thead className="bg-surface-subtle text-ink-subtle">
              <tr>
                <th className={DASH_LABEL_TH}>Month</th>
                <th className={DASH_NUM_TH}>Sales kg</th>
                <th className={DASH_NUM_TH}>Purchase kg</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-t border-line/70">
                  <td className={DASH_LABEL_TD}>{row.fullLabel}</td>
                  <td className={DASH_NUM_TD}>{formatQtyKg(row.salesKg)}</td>
                  <td className={DASH_NUM_TD}>{formatQtyKg(row.purchaseKg)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-line bg-surface-subtle font-semibold">
                <td className={DASH_LABEL_TD}>FY total</td>
                <td className={DASH_NUM_TD}>{formatQtyKg(fySalesKg)}</td>
                <td className={DASH_NUM_TD}>{formatQtyKg(fyPurchaseKg)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Graph view · {chartKind === "pie" ? "FY totals" : "month-wise sales vs purchase kg"}
          </p>
          <div className="h-72 w-full min-w-0 rounded-xl border border-line/60 bg-surface-subtle/30 p-2 sm:p-3">
            {chartKind === "bar" ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-line" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={48} />
                  <Tooltip
                    formatter={(value) => formatQtyKg(Number(value ?? 0))}
                    labelFormatter={(_, payload) =>
                      (payload?.[0]?.payload as { fullLabel?: string } | undefined)?.fullLabel ?? ""
                    }
                  />
                  <Legend />
                  <Bar dataKey="salesKg" name="Sales kg" fill={SALES_COLOR} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="purchaseKg" name="Purchase kg" fill={PURCHASE_COLOR} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}

            {chartKind === "line" ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-line" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={48} />
                  <Tooltip
                    formatter={(value) => formatQtyKg(Number(value ?? 0))}
                    labelFormatter={(_, payload) =>
                      (payload?.[0]?.payload as { fullLabel?: string } | undefined)?.fullLabel ?? ""
                    }
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="salesKg"
                    name="Sales kg"
                    stroke={SALES_COLOR}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="purchaseKg"
                    name="Purchase kg"
                    stroke={PURCHASE_COLOR}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : null}

            {chartKind === "pie" ? (
              pieData.length === 0 ? (
                <p className="flex h-full items-center justify-center text-sm text-ink-muted">
                  No ordered kg in this financial year yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={({ name, value }) => `${name}: ${formatQtyKg(Number(value ?? 0))}`}
                    >
                      {pieData.map((_, i) => (
                        <Cell key={pieData[i].name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatQtyKg(Number(value ?? 0))} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )
            ) : null}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
