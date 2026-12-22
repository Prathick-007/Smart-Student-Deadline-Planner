
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import DATABASE_URL

connect_args = (
    {"check_same_thread": False}
    if DATABASE_URL.startswith("sqlite")
    else {}
)

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def create_database():
    # Import models so SQLAlchemy knows about User and Task.
    from app import models

    Base.metadata.create_all(bind=engine)

    # Safely add owner_id to an existing tasks table.
    inspector = inspect(engine)

    if "tasks" in inspector.get_table_names():
        columns = [
            column["name"]
            for column in inspector.get_columns("tasks")
        ]

        if "owner_id" not in columns:
            with engine.begin() as connection:
                connection.execute(
                    text(
                        "ALTER TABLE tasks "
                        "ADD COLUMN owner_id INTEGER REFERENCES users(id)"
                    )
                )
