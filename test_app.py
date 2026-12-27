from werkzeug.exceptions import InternalServerError
import pytest
from app import app
from database.db import get_connection


@pytest.fixture
def client(tmp_path):
    test_db = tmp_path / "test_applytrack.db"

    app.config["TESTING"] = True
    app.config["DATABASE"] = str(test_db)

    with app.test_client() as client:
        connection = __import__("sqlite3").connect(test_db)
        connection.execute("""
            CREATE TABLE applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company_name TEXT NOT NULL,
                role TEXT NOT NULL,
                location TEXT,
                status TEXT DEFAULT 'Applied',
                applied_date TEXT,
                interview_date TEXT,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()
        connection.close()

        yield client


def test_homepage(client):
    response = client.get("/")
    assert response.status_code == 200


def test_get_applications(client):
    response = client.get("/api/applications")
    assert response.status_code == 200


def test_add_application(client):
    response = client.post(
        "/api/applications",
        json={
            "company_name": "Test Company",
            "role": "Python Developer",
            "location": "Chennai"
        }
    )
    assert response.status_code == 201


def test_add_application_without_required_fields(client):
    response = client.post(
        "/api/applications",
        json={"location": "Chennai"}
    )
    assert response.status_code == 400


def test_update_application(client):
    create_response = client.post(
        "/api/applications",
        json={
            "company_name": "Infosys",
            "role": "Python Developer"
        }
    )

    application_id = create_response.get_json()["id"]

    response = client.put(
        f"/api/applications/{application_id}",
        json={"status": "Interview Scheduled"}
    )

    assert response.status_code == 200
    assert response.get_json()["application"]["status"] == "Interview Scheduled"

def test_delete_application(client):
    create_response = client.post(
        "/api/applications",
        json={
            "company_name": "Zoho",
            "role": "Software Developer"
        }
    )

    application_id = create_response.get_json()["id"]

    response = client.delete(
        f"/api/applications/{application_id}"
    )

    assert response.status_code == 200

    response = client.post(
        "/api/applications",
        json={"location": "Chennai"}
    )
    assert response.status_code == 400

def test_update_nonexistent_application(client):
    response = client.put(
        "/api/applications/9999",
        json={"status": "Offer"}
    )

    assert response.status_code == 404


def test_delete_nonexistent_application(client):
    response = client.delete("/api/applications/9999")

    assert response.status_code == 404

def test_add_application_without_json(client):
    response = client.post("/api/applications")

    assert response.status_code == 415




def test_add_application_with_empty_fields(client):
    response = client.post(
        "/api/applications",
        json={
            "company_name": "",
            "role": ""
        }
    )

    assert response.status_code == 400


def test_add_application_with_invalid_status(client):
    response = client.post(
        "/api/applications",
        json={
            "company_name": "Test Company",
            "role": "Python Developer",
            "status": "Random Status"
        }
    )

    assert response.status_code == 400
    assert response.get_json()["error"] == "Invalid application status"


def test_update_application_with_invalid_status(client):

    create_response = client.post(
        "/api/applications",
        json={
            "company_name": "Infosys",
            "role": "Python Developer"
        }
    )

    application_id = create_response.get_json()["id"]

    response = client.put(
        f"/api/applications/{application_id}",
        json={
            "status": "Random Status"
        }
    )

    assert response.status_code == 400
    assert response.get_json()["error"] == "Invalid application status"


def test_add_application_with_blank_company_name(client):
    response = client.post(
        "/api/applications",
        json={
            "company_name": "   ",
            "role": "Python Developer"
        }
    )

    assert response.status_code == 400


def test_add_application_with_blank_role(client):
    response = client.post(
        "/api/applications",
        json={
            "company_name": "Infosys",
            "role": "   "
        }
    )

    assert response.status_code == 400


def test_update_application_with_blank_company_name(client):

    create_response = client.post(
        "/api/applications",
        json={
            "company_name": "Infosys",
            "role": "Python Developer"
        }
    )

    application_id = create_response.get_json()["id"]

    response = client.put(
        f"/api/applications/{application_id}",
        json={
            "company_name": "   "
        }
    )

    assert response.status_code == 400


def test_update_application_with_blank_role(client):

    create_response = client.post(
        "/api/applications",
        json={
            "company_name": "Infosys",
            "role": "Python Developer"
        }
    )

    application_id = create_response.get_json()["id"]

    response = client.put(
        f"/api/applications/{application_id}",
        json={
            "role": "   "
        }
    )

    assert response.status_code == 400


def test_internal_server_error_handler(client):

    with client.application.test_request_context("/"):
        response = client.application.handle_http_exception(
            InternalServerError()
        )

    response_body, status_code = response

    assert status_code == 500
    assert response_body.get_json()["error"] == "An internal server error occurred"