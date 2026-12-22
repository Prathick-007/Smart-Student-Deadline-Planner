
from datetime import date


def calculate_priority(task):
    today = date.today()

    days_left = (task.deadline - today).days

    # Deadline score
    if days_left < 0:
        deadline_score = 100
    elif days_left == 0:
        deadline_score = 90
    elif days_left <= 2:
        deadline_score = 80
    elif days_left <= 5:
        deadline_score = 60
    elif days_left <= 10:
        deadline_score = 40
    else:
        deadline_score = 20

    # Difficulty score
    difficulty_scores = {
        "Easy": 20,
        "Medium": 50,
        "Hard": 80
    }

    difficulty_score = difficulty_scores.get(
        task.difficulty.capitalize(), 50
    )

    # Duration score
    if task.estimated_hours >= 5:
        duration_score = 80
    elif task.estimated_hours >= 3:
        duration_score = 60
    elif task.estimated_hours >= 1:
        duration_score = 40
    else:
        duration_score = 20

    # Final priority score
    priority_score = (
        deadline_score * 0.5
        + difficulty_score * 0.3
        + duration_score * 0.2
    )

    return round(priority_score, 2)
