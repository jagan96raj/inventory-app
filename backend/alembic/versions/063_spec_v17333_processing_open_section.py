"""Spec v17.3.33 — open processing jobs can be labeled inactive.

Revision ID: 063_spec_v17333_open_section
Revises: 062_spec_v17322_company_notes
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "063_spec_v17333_open_section"
down_revision: Union[str, None] = "062_spec_v17322_company_notes"
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "processing_jobs",
        sa.Column(
            "is_open_inactive",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )


def downgrade() -> None:
    op.drop_column("processing_jobs", "is_open_inactive")
