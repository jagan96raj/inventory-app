"""Spec v17.3.35 — persist last break-even ₹/kg on processing jobs.

Revision ID: 064_spec_v17335_break_even
Revises: 063_spec_v17333_open_section
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "064_spec_v17335_break_even"
down_revision: Union[str, None] = "063_spec_v17333_open_section"
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "processing_jobs",
        sa.Column("break_even_per_kg", sa.Numeric(14, 4), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("processing_jobs", "break_even_per_kg")
