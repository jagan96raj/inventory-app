import { useEffect, useMemo, useRef, useState } from "react";
import { Calculator, Plus, Trash2 } from "lucide-react";
import {
  api,
  idempotencyHeaders,
  newIdempotencyKey,
  type ProcessingJob,
  type ProcessingJobSummary,
} from "../../api/client";
import { breakEvenCostPerKg } from "../../lib/breakEven";
import { formatInr, formatQtyKg } from "../../lib/format";
import { totalPowderKgFromBatches } from "../../lib/processingSummary";
import { cn } from "../../lib/cn";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import NumberInput from "../ui/NumberInput";
import FormField from "../ui/FormField";
import IconButton from "../ui/IconButton";
import Banner from "../ui/Banner";

/** Filled lines that count in the formula. */
const LINE_USED =
  "border-emerald-300/90 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/35";
/** Empty Add-line stubs that do not count. */
const LINE_UNUSED =
  "border-amber-200/90 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/25";

export type SnapshotTypeOption = {
  id: string;
  label: string;
  kg: number;
};

type MoneyLine = {
  key: string;
  typeId: string;
  kg: string;
  price: string;
};

type OutputLine = {
  key: string;
  typeId: string;
  kg: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  job: ProcessingJob;
  summary: ProcessingJobSummary;
  onSaved: (job: ProcessingJob) => void;
};

function newKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function emptyMoneyLine(): MoneyLine {
  return { key: newKey(), typeId: "", kg: "", price: "" };
}

function emptyOutputLine(): OutputLine {
  return { key: newKey(), typeId: "", kg: "" };
}

function moneyFromSaved(rows?: { type_id: string; kg: string; price: string }[] | null): MoneyLine[] {
  if (!rows?.length) return [emptyMoneyLine()];
  return rows.map((row) => ({
    key: newKey(),
    typeId: row.type_id,
    kg: String(row.kg ?? ""),
    price: String(row.price ?? ""),
  }));
}

function outputFromSaved(rows?: { type_id: string; kg: string }[] | null): OutputLine[] {
  if (!rows?.length) return [emptyOutputLine()];
  return rows.map((row) => ({
    key: newKey(),
    typeId: row.type_id,
    kg: String(row.kg ?? ""),
  }));
}

function parseNum(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function moneyLineFilled(line: MoneyLine): boolean {
  return Boolean(line.typeId) && parseNum(line.kg) > 0;
}

function outputLineFilled(line: OutputLine): boolean {
  return Boolean(line.typeId) && parseNum(line.kg) > 0;
}

export function buildSnapshotTypeOptions(
  job: ProcessingJob,
  summary: ProcessingJobSummary
): SnapshotTypeOption[] {
  const options: SnapshotTypeOption[] = [];
  const freshKg = Number(summary.total_fresh_input_kg ?? 0);
  const productBrand = [job.input_product_name, job.input_brand_name].filter(Boolean).join(" · ");
  if (freshKg > 0) {
    options.push({
      id: "fresh_input",
      label: productBrand ? `Fresh input · ${productBrand}` : "Fresh input",
      kg: freshKg,
    });
  }

  const returnKg = Number(summary.total_balance_return_kg ?? 0);
  const reprocessKg = Number(summary.total_balance_reprocess_kg ?? 0);
  const remainingKg = Math.max(returnKg - reprocessKg, 0);
  if (remainingKg > 0) {
    options.push({
      id: "remaining_unclean",
      label: "Remaining unclean balance",
      kg: remainingKg,
    });
  }

  for (const row of summary.output_by_brand ?? []) {
    const kg = Number(row.quantity_kg ?? 0);
    if (kg <= 0) continue;
    options.push({
      id: `output_brand_${row.brand_id}`,
      label: row.brand_name ? `Output · ${row.brand_name}` : `Output · brand #${row.brand_id}`,
      kg,
    });
  }

  const powderKg = totalPowderKgFromBatches(job.batches ?? []);
  if (powderKg > 0) {
    options.push({ id: "powder", label: "Powder stock", kg: powderKg });
  }

  const wasteKg = Number(summary.total_waste_kg ?? 0);
  const wasteDisplay = powderKg > 0 ? Math.max(wasteKg - powderKg, 0) : wasteKg;
  if (wasteDisplay > 0) {
    options.push({
      id: "waste",
      label: powderKg > 0 ? "Waste (excl. powder)" : "Waste",
      kg: wasteDisplay,
    });
  }

  const miscKg = Number(summary.total_misc_kg ?? 0);
  if (miscKg > 0) {
    options.push({ id: "misc", label: "Misc", kg: miscKg });
  }

  return options;
}

export default function ProcessingBreakEvenDialog({
  open,
  onClose,
  job,
  summary,
  onSaved,
}: Props) {
  const types = useMemo(() => buildSnapshotTypeOptions(job, summary), [job, summary]);
  const [inputLines, setInputLines] = useState<MoneyLine[]>([emptyMoneyLine()]);
  const [rejectionLines, setRejectionLines] = useState<MoneyLine[]>([emptyMoneyLine()]);
  const [outputLines, setOutputLines] = useState<OutputLine[]>([emptyOutputLine()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [legacyMissing, setLegacyMissing] = useState(false);
  const hydratedForOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      hydratedForOpen.current = false;
      return;
    }
    if (hydratedForOpen.current) return;
    hydratedForOpen.current = true;
    setEditing(false);
    setError("");
    const ws = job.break_even_worksheet;
    const hasLines = Boolean(
      (ws?.input?.length ?? 0) + (ws?.rejection?.length ?? 0) + (ws?.output?.length ?? 0) > 0
    );
    if (hasLines && ws) {
      setInputLines(moneyFromSaved(ws.input));
      setRejectionLines(moneyFromSaved(ws.rejection));
      setOutputLines(outputFromSaved(ws.output));
      setLegacyMissing(false);
    } else {
      setInputLines([emptyMoneyLine()]);
      setRejectionLines([emptyMoneyLine()]);
      setOutputLines([emptyOutputLine()]);
      setLegacyMissing(job.break_even_per_kg != null && job.break_even_per_kg !== "");
    }
  }, [open, job]);

  const typeById = useMemo(() => new Map(types.map((t) => [t.id, t])), [types]);

  const applyTypeKg = <T extends { typeId: string; kg: string }>(line: T, typeId: string): T => {
    const opt = typeById.get(typeId);
    return {
      ...line,
      typeId,
      kg: opt ? String(opt.kg) : line.kg,
    };
  };

  const inputTotal = useMemo(
    () =>
      inputLines
        .filter(moneyLineFilled)
        .reduce((sum, ln) => sum + parseNum(ln.kg) * parseNum(ln.price), 0),
    [inputLines]
  );

  const rejectionTotal = useMemo(
    () =>
      rejectionLines
        .filter(moneyLineFilled)
        .reduce((sum, ln) => sum + parseNum(ln.kg) * parseNum(ln.price), 0),
    [rejectionLines]
  );

  const outputKgTotal = useMemo(
    () => outputLines.filter(outputLineFilled).reduce((sum, ln) => sum + parseNum(ln.kg), 0),
    [outputLines]
  );

  const netCost = inputTotal - rejectionTotal;
  const breakEven = breakEvenCostPerKg(inputTotal, rejectionTotal, outputKgTotal);

  /** Type ids on filled lines — block picking the same type twice (avoids double entry). */
  const usedTypeIds = useMemo(() => {
    const ids = new Set<string>();
    for (const ln of inputLines) {
      if (moneyLineFilled(ln) && ln.typeId) ids.add(ln.typeId);
    }
    for (const ln of rejectionLines) {
      if (moneyLineFilled(ln) && ln.typeId) ids.add(ln.typeId);
    }
    for (const ln of outputLines) {
      if (outputLineFilled(ln) && ln.typeId) ids.add(ln.typeId);
    }
    return ids;
  }, [inputLines, rejectionLines, outputLines]);

  const typeOptionsFor = (currentTypeId: string) =>
    types.map((t) => {
      const takenElsewhere = usedTypeIds.has(t.id) && t.id !== currentTypeId;
      return (
        <option key={t.id} value={t.id} disabled={takenElsewhere}>
          {t.label} ({formatQtyKg(t.kg)})
          {takenElsewhere ? " · already used" : ""}
        </option>
      );
    });

  const resetAndClose = () => {
    if (saving) return;
    setInputLines([emptyMoneyLine()]);
    setRejectionLines([emptyMoneyLine()]);
    setOutputLines([emptyOutputLine()]);
    setError("");
    onClose();
  };

  const saveToSnapshot = async () => {
    setError("");
    setSaving(true);
    try {
      const updated = await api.post<ProcessingJob>(
        `/api/operations/processing/${job.id}/break-even`,
        {
          input_lines: inputLines.filter(moneyLineFilled).map((ln) => ({
            type_id: ln.typeId,
            kg: ln.kg,
            price: ln.price || "0",
          })),
          rejection_lines: rejectionLines.filter(moneyLineFilled).map((ln) => ({
            type_id: ln.typeId,
            kg: ln.kg,
            price: ln.price || "0",
          })),
          output_lines: outputLines.filter(outputLineFilled).map((ln) => ({
            type_id: ln.typeId,
            kg: ln.kg,
          })),
        },
        { headers: idempotencyHeaders(newIdempotencyKey()) }
      );
      onSaved(updated);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save break-even");
    } finally {
      setSaving(false);
    }
  };

  const locked = !editing;
  const showStoredOnly =
    legacyMissing &&
    !inputLines.some(moneyLineFilled) &&
    !rejectionLines.some(moneyLineFilled) &&
    !outputLines.some(outputLineFilled);

  const renderMoneySection = (
    title: string,
    subtitle: string,
    lines: MoneyLine[],
    setLines: (next: MoneyLine[]) => void
  ) => (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="text-xs text-ink-muted">{subtitle}</p>
      </div>
      <div className="space-y-3">
        {lines.map((ln, idx) => {
          const used = moneyLineFilled(ln);
          return (
          <div
            key={ln.key}
            className={cn(
              "grid grid-cols-1 gap-2 rounded-xl border p-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_auto]",
              used ? LINE_USED : LINE_UNUSED
            )}
          >
            <FormField label="Type">
              {({ id }) => (
                <Select
                  id={id}
                  value={ln.typeId}
                  disabled={locked}
                  onChange={(e) => {
                    const next = [...lines];
                    next[idx] = applyTypeKg(ln, e.target.value);
                    setLines(next);
                  }}
                >
                  <option value="">Select type</option>
                  {typeOptionsFor(ln.typeId)}
                </Select>
              )}
            </FormField>
            <FormField label="Total kg">
              {({ id }) => (
                <NumberInput
                  id={id}
                  min={0}
                  step={0.001}
                  value={ln.kg}
                  disabled={locked}
                  onChange={(e) => {
                    const next = [...lines];
                    next[idx] = { ...ln, kg: e.target.value };
                    setLines(next);
                  }}
                />
              )}
            </FormField>
            <FormField label="Price / kg">
              {({ id }) => (
                <NumberInput
                  id={id}
                  min={0}
                  step={0.01}
                  value={ln.price}
                  disabled={locked}
                  onChange={(e) => {
                    const next = [...lines];
                    next[idx] = { ...ln, price: e.target.value };
                    setLines(next);
                  }}
                />
              )}
            </FormField>
            <FormField label="Amount">
              {() => (
                <p className="flex h-10 items-center v2-mono text-sm font-semibold text-ink">
                  {formatInr(parseNum(ln.kg) * parseNum(ln.price))}
                </p>
              )}
            </FormField>
            <div className="flex items-end pb-1">
              <IconButton
                label="Remove line"
                size="sm"
                variant="outline"
                disabled={locked || lines.length <= 1}
                onClick={() => setLines(lines.filter((row) => row.key !== ln.key))}
              >
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>
          </div>
          );
        })}
      </div>
      {locked ? null : (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setLines([...lines, emptyMoneyLine()])}
        >
          Add line
        </Button>
      )}
    </section>
  );

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      size="full"
      headerIcon={<Calculator className="h-5 w-5" />}
      headerTone="accent"
      title="Break even"
      description={`${job.input_product_name ?? "Product"} · ${job.input_brand_name ?? "Brand"} · save puts ₹/kg on the job snapshot`}
      bodyClassName="space-y-6"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-ink-muted">
            {showStoredOnly ? (
              <span>
                Saved break-even{" "}
                <span className="v2-mono font-semibold text-ink">{formatInr(job.break_even_per_kg ?? 0)}</span>
                {" "}/ kg
              </span>
            ) : breakEven == null ? (
              <span>Add salable output kg to see break-even cost per kg.</span>
            ) : (
              <span>
                Break-even{" "}
                <span className="v2-mono font-semibold text-ink">{formatInr(breakEven)}</span>
                {" "}/ kg salable output
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={resetAndClose} disabled={saving}>
              Close
            </Button>
            {locked ? (
              <Button type="button" onClick={() => setEditing(true)}>
                Edit
              </Button>
            ) : (
              <Button type="button" loading={saving} onClick={() => void saveToSnapshot()}>
                Save to snapshot
              </Button>
            )}
          </div>
        </div>
      }
    >
      {error ? (
        <Banner tone="danger" onClose={() => setError("")}>
          {error}
        </Banner>
      ) : null}
      {legacyMissing ? (
        <Banner tone="info">
          This job has a saved break-even of {formatInr(job.break_even_per_kg ?? 0)} / kg, but the old lines were not saved. Use Edit to enter them.
        </Banner>
      ) : null}
      {locked && !legacyMissing ? (
        <p className="text-sm text-ink-muted">Read-only. Use Edit to change the lines, then save.</p>
      ) : null}

      {types.length === 0 ? (
        <p className="text-sm text-ink-muted">
          No snapshot types with kg yet. Record batches first, then open Break even again.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className={cn("h-3 w-3 rounded-sm border", LINE_USED)} aria-hidden="true" />
          Used (counts in formula)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className={cn("h-3 w-3 rounded-sm border", LINE_UNUSED)} aria-hidden="true" />
          Unused (empty — does not count)
        </span>
        <span className="text-ink-subtle">Each type can be picked only once.</span>
      </div>

      {renderMoneySection(
        "A · Input",
        "Type · total kg · price → amount = kg × price. Empty unused rows do not count.",
        inputLines,
        setInputLines
      )}

      {renderMoneySection(
        "B · Salable rejection output",
        "Same columns as Input. Leave empty for ₹0 rejection total.",
        rejectionLines,
        setRejectionLines
      )}

      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">C · Salable output</h3>
          <p className="text-xs text-ink-muted">Type and total kg only. Empty unused rows do not count.</p>
        </div>
        <div className="space-y-3">
          {outputLines.map((ln, idx) => {
            const used = outputLineFilled(ln);
            return (
            <div
              key={ln.key}
              className={cn(
                "grid grid-cols-1 gap-2 rounded-xl border p-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]",
                used ? LINE_USED : LINE_UNUSED
              )}
            >
              <FormField label="Type">
                {({ id }) => (
                  <Select
                    id={id}
                    value={ln.typeId}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...outputLines];
                      next[idx] = applyTypeKg(ln, e.target.value);
                      setOutputLines(next);
                    }}
                  >
                    <option value="">Select type</option>
                    {typeOptionsFor(ln.typeId)}
                  </Select>
                )}
              </FormField>
              <FormField label="Total kg">
                {({ id }) => (
                  <NumberInput
                    id={id}
                    min={0}
                    step={0.001}
                    value={ln.kg}
                    disabled={locked}
                    onChange={(e) => {
                      const next = [...outputLines];
                      next[idx] = { ...ln, kg: e.target.value };
                      setOutputLines(next);
                    }}
                  />
                )}
              </FormField>
              <div className="flex items-end pb-1">
                <IconButton
                  label="Remove line"
                  size="sm"
                  variant="outline"
                  disabled={locked || outputLines.length <= 1}
                  onClick={() => setOutputLines(outputLines.filter((row) => row.key !== ln.key))}
                >
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>
            </div>
            );
          })}
        </div>
        {locked ? null : (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setOutputLines([...outputLines, emptyOutputLine()])}
          >
            Add line
          </Button>
        )}
      </section>

      <section className="rounded-2xl border border-primary-200/70 bg-primary-50/40 px-4 py-3 dark:border-primary-800/40 dark:bg-primary-950/25">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Result</p>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          <div className="flex justify-between gap-3 text-sm">
            <dt className="text-ink-muted">Input total</dt>
            <dd className="v2-mono font-semibold text-ink">{formatInr(inputTotal)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-sm">
            <dt className="text-ink-muted">Rejection total</dt>
            <dd className="v2-mono font-semibold text-ink">{formatInr(rejectionTotal)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-sm">
            <dt className="text-ink-muted">Net cost (input − rejection)</dt>
            <dd className="v2-mono font-semibold text-ink">{formatInr(netCost)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-sm">
            <dt className="text-ink-muted">Salable output kg</dt>
            <dd className="v2-mono font-semibold text-ink">{formatQtyKg(outputKgTotal)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-base font-semibold text-ink">
          Break-even / kg:{" "}
          {showStoredOnly ? (
            <span className="v2-mono">{formatInr(job.break_even_per_kg ?? 0)}</span>
          ) : breakEven == null ? (
            <span className="text-ink-muted">— (salable output kg is 0)</span>
          ) : (
            <span className="v2-mono">{formatInr(breakEven)}</span>
          )}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          (Input amounts − Salable rejection amounts) ÷ Salable output kg · Save to put this on the snapshot
        </p>
      </section>
    </Modal>
  );
}
