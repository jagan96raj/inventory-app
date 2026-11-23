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
import type { FiscalYearCompare } from "../../api/client";
import { formatInr, formatQtyKg } from "../../lib/format";
import { Card, CardBody, CardHeader } from "../ui/Card";
import SegmentedControl from "../ui/SegmentedControl";
import { cn } from "../../lib/cn";

const DASH_TABLE =
  "v2-data-table dashboard-summary-table w-full min-w-[18rem] sm:min-w-[22rem] lg:min-w-[32rem] text-sm";
const DASH_LABEL_TH =
  "dashboard-summary-table__label px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide";
const DASH_NUM_TH =
  "dashboard-summary-table__num px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide";
const DASH_LABEL_TD = "dashboard-summary-table__label px-3 py-2.5 text-ink";
const DASH_NUM_TD = "dashboard-summary-table__num px-3 py-2.5 text-right v2-mono text-sm tabular-nums";

const SALES_COLOR = "#737c50";
const PURCHASE_COLOR = "#c4a574";
const GROSS_COLOR = "#5b6b4a";
const NET_COLOR = "#a88b5c";
const PIE_COLORS = [SALES_COLOR, PURCHASE_COLOR, GROSS_COLOR, NET_COLOR];

type ChartKind = "bar" | "line" | "pie";
type PieMetric = "sales" | "purchase" | "gross" | "net";

type Props = {
  compare: FiscalYearCompare;
};

export default function FiscalYearCompareReport({ compare }: Props) {
  const [chartKind, setChartKind] = useState<ChartKind>("bar");
  const [pieMetric, setPieMetric] = useState<PieMetric>("sales");

  const rows = useMemo(
    () =>
      [...compare.years].map((row) => ({
        key: String(row.start_year),
        label: row.label,
        salesAmount: Number(row.sales_amount),
        purchaseAmount: Number(row.purchase_amount),
        salesKg: Number(row.sales_qty_ordered_kg),
        purchaseKg: Number(row.purchase_qty_ordered_kg),
        gross: Number(row.gross_profit),
        net: Number(row.net_profit),
      })),
    [compare.years]
  );

  const chartRows = useMemo(() => [...rows].reverse(), [rows]);

  const pieData = useMemo(() => {
    const key =
      pieMetric === "sales"
        ? "salesAmount"
        : pieMetric === "purchase"
          ? "purchaseAmount"
          : pieMetric === "gross"
            ? "gross"
            : "net";
    return chartRows
      .map((r) => ({ name: r.label, value: Math.max(r[key], 0) }))
      .filter((d) => d.value > 0);
  }, [chartRows, pieMetric]);

  if (rows.length === 0) return null;

  return (
    <Card className="mb-0">
      <CardHeader
        title="Year-wise comparison"
        subtitle="Current FY vs previous years · money totals match FY cards · kg is ordered kg on finalized bills · gross excl. Self Withdrawal · net includes Self Withdrawal"
        actions={
          <SegmentedControl
            ariaLabel="Year-wise graph view"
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
            <caption className="sr-only">Financial year comparison</caption>
            <thead className="bg-surface-subtle text-ink-subtle">
              <tr>
                <th className={DASH_LABEL_TH}>FY</th>
                <th className={DASH_NUM_TH}>Sales ₹</th>
                <th className={DASH_NUM_TH}>Sales kg</th>
                <th className={DASH_NUM_TH}>Purchase ₹</th>
                <th className={DASH_NUM_TH}>Purchase kg</th>
                <th className={DASH_NUM_TH}>Gross profit</th>
                <th className={DASH_NUM_TH}>Net profit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-t border-line/70">
                  <td className={cn(DASH_LABEL_TD, "font-semibold")}>{row.label}</td>
                  <td className={DASH_NUM_TD}>{formatInr(row.salesAmount)}</td>
                  <td className={DASH_NUM_TD}>{formatQtyKg(row.salesKg)}</td>
                  <td className={DASH_NUM_TD}>{formatInr(row.purchaseAmount)}</td>
                  <td className={DASH_NUM_TD}>{formatQtyKg(row.purchaseKg)}</td>
                  <td
                    className={cn(
                      DASH_NUM_TD,
                      "font-semibold",
                      row.gross >= 0
                        ? "text-accent-700 dark:text-accent-300"
                        : "text-danger-700 dark:text-danger-300"
                    )}
                  >
                    {formatInr(row.gross)}
                  </td>
                  <td
                    className={cn(
                      DASH_NUM_TD,
                      "font-semibold",
                      row.net >= 0
                        ? "text-accent-700 dark:text-accent-300"
                        : "text-danger-700 dark:text-danger-300"
                    )}
                  >
                    {formatInr(row.net)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Graph view · {chartKind === "pie" ? "share by FY" : "sales / purchase / profit by FY"}
            </p>
            {chartKind === "pie" ? (
              <SegmentedControl
                ariaLabel="Pie metric"
                size="sm"
                value={pieMetric}
                onChange={(v) => setPieMetric(v)}
                options={[
                  { value: "sales", label: "Sales ₹" },
                  { value: "purchase", label: "Purchase ₹" },
                  { value: "gross", label: "Gross" },
                  { value: "net", label: "Net" },
                ]}
              />
            ) : null}
          </div>
          <div className="h-72 w-full min-w-0 rounded-xl border border-line/60 bg-surface-subtle/30 p-2 sm:p-3">
            {chartKind === "bar" ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartRows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-line" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={56} />
                  <Tooltip formatter={(value) => formatInr(Number(value ?? 0))} />
                  <Legend />
                  <Bar dataKey="salesAmount" name="Sales ₹" fill={SALES_COLOR} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="purchaseAmount" name="Purchase ₹" fill={PURCHASE_COLOR} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gross" name="Gross profit" fill={GROSS_COLOR} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="net" name="Net profit" fill={NET_COLOR} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}

            {chartKind === "line" ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartRows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-line" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={56} />
                  <Tooltip formatter={(value) => formatInr(Number(value ?? 0))} />
                  <Legend />
                  <Line type="monotone" dataKey="salesAmount" name="Sales ₹" stroke={SALES_COLOR} strokeWidth={2} />
                  <Line
                    type="monotone"
                    dataKey="purchaseAmount"
                    name="Purchase ₹"
                    stroke={PURCHASE_COLOR}
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="gross" name="Gross profit" stroke={GROSS_COLOR} strokeWidth={2} />
                  <Line type="monotone" dataKey="net" name="Net profit" stroke={NET_COLOR} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : null}

            {chartKind === "pie" ? (
              pieData.length === 0 ? (
                <p className="flex h-full items-center justify-center text-sm text-ink-muted">
                  No positive values for this metric yet.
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
                      label={({ name, value }) => `${name}: ${formatInr(Number(value ?? 0))}`}
                    >
                      {pieData.map((_, i) => (
                        <Cell key={pieData[i].name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatInr(Number(value ?? 0))} />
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
