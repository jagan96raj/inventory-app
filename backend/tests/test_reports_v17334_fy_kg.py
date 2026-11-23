"""Spec v17.3.34 — fiscal year month rows include sales/purchase ordered kg."""

import unittest
from decimal import Decimal
from unittest.mock import MagicMock, patch

from app.services import reports


class FiscalYearKgMonthTests(unittest.TestCase):
    @patch("app.services.reports._profit_from_parts", return_value=(Decimal("0"), Decimal("0")))
    @patch("app.services.reports._range_expense_breakdown", return_value=(Decimal("0"), Decimal("0")))
    @patch("app.services.reports._month_expense_breakdown", return_value=(Decimal("0"), Decimal("0")))
    @patch("app.services.reports._range_bill_totals")
    @patch("app.services.reports._month_bill_totals")
    def test_fy_months_include_ordered_kg(
        self,
        month_totals,
        range_totals,
        _month_expense,
        _range_expense,
        _profit,
    ):
        range_totals.return_value = {
            "bill_amount": Decimal("0"),
            "bill_count": 0,
            "qty_ordered_kg": Decimal("0"),
            "bags_ordered": 0,
        }

        def month_side_effect(_db, year, month, bill_type, _company_id=1):
            if year == 2025 and month == 5 and bill_type.value == "sales":
                return {
                    "bill_amount": Decimal("1000"),
                    "bill_count": 1,
                    "qty_ordered_kg": Decimal("250.000"),
                    "bags_ordered": 5,
                }
            if year == 2025 and month == 5 and bill_type.value == "purchase":
                return {
                    "bill_amount": Decimal("400"),
                    "bill_count": 1,
                    "qty_ordered_kg": Decimal("80.000"),
                    "bags_ordered": 2,
                }
            return {
                "bill_amount": Decimal("0"),
                "bill_count": 0,
                "qty_ordered_kg": Decimal("0"),
                "bags_ordered": 0,
            }

        month_totals.side_effect = month_side_effect
        fy = reports.get_fiscal_year_summary(MagicMock(), 2025)
        may = next(r for r in fy["months"] if r["year"] == 2025 and r["month"] == 5)
        self.assertEqual(may["sales_qty_ordered_kg"], Decimal("250.000"))
        self.assertEqual(may["purchase_qty_ordered_kg"], Decimal("80.000"))
        self.assertIn("sales_qty_ordered_kg", fy["months"][0])
        self.assertIn("purchase_qty_ordered_kg", fy["months"][0])


if __name__ == "__main__":
    unittest.main()
