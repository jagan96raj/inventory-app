import type { BillListItem, BillsPage } from "../api/client";
import type { DeliveryStatusFilter, PaymentStatusFilter } from "./statusLabels";

export type BillsListPlace = {
  offset: number;
  scrollY: number;
  billId: number | null;
  paymentStatus: PaymentStatusFilter;
  deliveryStatus: DeliveryStatusFilter;
  search: string;
  dateFrom: string;
  dateTo: string;
  productId: number | null;
  /** True after edit, pay, or void so the list reloads without jumping to page 1. */
  refresh: boolean;
  rows: BillListItem[];
  total: number;
  summary: BillsPage["summary"] | null;
};

function key(billType: "sales" | "purchase") {
  return `v17.billsList.place.${billType}`;
}

export function readBillsListPlace(billType: "sales" | "purchase"): BillsListPlace | null {
  try {
    const raw = sessionStorage.getItem(key(billType));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BillsListPlace;
    if (!parsed || !Array.isArray(parsed.rows)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeBillsListPlace(billType: "sales" | "purchase", place: BillsListPlace) {
  try {
    sessionStorage.setItem(key(billType), JSON.stringify(place));
  } catch {
    // Ignore quota errors; the list still works, it just will not restore place.
  }
}

/** Next visit to the list should refetch, keeping page, filters, and scroll. */
export function markBillsListStale(billType: "sales" | "purchase") {
  const place = readBillsListPlace(billType);
  if (!place) return;
  writeBillsListPlace(billType, { ...place, refresh: true });
}
