"""
Database connection and session management.
"""
from contextlib import contextmanager
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from app.config import settings
from app.models import Base


# Create SQLite engine
# Handle both sqlite:/// and sqlite:///./ formats
sqlite_url = settings.sqlite_url
if sqlite_url.startswith("sqlite:///"):
    # Remove the leading sqlite:/// and ensure ./ prefix for relative path
    db_path = sqlite_url.replace("sqlite:///", "")
    if not db_path.startswith("./") and not db_path.startswith("/"):
        sqlite_url = f"sqlite:///./{db_path}"

engine = create_engine(
    sqlite_url,
    connect_args={"check_same_thread": False},
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)


@contextmanager
def get_db_session():
    """Context manager for database sessions."""
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def get_db():
    """Dependency for FastAPI routes."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
