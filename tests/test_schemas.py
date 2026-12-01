
import sys
from datetime import date
from pathlib import Path

PROJECT_ROOT = str(Path(__file__).resolve().parents[1])
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.Data.schemas import (
    AnnouncementCreate,
    VolunteerApplicationCreate,
)


def test_optional_date_fields_parse_dates():
    expected_date = date(2026, 11, 27)

    assert VolunteerApplicationCreate(date=expected_date.isoformat()).date == expected_date
    assert AnnouncementCreate(event_date=expected_date.isoformat()).event_date == expected_date
