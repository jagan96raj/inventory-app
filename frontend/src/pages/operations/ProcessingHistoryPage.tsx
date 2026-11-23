import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Cog } from "lucide-react";
import {
  api,
  DEFAULT_PAGE_LIMIT,
  idempotencyVoidAuthHeaders,
  newIdempotencyKey,
  type PageOut,
  type ProcessingJobListItem,
} from "../../api/client";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Banner from "../../components/ui/Banner";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PaginationBar from "../../components/ui/PaginationBar";
import LoadingLine from "../../components/ui/LoadingLine";
import VoidConfirmDialog from "../../components/ui/VoidConfirmDialog";
import { cn } from "../../lib/cn";
import { formatDateTime, formatQtyKg } from "../../lib/format";
import { totalOutputKg } from "../../lib/processingSummary";
const LIST_TH =
  "border-b border-line bg-surface-muted/70 px-5 py-3.5 text-left text-base font-semibold uppercase tracking-wide text-ink-muted";
const LIST_TD = "border-b border-line/70 px-5 py-4 align-middle text-base text-ink";

export default function ProcessingHistoryPage() {
  const [rows, setRows] = useState<ProcessingJobListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [reinstateJob, setReinstateJob] = useState<ProcessingJobListItem | null>(null);
  const [reinstateError, setReinstateError] = useState("");
  const limit = DEFAULT_PAGE_LIMIT;

  const load = useCallback(() => {
    setLoading(true);
    api
      .get<PageOut<ProcessingJobListItem>>(
        `/api/operations/processing?status=completed&limit=${limit}&offset=${offset}`
      )
      .then((page) => {
        setRows(page.items);
        setTotal(page.total);
      })
      .catch(() => {
        setRows([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [limit, offset]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmReinstate = async (authorizationPassword: string) => {
    if (!reinstateJob) return;
    setReinstateError("");
    try {
      await api.post(
        `/api/operations/processing/${reinstateJob.id}/reinstate`,
        {},
        { headers: idempotencyVoidAuthHeaders(newIdempotencyKey(), authorizationPassword) }
      );
      setReinstateJob(null);
      setNotice("Job reinstated as an active open job. Batches and stock were not changed.");
      load();
    } catch (e) {
      setReinstateError(e instanceof Error ? e.message : "Could not reinstate this job");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="History"
        title="Processing history"
        subtitle="Completed jobs — newest first. Open a job to review batches, summary, and mass balance."
        actions={
          <Link to="/operations/processing">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to open jobs
            </Button>
          </Link>
        }
      />

      <Card>
        <CardHeader
          title="Completed jobs"
        subtitle={`${total} completed job${total === 1 ? "" : "s"}`}
      />
      {notice ? (
        <Banner tone="success" className="mb-4" onClose={() => setNotice("")}>
          {notice}
        </Banner>
      ) : null}
        <CardBody>
          {loading ? (
            <LoadingLine />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<Cog className="h-8 w-8" />}
              title="No completed jobs yet"
              description="Finish an open processing job to see it here."
              action={
                <Link to="/operations/processing">
                  <Button variant="secondary">Open jobs</Button>
                </Link>
              }
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="v2-data-table w-full min-w-[56rem] table-fixed text-base">
                  <caption className="sr-only">Completed processing jobs</caption>
                  <colgroup>
                    <col className="w-[16%]" />
                    <col className="w-[12%]" />
                    <col className="w-[16%]" />
                    <col className="w-[16%]" />
                    <col className="w-[8%]" />
                    <col className="w-[12%]" />
                    <col className="w-[20%]" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th scope="col" className={LIST_TH}>
                        Product
                      </th>
                      <th scope="col" className={LIST_TH}>
                        Brand
                      </th>
                      <th scope="col" className={LIST_TH}>
                        Opened
                      </th>
                      <th scope="col" className={LIST_TH}>
                        Completed
                      </th>
                      <th scope="col" className={cn(LIST_TH, "text-right")}>
                        Batches
                      </th>
                      <th scope="col" className={cn(LIST_TH, "whitespace-nowrap text-right")}>
                        Output kg
                      </th>
                      <th scope="col" className={cn(LIST_TH, "whitespace-nowrap text-right")}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((j) => {
                      const outputKg = j.summary ? totalOutputKg(j.summary) : 0;
                      return (
                        <tr
                          key={j.id}
                          className="border-l-4 border-l-emerald-500 bg-emerald-50/35 dark:bg-emerald-950/20 [&>td]:bg-emerald-50/35 dark:[&>td]:bg-emerald-950/20"
                        >
                          <td className={cn(LIST_TD, "truncate font-semibold text-ink")} title={j.input_product_name ?? undefined}>
                            {j.input_product_name ?? `#${j.input_product_id}`}
                          </td>
                          <td className={cn(LIST_TD, "truncate")} title={j.input_brand_name ?? undefined}>
                            {j.input_brand_name ?? `#${j.input_brand_id}`}
                          </td>
                          <td className={cn(LIST_TD, "whitespace-nowrap v2-mono text-sm text-ink-muted")}>
                            {formatDateTime(j.opened_at)}
                          </td>
                          <td className={cn(LIST_TD, "whitespace-nowrap v2-mono text-sm text-ink-muted")}>
                            {j.completed_at ? formatDateTime(j.completed_at) : "—"}
                          </td>
                          <td className={cn(LIST_TD, "v2-mono whitespace-nowrap text-right tabular-nums")}>
                            {j.summary?.batch_count ?? 0}
                          </td>
                          <td
                            className={cn(
                              LIST_TD,
                              "v2-mono whitespace-nowrap overflow-hidden text-right font-semibold tabular-nums"
                            )}
                            title={formatQtyKg(outputKg)}
                          >
                            {formatQtyKg(outputKg)}
                          </td>
                          <td className={cn(LIST_TD, "whitespace-nowrap overflow-visible text-right")}>
                            <div className="flex flex-nowrap items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 shrink-0 rounded-full px-3 text-xs"
                                onClick={() => {
                                  setReinstateError("");
                                  setReinstateJob(j);
                                }}
                              >
                                Reinstate
                              </Button>
                              <Link
                                to={`/operations/processing/${j.id}?from=history`}
                                className="shrink-0"
                              >
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="h-8 rounded-full px-3 text-xs"
                                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                                >
                                  View
                                </Button>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 md:hidden">
                {rows.map((j) => {
                  const outputKg = j.summary ? totalOutputKg(j.summary) : 0;
                  return (
                    <div
                      key={j.id}
                      className="rounded-2xl border border-emerald-200/70 border-l-4 border-l-emerald-500 bg-emerald-50/50 p-4 dark:border-emerald-800/50 dark:bg-emerald-950/30"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-lg font-bold text-ink">
                            {j.input_product_name ?? `#${j.input_product_id}`}
                          </p>
                          <p className="mt-0.5 text-base text-ink-muted">
                            {j.input_brand_name ?? `#${j.input_brand_id}`}
                          </p>
                          <p className="mt-2 v2-mono text-sm text-ink-muted">
                            Completed {j.completed_at ? formatDateTime(j.completed_at) : "—"}
                          </p>
                          <p className="mt-1 text-sm text-ink-muted">
                            {j.summary?.batch_count ?? 0} batch
                            {(j.summary?.batch_count ?? 0) === 1 ? "" : "es"} · {formatQtyKg(outputKg)} output
                          </p>
                        </div>
                        <Badge tone="success">Completed</Badge>
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-w-0 flex-1 rounded-full"
                          onClick={() => {
                            setReinstateError("");
                            setReinstateJob(j);
                          }}
                        >
                          Reinstate
                        </Button>
                        <Link
                          to={`/operations/processing/${j.id}?from=history`}
                          className="min-w-0 flex-1"
                        >
                          <Button
                            size="sm"
                            className="w-full rounded-full"
                            rightIcon={<ArrowRight className="h-4 w-4" />}
                          >
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              <PaginationBar total={total} limit={limit} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardBody>
      </Card>

      <VoidConfirmDialog
        open={reinstateJob != null}
        onClose={() => {
          setReinstateError("");
          setReinstateJob(null);
        }}
        onConfirm={confirmReinstate}
        title="Reinstate this processing job?"
        description="Sets the job back to an active open job. Batches stay. Stock, output, waste, and balance return are not reversed."
        confirmLabel="Reinstate"
        cancelLabel="Cancel"
        authError={reinstateError || undefined}
      />
    </>
  );
}
