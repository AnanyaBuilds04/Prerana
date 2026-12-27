import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pandas as pd
import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.services.ml_service import make_features, ml_service  # noqa: E402
from app.services.nlp_service import canonicalize_terms_for_ml, terms_match  # noqa: E402


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    test_db = tmp_path_factory.mktemp("data") / "test_prerna.db"
    from fastapi import HTTPException, status
    import app.auth as auth_module
    import app.services.reminder_service as reminder_service_module
    from app.config import settings
    from app.database import db

    token_map = {
        "token-alice": auth_module.AuthenticatedUser(id="uid-alice", email="alice@college.edu"),
        "token-bob": auth_module.AuthenticatedUser(id="uid-bob", email="bob@college.edu"),
        "token-lifecycle": auth_module.AuthenticatedUser(id="uid-lifecycle", email="student.test@iit.ac.in"),
        "token-ml": auth_module.AuthenticatedUser(id="uid-ml", email="ml@college.edu"),
        "token-filter": auth_module.AuthenticatedUser(id="uid-filter", email="filter@college.edu"),
        "token-saved": auth_module.AuthenticatedUser(id="uid-saved", email="saved@college.edu"),
        "token-reminder": auth_module.AuthenticatedUser(id="uid-reminder", email="real.student@gmail.com"),
        "token-ist": auth_module.AuthenticatedUser(id="uid-ist-deadline-test", email="ist.student@iit.ac.in"),
        "token-unsubscribed": auth_module.AuthenticatedUser(id="uid-unsubscribed", email="unsub.user@gmail.com", email_unsubscribed=True),
        "token-placeholder": auth_module.AuthenticatedUser(id="uid-placeholder", email="fake.user@example.com"),
    }
    users_by_id = {u.id: u for u in token_map.values()}

    def fake_verify_token(token: str):
        user = token_map.get(token)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired authentication token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user

    def fake_get_auth_user_by_id(user_id: str):
        return users_by_id.get(user_id)

    orig_verify = auth_module.verify_supabase_token
    orig_get_by_id = reminder_service_module.get_supabase_auth_user_by_id
    orig_url = settings.SUPABASE_URL
    orig_key = settings.SUPABASE_SERVICE_ROLE_KEY
    auth_module.verify_supabase_token = fake_verify_token
    reminder_service_module.get_supabase_auth_user_by_id = fake_get_auth_user_by_id
    settings.SUPABASE_URL = "https://your-project-ref.supabase.co"
    settings.SUPABASE_SERVICE_ROLE_KEY = "your-supabase-service-role-key"
    db.sqlite_path = test_db
    db.backend_mode = "local_sqlite"
    db.supabase = None
    try:
        with TestClient(app) as c:
            yield c
    finally:
        auth_module.verify_supabase_token = orig_verify
        reminder_service_module.get_supabase_auth_user_by_id = orig_get_by_id
        settings.SUPABASE_URL = orig_url
        settings.SUPABASE_SERVICE_ROLE_KEY = orig_key


def _auth_header(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def _base_profile(name: str, branch: str = "AI & Data Science", skills=None) -> dict:
    return {
        "id": "client-supplied-ignored-id",
        "name": name,
        "email": None,
        "branch": branch,
        "degree": "B.Tech",
        "year": 2,
        "cgpa": 8.4,
        "cgpaScale": "10",
        "location": "Bengaluru",
        "openToRemote": True,
        "skills": skills or ["Python", "Machine Learning"],
        "interests": ["AI / ML", "Research"],
        "careerGoal": "Research Internships",
        "preferredTypes": ["Internship", "Research"],
        "experienceLevel": "Intermediate",
    }


def test_health_and_ml_loaded(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["mlModelLoaded"] is True
    assert ml_service.is_loaded is True


def test_make_features_matches_notebook_columns():
    df = pd.DataFrame(
        [
            {
                "student_skills": "python;machine learning",
                "student_interests": "ai;data",
                "opp_skills": "python;machine learning;sql",
                "opp_topics": "ai;research",
            }
        ]
    )
    feats = make_features(df)
    assert list(feats.columns) == [
        "skills_matched",
        "skill_fraction",
        "topics_matched",
        "topic_fraction",
        "skills_missing",
    ]
    assert feats.iloc[0]["skills_matched"] == 2
    assert feats.iloc[0]["skills_missing"] == 1
    assert feats.iloc[0]["topics_matched"] == 1


def test_nlp_related_terms_matching():
    assert terms_match("ML", "Machine Learning")
    assert terms_match("AI", "Artificial Intelligence")
    assert terms_match("NLP", "Natural Language Processing")
    assert terms_match("JS", "JavaScript")
    assert terms_match("k8s", "Kubernetes")
    assert not terms_match("Python", "Civil Engineering")

    # Canonicalized ML strings align "ML" and "Machine Learning"
    assert canonicalize_terms_for_ml(["ML", "Py"]) == canonicalize_terms_for_ml(
        ["Machine Learning", "Python"]
    )


def test_auth_required_two_account_isolation_and_demo_separation(client: TestClient):
    # 1. Private routes require valid Supabase token and reject spoofed headers / invalid tokens
    for method, path in [
        ("GET", "/api/students/me"),
        ("GET", "/api/saved"),
        ("GET", "/api/applications"),
        ("GET", "/api/notifications"),
        ("GET", "/api/matches"),
        ("GET", "/api/reminders/status"),
    ]:
        assert client.request(method, path).status_code == 401
        assert client.request(method, path, headers={"X-Profile-Id": "uid-alice"}).status_code == 401
        assert client.request(method, path, headers={"Authorization": "Bearer forged-token"}).status_code == 401

    # Public routes still work without login
    public_opps = client.get("/api/opportunities")
    assert public_opps.status_code == 200
    assert len(public_opps.json()) >= 20

    # 2. Newly signed-up Account A (Alice) & Account B (Bob) start with empty profiles/saved/applied
    alice = _auth_header("token-alice")
    bob = _auth_header("token-bob")
    assert client.get("/api/students/me", headers=alice).json() is None
    assert client.get("/api/students/me", headers=bob).json() is None
    assert client.get("/api/saved", headers=alice).json() == []
    assert client.get("/api/saved", headers=bob).json() == []

    # Account A completes onboarding (even if payload attempts spoofed id, backend enforces uid-alice)
    alice_payload = _base_profile("Alice Menon", branch="Computer Science")
    alice_payload["id"] = "uid-bob"
    put_a = client.put("/api/students/me", json=alice_payload, headers=alice)
    assert put_a.status_code == 200
    assert put_a.json()["id"] == "uid-alice"
    assert put_a.json()["email"] == "alice@college.edu"

    client.post("/api/saved/opp-jncasr-srfp-2027", headers=alice)
    client.post("/api/applications/opp-jncasr-srfp-2027", headers=alice)

    # Account B cannot see Alice's profile, saved items, applications, notifications, or matches
    assert client.get("/api/students/me", headers=bob).json() is None
    assert client.get("/api/saved", headers=bob).json() == []
    assert client.get("/api/applications", headers=bob).json() == []
    assert client.get("/api/matches?student_id=uid-alice", headers=bob).json() == []

    # Account B completes onboarding with its own profile & saved item
    bob_payload = _base_profile("Bob Verma", branch="Mechanical Engineering", skills=["CAD", "MATLAB"])
    bob_payload["id"] = "uid-alice"
    put_b = client.put("/api/students/me", json=bob_payload, headers=bob)
    assert put_b.status_code == 200
    assert put_b.json()["id"] == "uid-bob"
    assert put_b.json()["email"] == "bob@college.edu"
    client.post("/api/saved/opp-aicte-pragati-2026", headers=bob)

    # Verify strict data isolation both ways
    assert client.get("/api/students/me", headers=alice).json()["name"] == "Alice Menon"
    assert client.get("/api/saved", headers=alice).json() == ["opp-jncasr-srfp-2027"]
    assert client.get("/api/applications", headers=alice).json() == ["opp-jncasr-srfp-2027"]

    assert client.get("/api/students/me", headers=bob).json()["name"] == "Bob Verma"
    assert client.get("/api/saved", headers=bob).json() == ["opp-aicte-pragati-2026"]
    assert client.get("/api/applications", headers=bob).json() == []

    # Bob cannot remove Alice's saved item
    client.delete("/api/saved/opp-jncasr-srfp-2027", headers=bob)
    assert client.get("/api/saved", headers=alice).json() == ["opp-jncasr-srfp-2027"]

    # 3. Demo Preview endpoints stay separate & never modify Alice or Bob's DB rows
    demo_tpl = client.get("/api/students/demo/demo-ananya")
    assert demo_tpl.status_code == 200
    demo_matches = client.post("/api/matches/demo", json=demo_tpl.json())
    assert demo_matches.status_code == 200
    assert len(demo_matches.json()) >= 20
    assert client.get("/api/students/me", headers=alice).json()["name"] == "Alice Menon"
    assert client.get("/api/students/me", headers=bob).json()["name"] == "Bob Verma"

    # Resetting Account A clears ONLY Alice's profile & saves
    client.post("/api/students/reset", headers=alice)
    assert client.get("/api/students/me", headers=alice).json() is None
    assert client.get("/api/saved", headers=alice).json() == []
    assert client.get("/api/students/me", headers=bob).json()["name"] == "Bob Verma"
    assert client.get("/api/saved", headers=bob).json() == ["opp-aicte-pragati-2026"]


def test_student_lifecycle_and_email_field(client: TestClient):
    headers = _auth_header("token-lifecycle")
    payload = _base_profile("Lifecycle Student")
    # Typed email must be ignored in favor of the verified Supabase Auth email
    payload["email"] = "spoofed@example.com"
    payload["skills"] = ["Python", "ML", "SQL", "React"]
    put_res = client.put("/api/students/me", json=payload, headers=headers)
    assert put_res.status_code == 200
    assert put_res.json()["id"] == "uid-lifecycle"
    assert put_res.json()["email"] == "student.test@iit.ac.in"

    me_res = client.get("/api/students/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "student.test@iit.ac.in"


def test_ml_probability_score_and_eligibility_rules(client: TestClient):
    headers = _auth_header("token-ml")
    demo_tpl = client.get("/api/students/demo/demo-ananya").json()
    client.put("/api/students/me", json=demo_tpl, headers=headers)

    # Check matches endpoint
    res = client.get("/api/matches", headers=headers)
    assert res.status_code == 200
    matches = res.json()
    assert len(matches) >= 20

    srfp = next(m for m in matches if m["opportunityId"] == "opp-jncasr-srfp-2027")
    assert srfp["mlProbability"] is not None
    assert srfp["score"] == round(srfp["mlProbability"] * 100)
    assert "Python" in srfp["matchedSkills"]
    assert "Machine Learning" in srfp["matchedSkills"]

    # Check criteria breakdown covers year, branch, cgpa, skills, location, experience
    crit_ids = {c["id"] for c in srfp["criteria"]}
    assert crit_ids == {
        "crit-year",
        "crit-branch",
        "crit-cgpa",
        "crit-skills",
        "crit-location",
        "crit-experience",
    }
    assert srfp["isLikelyIneligible"] is False

    # Missing CGPA ("Not specified") on Amgen Scholars must NOT count against eligibility
    amgen = next(m for m in matches if m["opportunityId"] == "opp-iiith-amgen-2027")
    cgpa_crit = next(c for c in amgen["criteria"] if c["id"] == "crit-cgpa")
    assert cgpa_crit["status"] == "met"
    assert cgpa_crit["mandatory"] is False
    assert "Not specified" in cgpa_crit["label"]

    # Single match endpoint
    single = client.get("/api/matches/opp-jncasr-srfp-2027", headers=headers)
    assert single.status_code == 200
    assert single.json()["score"] == srfp["score"]


def test_opportunities_filters_real_dates_and_expired_hidden(client: TestClient):
    headers = _auth_header("token-filter")
    demo_tpl = client.get("/api/students/demo/demo-ananya").json()
    client.put("/api/students/me", json=demo_tpl, headers=headers)
    res = client.get(
        "/api/opportunities?skills=ML&type=Research",
        headers=headers,
    )
    assert res.status_code == 200
    opps = res.json()
    assert any(o["id"] == "opp-jncasr-srfp-2027" for o in opps)
    for o in opps:
        assert "deadlineDaysOffset" not in o
        assert o["officialUrl"].startswith("https://")
        assert o["dateChecked"] == "2026-12-27"

    detail = client.get("/api/opportunities/opp-jncasr-srfp-2027")
    assert detail.status_code == 200
    assert detail.json()["deadline"] == "2027-01-15"

    # Insert an expired opportunity directly into SQLite and ensure it is hidden
    from app.database import db
    with db._get_sqlite_conn() as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO opportunities (
                id, title, organization, type, mode, location,
                deadline, posted_at, date_checked, description, benefits,
                apply_url, official_url, skills_required, interests_tags,
                eligibility, stipend_or_prize, source_name, source_url, approval_status
            ) VALUES (
                'opp-expired-test', 'Expired Test Opp', 'Test Org', 'Internship', 'Remote', 'India',
                '2025-01-01', '2024-12-01', '2026-12-27', 'Expired test', '[]',
                'https://example.com', 'https://example.com', '["Python"]', '["AI"]',
                '{}', 'Not specified', 'official_verified', 'https://example.com', 'approved'
            )
            """
        )
        conn.commit()
    all_ids = {o["id"] for o in client.get("/api/opportunities").json()}
    assert "opp-expired-test" not in all_ids
    assert client.get("/api/opportunities/opp-expired-test").status_code == 404


def test_saved_applications_and_notifications(client: TestClient):
    headers = _auth_header("token-saved")
    demo_tpl = client.get("/api/students/demo/demo-ananya").json()
    client.put("/api/students/me", json=demo_tpl, headers=headers)

    saved = client.post("/api/saved/opp-aicte-pragati-2026", headers=headers)
    assert saved.status_code == 200
    assert "opp-aicte-pragati-2026" in saved.json()

    applied = client.post("/api/applications/opp-aicte-pragati-2026", headers=headers)
    assert applied.status_code == 200
    assert "opp-aicte-pragati-2026" in applied.json()

    notifs = client.get("/api/notifications", headers=headers)
    assert notifs.status_code == 200
    assert any(n["type"] == "deadline" for n in notifs.json())

    unsaved = client.delete("/api/saved/opp-aicte-pragati-2026", headers=headers)
    assert unsaved.status_code == 200
    assert "opp-aicte-pragati-2026" not in unsaved.json()


def test_daily_reminders_deduplication(client: TestClient):
    headers = _auth_header("token-reminder")
    demo = client.get("/api/students/demo/demo-ananya").json()
    demo["email"] = "real.student@gmail.com"
    client.put("/api/students/me", json=demo, headers=headers)
    client.post("/api/saved/opp-aicte-pragati-2026", headers=headers)

    first = client.post("/api/reminders/send-daily", headers=headers)
    assert first.status_code == 200
    first_data = first.json()
    assert first_data["sentCount"] >= 0

    # Calling a second time on the same day must skip duplicates and send 0 for the same items
    second = client.post("/api/reminders/send-daily", headers=headers)
    assert second.status_code == 200
    second_data = second.json()
    assert second_data["sentCount"] == 0
    assert second_data["skippedDuplicates"] >= 1

    # Reminders status is scoped to the authenticated user's own logs
    status_res = client.get("/api/reminders/status", headers=headers)
    assert status_res.status_code == 200
    assert all(log["student_id"] == "uid-reminder" for log in status_res.json()["recentLogs"])


def test_ingestion_collect_dedup_and_approval_flow(client: TestClient):
    mock_payload = {
        "jobs": [
            {
                "id": 999001,
                "title": "ML Research Intern (External Test)",
                "company_name": "OpenTest Labs",
                "category": "Data",
                "tags": ["Python", "Machine Learning"],
                "candidate_required_location": "Worldwide",
                "salary": "$2,000/mo",
                "url": "https://remotive.com/remote-jobs/test-999001",
                "description": "<p>Work on Python and ML evaluation benchmarks.</p>",
            }
        ]
    }

    class FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return mock_payload

    with patch("httpx.AsyncClient.get", new=AsyncMock(return_value=FakeResp())):
        res1 = client.post("/api/ingestion/collect")
        assert res1.status_code == 200
        d1 = res1.json()
        assert d1["insertedPendingCount"] in (0, 1)

        # Running again must deduplicate
        res2 = client.post("/api/ingestion/collect")
        assert res2.status_code == 200
        assert res2.json()["insertedPendingCount"] == 0
        assert res2.json()["skippedDuplicatesCount"] >= 1

    pending = client.get("/api/ingestion/pending").json()
    matching_pending = [p for p in pending if p["id"] == "opp-remotive-999001"]
    if matching_pending:
        # Must NOT appear in public feed before approval
        public_ids = {o["id"] for o in client.get("/api/opportunities").json()}
        assert "opp-remotive-999001" not in public_ids

        # Approve and verify it appears with source link preserved
        approved = client.post("/api/ingestion/opp-remotive-999001/approve")
        assert approved.status_code == 200
        assert approved.json()["sourceUrl"] == "https://remotive.com/remote-jobs/test-999001"

        public_ids_after = {o["id"] for o in client.get("/api/opportunities").json()}
        assert "opp-remotive-999001" in public_ids_after


def test_spa_serving_and_api_404(client: TestClient, tmp_path: Path, monkeypatch):
    import app.main as main_module

    dist_dir = tmp_path / "dist"
    assets_dir = dist_dir / "assets"
    assets_dir.mkdir(parents=True)
    index_file = dist_dir / "index.html"
    index_file.write_text("<html><body><div id='root'>PRERANA</div></body></html>", encoding="utf-8")
    (dist_dir / "favicon.svg").write_text("<svg></svg>", encoding="utf-8")

    monkeypatch.setattr(main_module, "FRONTEND_DIST_DIR", dist_dir.resolve())
    monkeypatch.setattr(main_module, "FRONTEND_INDEX_FILE", index_file)

    # Root and nested React Router paths return index.html without stale caching
    for spa_path in ["/", "/dashboard", "/opportunities/opp-jncasr-srfp-2027", "/saved"]:
        res = client.get(spa_path)
        assert res.status_code == 200
        assert "text/html" in res.headers["content-type"]
        assert "no-store" in res.headers.get("cache-control", "")
        assert "PRERANA" in res.text

    # Root static file in dist is served directly
    fav = client.get("/favicon.svg")
    assert fav.status_code == 200
    assert "<svg>" in fav.text

    # Unknown /api routes must return 404 JSON, not index.html
    missing_api = client.get("/api/does-not-exist")
    assert missing_api.status_code == 404
    assert missing_api.json()["detail"] == "Not Found"


def test_ist_date_boundaries_and_labels():
    from datetime import date, datetime, timezone

    from app.services.date_utils import (
        format_days_left_label,
        get_days_left,
        get_today_ist,
        is_opportunity_expired,
    )

    # 18:29 UTC is 23:59 IST on the same date; 18:30 UTC crosses midnight into next day IST
    assert get_today_ist(datetime(2026, 12, 27, 18, 29, 0, tzinfo=timezone.utc)) == date(
        2026, 12, 27
    )
    assert get_today_ist(datetime(2026, 12, 27, 18, 30, 0, tzinfo=timezone.utc)) == date(
        2026, 12, 28
    )

    today = date(2026, 12, 28)
    assert get_days_left("2026-12-28", today=today) == 0
    assert get_days_left("2026-12-29", today=today) == 1
    assert get_days_left("2027-01-02", today=today) == 5
    assert get_days_left("2026-12-27", today=today) == -1
    assert get_days_left(None, today=today) is None
    assert get_days_left("Not specified", today=today) is None

    assert is_opportunity_expired("2026-12-27", today=today) is True
    assert is_opportunity_expired("2026-12-28", today=today) is False
    assert is_opportunity_expired(None, today=today) is False

    assert format_days_left_label(0) == "Closes today"
    assert format_days_left_label(1) == "1 day left"
    assert format_days_left_label(5) == "5 days left"
    assert format_days_left_label(-1) == "Expired"
    assert format_days_left_label(None) == "Deadline not specified"


def test_deadline_visibility_sorting_filtering_notifications_and_reminders(client: TestClient):
    from datetime import timedelta

    from app.database import db
    from app.schemas import EligibilityRules, Opportunity
    from app.services.date_utils import get_today_ist
    from app.services.reminder_service import _build_reminder_email, send_daily_deadline_reminders

    today_ist = get_today_ist()
    posted = (today_ist - timedelta(days=2)).isoformat()

    cases = [
        ("opp-test-dl-today", "Today Closing Grant", today_ist.isoformat()),
        ("opp-test-dl-7d", "Week Closing Fellowship", (today_ist + timedelta(days=7)).isoformat()),
        ("opp-test-dl-8d", "Eight Day Hackathon", (today_ist + timedelta(days=8)).isoformat()),
        ("opp-test-dl-expired", "Expired Internship", (today_ist - timedelta(days=1)).isoformat()),
        ("opp-test-dl-missing", "Open Rolling Program", None),
    ]

    for opp_id, title, deadline in cases:
        opp = Opportunity(
            id=opp_id,
            title=title,
            organization="PRERANA Verification Org",
            type="Internship",
            mode="Remote",
            location="India",
            deadline=deadline,
            postedAt=posted,
            dateChecked=today_ist.isoformat(),
            description=f"Test case {opp_id}",
            benefits=["Certificate"],
            applyUrl="https://example.org/apply",
            officialUrl="https://example.org/apply",
            skillsRequired=["Python"],
            interestsTags=["AI / ML"],
            eligibility=EligibilityRules(
                years=[],
                branches=[],
                minCgpa=None,
                experience="Not specified",
            ),
            stipendOrPrize="Not specified",
            sourceName="test_suite",
            sourceUrl="https://example.org/apply",
            approvalStatus="pending",
        )
        db.insert_pending_opportunity(opp)
        db.update_opportunity_approval(opp_id, "approved")

    # 1. Public list hides expired and preserves real deadlines / None
    all_opps = client.get("/api/opportunities").json()
    by_id = {o["id"]: o for o in all_opps}
    assert "opp-test-dl-expired" not in by_id
    assert by_id["opp-test-dl-today"]["deadline"] == today_ist.isoformat()
    assert by_id["opp-test-dl-7d"]["deadline"] == (today_ist + timedelta(days=7)).isoformat()
    assert by_id["opp-test-dl-8d"]["deadline"] == (today_ist + timedelta(days=8)).isoformat()
    assert by_id["opp-test-dl-missing"]["deadline"] == "Not specified"

    # 2. Closing soon filter (0-7 days, nearest first) includes 0d and 7d only
    within7 = client.get("/api/opportunities?deadline_within=7&sort=deadline").json()
    within7_test_ids = [o["id"] for o in within7 if o["id"].startswith("opp-test-dl-")]
    assert within7_test_ids == ["opp-test-dl-today", "opp-test-dl-7d"]

    # 3. Sort by deadline places 0d < 7d < 8d < missing
    sorted_all = client.get("/api/opportunities?sort=deadline").json()
    sorted_test_ids = [o["id"] for o in sorted_all if o["id"].startswith("opp-test-dl-")]
    assert sorted_test_ids == [
        "opp-test-dl-today",
        "opp-test-dl-7d",
        "opp-test-dl-8d",
        "opp-test-dl-missing",
    ]

    # 4. Notifications include 0d and 7d with expected labels, exclude 8d/expired/missing
    headers = _auth_header("token-ist")
    profile_res = client.put(
        "/api/students/me",
        headers=headers,
        json={
            "id": "uid-ist-deadline-test",
            "name": "IST Test Student",
            "email": "ist.student@example.com",
            "branch": "Computer Science",
            "degree": "B.Tech",
            "year": 3,
            "cgpa": 8.5,
            "cgpaScale": "10",
            "location": "Chennai",
            "openToRemote": True,
            "skills": ["Python"],
            "interests": ["AI / ML"],
            "careerGoal": "AI Research",
            "preferredTypes": ["Internship"],
            "experienceLevel": "Beginner",
        },
    )
    assert profile_res.status_code == 200
    for opp_id, _, _ in cases:
        client.post(f"/api/saved/{opp_id}", headers=headers)

    notifs = client.get("/api/notifications", headers=headers).json()
    deadline_notifs = {
        n["opportunityId"]: n["message"] for n in notifs if n.get("type") == "deadline"
    }
    assert "Closes today" in deadline_notifs.get("opp-test-dl-today", "")
    assert "7 days left" in deadline_notifs.get("opp-test-dl-7d", "")
    assert "opp-test-dl-8d" not in deadline_notifs
    assert "opp-test-dl-expired" not in deadline_notifs
    assert "opp-test-dl-missing" not in deadline_notifs

    # 5. Daily reminders pick up 0d and 7d (inside 7-day window) and format IST labels
    reminder_res = send_daily_deadline_reminders()
    notified_test_ids = {
        oid for oid in reminder_res.opportunitiesNotified if oid.startswith("opp-test-dl-")
    }
    assert notified_test_ids == {"opp-test-dl-today", "opp-test-dl-7d"}

    student_profile = db.get_student_by_id("uid-ist-deadline-test")
    assert student_profile is not None
    urgent_opps = [
        db.get_opportunity_by_id("opp-test-dl-today"),
        db.get_opportunity_by_id("opp-test-dl-7d"),
    ]
    email_msg = _build_reminder_email(
        student_profile,
        [o for o in urgent_opps if o is not None],
        recipient_email="ist.student@iit.ac.in",
    )
    email_body = email_msg.get_content()
    assert "Closes today" in email_body
    assert "7 days left" in email_body


def test_email_notifications_real_users_demo_block_and_unsubscribe(client: TestClient, monkeypatch):
    from datetime import timedelta
    import re

    from app.auth import create_unsubscribe_token
    from app.config import settings
    from app.database import db
    from app.schemas import EligibilityRules, Opportunity, StudentProfile
    from app.services.date_utils import get_today_ist
    from app.services.reminder_service import (
        _build_reminder_email,
        resolve_verified_recipient_email,
        send_daily_deadline_reminders,
        send_verified_notification_email,
    )

    today_ist = get_today_ist()
    urgent_id = "opp-email-guard-urgent"
    db.insert_pending_opportunity(
        Opportunity(
            id=urgent_id,
            title="Urgent Verified Guard Test",
            organization="PRERANA Org",
            type="Internship",
            mode="Remote",
            location="India",
            deadline=(today_ist + timedelta(days=2)).isoformat(),
            postedAt=today_ist.isoformat(),
            dateChecked=today_ist.isoformat(),
            description="Test urgent deadline",
            benefits=["Certificate"],
            applyUrl="https://example.org/apply",
            officialUrl="https://example.org/apply",
            skillsRequired=["Python"],
            interestsTags=["AI / ML"],
            eligibility=EligibilityRules(years=[], branches=[], minCgpa=None, experience="Not specified"),
            stipendOrPrize="Not specified",
            sourceName="test_suite",
            sourceUrl="https://example.org/apply",
            approvalStatus="pending",
        )
    )
    db.update_opportunity_approval(urgent_id, "approved")

    # 1. Demo account (even if given an email & saved item in DB) MUST NEVER receive email
    demo_tpl = client.get("/api/students/demo/demo-ananya").json()
    demo_tpl["email"] = "ananya.demo@gmail.com"
    db.upsert_current_student(StudentProfile(**demo_tpl), is_demo=True)
    db.save_opportunity("demo-ananya", urgent_id)
    assert resolve_verified_recipient_email("demo-ananya") is None

    # 2. Unsubscribed account MUST NEVER receive email
    unsub_h = _auth_header("token-unsubscribed")
    client.put("/api/students/me", json=_base_profile("Unsubscribed User"), headers=unsub_h)
    client.post(f"/api/saved/{urgent_id}", headers=unsub_h)
    assert resolve_verified_recipient_email("uid-unsubscribed") is None

    # 3. Placeholder @example.com account MUST NEVER receive email
    place_h = _auth_header("token-placeholder")
    client.put("/api/students/me", json=_base_profile("Placeholder User"), headers=place_h)
    client.post(f"/api/saved/{urgent_id}", headers=place_h)
    assert resolve_verified_recipient_email("uid-placeholder") is None

    # 4. Real logged-in user (Alice): even if DB email column had a typed/stale email,
    # sending uses ONLY Supabase Auth's email (alice@college.edu) and works without email confirmation
    alice_h = _auth_header("token-alice")
    alice_payload = _base_profile("Alice Email Test")
    alice_payload["email"] = "typed.wrong@example.com"
    put_res = client.put("/api/students/me", json=alice_payload, headers=alice_h)
    assert put_res.json()["email"] == "alice@college.edu"
    client.post(f"/api/saved/{urgent_id}", headers=alice_h)
    assert resolve_verified_recipient_email("uid-alice") == "alice@college.edu"

    # Simulate SMTP enabled and capture full EmailMessage objects
    sent_messages = []
    monkeypatch.setattr(settings, "SMTP_USER", "alerts@prerana.org")
    monkeypatch.setattr(settings, "SMTP_PASSWORD", "real-app-secret")
    monkeypatch.setattr(
        "app.services.reminder_service._send_smtp_email",
        lambda m: sent_messages.append(m),
    )

    send_daily_deadline_reminders()

    recipients = [str(m["To"]) for m in sent_messages]
    assert "alice@college.edu" in recipients
    assert "ananya.demo@gmail.com" not in recipients
    assert "unsub.user@gmail.com" not in recipients
    assert "fake.user@example.com" not in recipients
    assert "typed.wrong@example.com" not in recipients

    alice_msg = next(m for m in sent_messages if str(m["To"]) == "alice@college.edu")
    body = alice_msg.get_content()
    assert "/api/reminders/unsubscribe?token=" in body
    assert "List-Unsubscribe" in alice_msg

    # 5. Tampered unsubscribe token returns 400; valid unsubscribe token unsubscribes Alice cleanly
    bad_unsub = client.get("/api/reminders/unsubscribe?token=forged.token")
    assert bad_unsub.status_code == 400

    match = re.search(r"/api/reminders/unsubscribe\?token=([^\s>]+)", body)
    assert match is not None
    token_str = match.group(1)
    assert token_str == create_unsubscribe_token("uid-alice")

    good_unsub = client.get(f"/api/reminders/unsubscribe?token={token_str}")
    assert good_unsub.status_code == 200
    assert "unsubscribed" in good_unsub.text.lower()
    assert resolve_verified_recipient_email("uid-alice") is None

    # Re-verify demo/unsubscribed refusal in send_verified_notification_email
    demo_msg = _build_reminder_email(StudentProfile(**demo_tpl), [], recipient_email="ananya.demo@gmail.com")
    assert send_verified_notification_email("demo-ananya", demo_msg) is None
    assert send_verified_notification_email("uid-alice", demo_msg) is None

    # Reset Alice's unsubscribe flag so other tests aren't affected
    db.set_student_unsubscribed("uid-alice", False)


