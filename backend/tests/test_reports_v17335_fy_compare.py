"""Spec v17.3.35 — year-wise FY compare returns current + previous totals."""

import unittest
from decimal import Decimal
from unittest.mock import MagicMock, patch

from app.services import reports


class FiscalYearCompareTests(unittest.TestCase):
    @patch("app.services.reports.get_fiscal_year_summary")
    def test_compare_newest_first_without_months_payload(self, fy_summary):
        fy_summary.side_effect = lambda _db, start, _company_id=1, include_months=True: {
            "start_year": start,
            "end_year": start + 1,
            "label": f"FY {start}-{(start + 1) % 100:02d}",
            "sales": {
                "bill_amount": Decimal(str(1000 * (start - 2020))),
                "qty_ordered_kg": Decimal(str(10 * (start - 2020))),
                "bill_count": 1,
                "bags_ordered": 1,
            },
            "purchase": {
                "bill_amount": Decimal("100"),
                "qty_ordered_kg": Decimal("5"),
                "bill_count": 1,
                "bags_ordered": 1,
            },
            "gross_profit": Decimal("50"),
            "net_profit": Decimal("40"),
            "months": [{"year": start, "month": 4}] if include_months else [],
        }

        out = reports.get_fiscal_year_compare(MagicMock(), 2025, years=3)
        self.assertEqual(len(out["years"]), 3)
        self.assertEqual(out["years"][0]["start_year"], 2025)
        self.assertEqual(out["years"][1]["start_year"], 2024)
        self.assertEqual(out["years"][2]["start_year"], 2023)
        self.assertEqual(out["years"][0]["sales_amount"], Decimal("5000"))
        for call in fy_summary.call_args_list:
            self.assertFalse(call.kwargs.get("include_months", True))


if __name__ == "__main__":
    unittest.main()
