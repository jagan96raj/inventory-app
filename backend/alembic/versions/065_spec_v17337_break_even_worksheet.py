"""Spec v17.3.37 — persist break-even worksheet lines on processing jobs.

Revision ID: 065_spec_v17337_break_even_ws
Revises: 064_spec_v17335_break_even
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "065_spec_v17337_break_even_ws"
down_revision: Union[str, None] = "064_spec_v17335_break_even"
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "processing_jobs",
        sa.Column("break_even_worksheet", sa.JSON(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("processing_jobs", "break_even_worksheet")
