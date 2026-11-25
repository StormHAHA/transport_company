import pytest

import config
from errors import AppError
from security import check_password, current_user, hash_password, issue_token


def test_password_hash():
    h = hash_password("secret1")
    assert h.startswith("$2b$") and check_password("secret1", h) and not check_password("other", h)


def test_token(monkeypatch):
    monkeypatch.setattr(config, "JWT_SECRET", "test-secret-of-at-least-32-bytes-long")
    user = current_user("Bearer " + issue_token(7, "ivanov", 1))
    assert (user.id, user.login, user.role_id) == (7, "ivanov", 1)
    for header in (None, "abc", "Bearer abc", "Bearer " + issue_token(7, "ivanov", 1) + "x"):
        with pytest.raises(AppError) as e:
            current_user(header)
        assert e.value.status == 401
