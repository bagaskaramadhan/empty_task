
import sqlite3
from contextlib import closing
from argon2 import PasswordHasher
from argon2.exceptions import (
    VerifyMismatchError,
    VerificationError,
    InvalidHashError
)

DB_NAME = "app.db"

ph = PasswordHasher()


def get_user(username, password):
    try:
        with closing(sqlite3.connect(DB_NAME)) as db:
            db.row_factory = sqlite3.Row

            user = db.execute(
                """
                SELECT id, username, password, role
                FROM users
                WHERE username = ?
                """,
                (username,)
            ).fetchone()

            if user is None:
                return None

            try:
                ph.verify(user["password"], password)
                return dict(user)

            except VerifyMismatchError:
                return None

            except (VerificationError, InvalidHashError):
                return None

    except sqlite3.Error as error:
        print(f"Database error: {error}")
        return None


def create_user(username, password, role="user"):
    if not username or not password:
        return {
            "success": False,
            "message": "Username dan password wajib diisi"
        }

    password_hash = ph.hash(password)

    try:
        with closing(sqlite3.connect(DB_NAME)) as db:

            with db:
                db.execute(
                    """
                    INSERT INTO users (username, password, role)
                    VALUES (?, ?, ?)
                    """,
                    (username, password_hash, role)
                )

        return {
            "success": True,
            "message": "User berhasil dibuat"
        }

    except sqlite3.IntegrityError:
        return {
            "success": False,
            "message": "Username sudah digunakan"
        }

    except sqlite3.Error as error:
        print(f"Database error: {error}")

        return {
            "success": False,
            "message": "Gagal membuat user"
        }



result = create_user("bagas", "Bagas12345")

print(result)

user = get_user("bagas", "Bagas12345")

if user:
    print("Login berhasil:", user["username"])
else:
    print("Username atau password salah")
