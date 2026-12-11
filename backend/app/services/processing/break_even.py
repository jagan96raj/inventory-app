"""Break-even worksheet math. Does not touch stock or batches."""

from decimal import Decimal, ROUND_HALF_UP

KG_Q = Decimal("0.001")
PRICE_Q = Decimal("0.01")
PER_KG_Q = Decimal("0.0001")
MAX_LINES = 40


def _q(value: Decimal, quantum: Decimal) -> Decimal:
    return Decimal(value).quantize(quantum, rounding=ROUND_HALF_UP)


def _money_rows(lines: list[dict]) -> tuple[Decimal, list[dict]]:
    total = Decimal("0")
    kept: list[dict] = []
    for raw in lines:
        type_id = str(raw.get("type_id") or "").strip()
        kg = Decimal(str(raw.get("kg") or 0))
        price = Decimal(str(raw.get("price") or 0))
        if kg < 0 or price < 0:
            raise ValueError("Break-even kg and price cannot be negative")
        if not type_id or kg <= 0:
            continue
        kg_q = _q(kg, KG_Q)
        price_q = _q(price, PRICE_Q)
        total += kg_q * price_q
        kept.append({"type_id": type_id[:80], "kg": str(kg_q), "price": str(price_q)})
    return total, kept


def _output_rows(lines: list[dict]) -> tuple[Decimal, list[dict]]:
    total = Decimal("0")
    kept: list[dict] = []
    for raw in lines:
        type_id = str(raw.get("type_id") or "").strip()
        kg = Decimal(str(raw.get("kg") or 0))
        if kg < 0:
            raise ValueError("Break-even kg and price cannot be negative")
        if not type_id or kg <= 0:
            continue
        kg_q = _q(kg, KG_Q)
        total += kg_q
        kept.append({"type_id": type_id[:80], "kg": str(kg_q)})
    return total, kept


def build_worksheet(
    input_lines: list[dict],
    rejection_lines: list[dict],
    output_lines: list[dict],
) -> tuple[dict | None, Decimal | None]:
    """Return (worksheet or None, ₹/kg or None).

    (Input amounts − rejection amounts) / salable output kg.
    Empty rejection counts as ₹0. Zero salable kg stores the lines and a null ₹/kg.
    """
    if len(input_lines) > MAX_LINES or len(rejection_lines) > MAX_LINES or len(output_lines) > MAX_LINES:
        raise ValueError("Too many break-even lines")
    input_total, input_kept = _money_rows(input_lines)
    rejection_total, rejection_kept = _money_rows(rejection_lines)
    output_kg, output_kept = _output_rows(output_lines)
    if not input_kept and not rejection_kept and not output_kept:
        return None, None
    worksheet = {
        "input": input_kept,
        "rejection": rejection_kept,
        "output": output_kept,
    }
    if output_kg <= 0:
        return worksheet, None
    per_kg = _q((input_total - rejection_total) / output_kg, PER_KG_Q)
    return worksheet, per_kg
