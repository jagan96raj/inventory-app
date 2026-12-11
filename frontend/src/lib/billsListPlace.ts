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
  /**
   * True after a successful list fetch, including a real empty result.
   * An unloaded empty write (rows still []) must not replace a page that has bills.
   */
  loaded: boolean;
  rows: BillListItem[];
  total: number;
  summary: BillsPage["summary"] | null;
};

function key(billType: "sales" | "purchase") {
  return `v17.billsList.place.${billType}`;
}

function readStored(billType: "sales" | "purchase"): BillsListPlace | null {
  try {
    const raw = sessionStorage.getItem(key(billType));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BillsListPlace;
    if (!parsed || !Array.isArray(parsed.rows)) return null;
    const offset = Number(parsed.offset);
    const rows = parsed.rows;
    return {
      ...parsed,
      offset: Number.isFinite(offset) && offset > 0 ? Math.floor(offset) : 0,
      scrollY: Number(parsed.scrollY) || 0,
      billId: parsed.billId ?? null,
      refresh: parsed.refresh === true,
      loaded: parsed.loaded === true || rows.length > 0,
      rows,
      total: Number(parsed.total) || 0,
      summary: parsed.summary ?? null,
    };
  } catch {
    return null;
  }
}

/** Saved page has rows and is not waiting on an edit, pay, or void refresh. */
export function billsListPlaceSkipsFetch(place: BillsListPlace | null): boolean {
  return !!place && place.rows.length > 0 && !place.refresh;
}

/**
 * A place is usable when it has rows, a real offset, or a confirmed empty fetch.
 * An unloaded `rows: []` write at offset 0 is ignored so the next visit hits the API.
 */
export function readBillsListPlace(billType: "sales" | "purchase"): BillsListPlace | null {
  const place = readStored(billType);
  if (!place) return null;
  if (place.rows.length > 0) return place;
  if (place.loaded || place.offset > 0) return place;
  return null;
}

export function writeBillsListPlace(billType: "sales" | "purchase", place: BillsListPlace) {
  try {
    const existing = readStored(billType);
    const rows = Array.isArray(place.rows) ? place.rows : [];
    const loaded = place.loaded === true || rows.length > 0;
    const confirmedEmpty = place.loaded === true && rows.length === 0;
    if (rows.length === 0 && !loaded) return;
    if (rows.length === 0 && (existing?.rows.length ?? 0) > 0 && !confirmedEmpty) return;
    sessionStorage.setItem(
      key(billType),
      JSON.stringify({
        ...place,
        rows,
        loaded,
      })
    );
  } catch {
    // Ignore quota errors; the list still works, it just will not restore place.
  }
}

/** Next visit to the list should refetch, keeping page, filters, and scroll. */
export function markBillsListStale(billType: "sales" | "purchase") {
  const place = readStored(billType);
  if (!place) return;
  writeBillsListPlace(billType, {
    ...place,
    refresh: true,
    loaded: place.loaded || place.rows.length > 0,
  });
}
