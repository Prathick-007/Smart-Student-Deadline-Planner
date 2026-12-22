
from datetime import date

from app.services.priority import calculate_priority


def get_pending_tasks(tasks):
    """Return unfinished tasks, ordered by priority."""
    pending_tasks = [
        task for task in tasks
        if not task.is_completed
    ]

    pending_tasks.sort(
        key=calculate_priority,
        reverse=True
    )

    return pending_tasks


def generate_schedule(tasks, available_hours):
    pending_tasks = get_pending_tasks(tasks)

    schedule = []
    remaining_hours = available_hours

    for task in pending_tasks:
        if remaining_hours <= 0:
            break

        allocated_hours = min(
            task.estimated_hours,
            remaining_hours
        )

        is_overdue = task.deadline < date.today()

        schedule.append({
            "task_id": task.id,
            "title": task.title,
            "subject": task.subject,
            "allocated_hours": allocated_hours,
            "priority_score": calculate_priority(task),
            "is_overdue": is_overdue,
            "status": "Rescheduled" if is_overdue else "Pending"
        })

        remaining_hours -= allocated_hours

    return {
        "available_hours": available_hours,
        "scheduled_hours": available_hours - remaining_hours,
        "remaining_hours": remaining_hours,
        "rescheduled_task_count": sum(
            1 for task in schedule
            if task["status"] == "Rescheduled"
        ),
        "schedule": schedule
    }
