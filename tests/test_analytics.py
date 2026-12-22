
from datetime import date, timedelta
from types import SimpleNamespace

from app.services.analytics import calculate_analytics


def test_calculate_analytics():
    tasks = [
        SimpleNamespace(
            id=1,
            deadline=date.today() + timedelta(days=5),
            estimated_hours=3,
            is_completed=True
        ),
        SimpleNamespace(
            id=2,
            deadline=date.today() + timedelta(days=2),
            estimated_hours=2,
            is_completed=False
        ),
        SimpleNamespace(
            id=3,
            deadline=date.today() - timedelta(days=1),
            estimated_hours=4,
            is_completed=False
        )
    ]

    result = calculate_analytics(tasks)

    assert result["total_tasks"] == 3
    assert result["completed_tasks"] == 1
    assert result["pending_tasks"] == 2
    assert result["overdue_tasks"] == 1
    assert result["total_pending_hours"] == 6
    assert result["completion_percentage"] == 33.33


def test_empty_task_list():
    result = calculate_analytics([])

    assert result["total_tasks"] == 0
    assert result["completion_percentage"] == 0
