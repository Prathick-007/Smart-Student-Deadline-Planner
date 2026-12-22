
from datetime import date


def calculate_analytics(tasks):
    total_tasks = len(tasks)

    completed_tasks = [
        task for task in tasks
        if task.is_completed
    ]

    pending_tasks = [
        task for task in tasks
        if not task.is_completed
    ]

    overdue_tasks = [
        task for task in pending_tasks
        if task.deadline < date.today()
    ]

    total_hours = sum(
        task.estimated_hours for task in pending_tasks
    )

    completion_percentage = (
        (len(completed_tasks) / total_tasks) * 100
        if total_tasks > 0 else 0
    )

    return {
        "total_tasks": total_tasks,
        "completed_tasks": len(completed_tasks),
        "pending_tasks": len(pending_tasks),
        "overdue_tasks": len(overdue_tasks),
        "total_pending_hours": round(total_hours, 2),
        "completion_percentage": round(completion_percentage, 2)
    }
