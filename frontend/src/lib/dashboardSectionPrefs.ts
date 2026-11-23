/** Spec v17.3.35 — remember which dashboard sections are collapsed. */

export type DashboardSectionId =
  | "this_month"
  | "money_now"
  | "fy_money"
  | "fy_kg"
  | "fy_compare"
  | "product_breakdown"
  | "top_parties"
  | "by_location"
  | "job_work";

const KEY = "v17.dashboard.collapsedSections";

export function readCollapsedDashboardSections(): Set<DashboardSectionId> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is DashboardSectionId => typeof x === "string") as DashboardSectionId[]);
  } catch {
    return new Set();
  }
}

export function writeCollapsedDashboardSections(ids: Set<DashboardSectionId>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch {
    /* ignore */
  }
}
