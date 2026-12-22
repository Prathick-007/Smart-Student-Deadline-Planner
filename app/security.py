
import os
from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

# Password hashing configuration
password_hash = PasswordHash.recommended()

# Render sets RENDER=true on every deployed service.
_ON_RENDER = os.getenv("RENDER", "").strip().lower() == "true"

_DEV_SECRET_KEY = "change-this-development-secret-key-before-deployment-2026"
SECRET_KEY = os.getenv("SECRET_KEY", "").strip()

if not SECRET_KEY:
    if _ON_RENDER:
        raise RuntimeError(
            "Set the SECRET_KEY environment variable on Render "
            "before starting the application."
        )
    SECRET_KEY = _DEV_SECRET_KEY


def _env_flag(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


# Login cookies must be Secure on Render's HTTPS URL.
# Local http://127.0.0.1 keeps them unsecured unless COOKIE_SECURE is set.
COOKIE_SECURE = _env_flag("COOKIE_SECURE", _ON_RENDER)

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


def hash_password(password: str) -> str:
    """Convert a plain password into a secure hash."""
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check whether the entered password matches the stored hash."""
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(user_id: int) -> str:
    """Create a signed login token for a student."""
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expires_at
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def verify_access_token(token: str):
    """Verify a login token and return its student ID."""
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            return None

        return int(user_id)

    except (jwt.InvalidTokenError, ValueError, TypeError):
        return None
