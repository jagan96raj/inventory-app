"""Spec v17.3.33 — open-job label and reinstate do not touch stock or batches."""

import unittest
from datetime import datetime, timezone
from unittest.mock import MagicMock, patch

from app.models.entities import ProcessingJobStatus
from app.services.processing.batch import (
    REINSTATE_OPEN_EXISTS_MSG,
    reinstate_processing_job,
    set_open_job_inactive,
)


def _job(**overrides):
    job = MagicMock()
    job.id = 7
    job.status = ProcessingJobStatus.completed
    job.completed_at = datetime(2026, 10, 1, tzinfo=timezone.utc)
    job.is_open_inactive = True
    job.input_product_id = 3
    job.input_brand_id = 4
    job.company_id = 1
    job.batches = [MagicMock(id=11)]
    for key, value in overrides.items():
        setattr(job, key, value)
    return job


class ProcessingOpenSectionTests(unittest.TestCase):
    @patch("app.services.processing.batch._processing.load_processing_job")
    def test_inactive_label_only_on_open_job(self, load_job):
        job = _job(status=ProcessingJobStatus.open, is_open_inactive=False, completed_at=None)
        load_job.return_value = job
        db = MagicMock()

        set_open_job_inactive(db, job.id, company_id=1, inactive=True)

        self.assertTrue(job.is_open_inactive)
        self.assertEqual(job.status, ProcessingJobStatus.open)
        self.assertIsNone(job.completed_at)
        db.commit.assert_called_once()

    @patch("app.services.processing.batch._processing.load_processing_job")
    def test_inactive_label_rejects_completed_job(self, load_job):
        job = _job()
        load_job.return_value = job
        db = MagicMock()

        with self.assertRaises(ValueError):
            set_open_job_inactive(db, job.id, company_id=1, inactive=True)

        self.assertTrue(job.is_open_inactive)
        db.commit.assert_not_called()


class ProcessingReinstateTests(unittest.TestCase):
    @patch("app.services.processing.batch._processing.load_processing_job")
    def test_reinstate_reopens_without_touching_batches(self, load_job):
        job = _job()
        batches = job.batches
        load_job.return_value = job
        db = MagicMock()
        db.scalar.return_value = None

        reinstate_processing_job(db, job.id, company_id=1)

        self.assertEqual(job.status, ProcessingJobStatus.open)
        self.assertIsNone(job.completed_at)
        self.assertFalse(job.is_open_inactive)
        self.assertIs(job.batches, batches)
        db.commit.assert_called_once()

    @patch("app.services.processing.batch._processing.load_processing_job")
    def test_reinstate_blocked_when_another_open_job_exists(self, load_job):
        job = _job()
        load_job.return_value = job
        db = MagicMock()
        db.scalar.return_value = 99

        with self.assertRaises(ValueError) as raised:
            reinstate_processing_job(db, job.id, company_id=1)

        self.assertIn(REINSTATE_OPEN_EXISTS_MSG, str(raised.exception))
        self.assertEqual(job.status, ProcessingJobStatus.completed)
        self.assertIsNotNone(job.completed_at)
        db.commit.assert_not_called()


if __name__ == "__main__":
    unittest.main()
