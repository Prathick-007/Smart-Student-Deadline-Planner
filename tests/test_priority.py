
from datetime import date, timedelta
from types import SimpleNamespace

from app.services.priority import calculate_priority


def test_urgent_task_has_high_priority():
    task = SimpleNamespace(
        deadline=date.today(),
        difficulty="Hard",
        estimated_hours=5
    )

    score = calculate_priority(task)

    assert score == 85


def test_easy_task_with_far_deadline():
    task = SimpleNamespace(
        deadline=date.today() + timedelta(days=30),
        difficulty="Easy",
        estimated_hours=1
    )

    score = calculate_priority(task)

    assert score == 24
