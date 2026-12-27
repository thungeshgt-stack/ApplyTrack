import sqlite3
from flask import Flask, jsonify, request, render_template
from database.db import get_connection, initialize_database

app = Flask(__name__)

initialize_database()

@app.errorhandler(500)
def handle_internal_error(error):
    return jsonify({
        "error": "An internal server error occurred"
    }), 500

# ==========================================
# HOME PAGE
# ==========================================

@app.route("/", methods=["GET"])
def home():
    return render_template("index.html")


# ==========================================
# GET - READ ALL APPLICATIONS
# ==========================================

@app.route("/api/applications", methods=["GET"])
def get_applications():

    connection = get_connection()

    try:
        applications = connection.execute(
            "SELECT * FROM applications"
        ).fetchall()

        return jsonify([
            dict(application) for application in applications
        ]), 200

    finally:
        connection.close()


# ==========================================
# POST - ADD APPLICATION
# ==========================================

@app.route("/api/applications", methods=["POST"])
def add_application():

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "JSON data is required"}), 400

    company_name = data.get("company_name")
    role = data.get("role")

    if isinstance(company_name, str):
        company_name = company_name.strip()

    if isinstance(role, str):
        role = role.strip()

    if not company_name or not role:
        return jsonify({
            "error": "Company name and role are required"
        }), 400

    allowed_statuses = [
        "Applied",
        "Interview Scheduled",
        "Offer",
        "Rejected"
    ]

    status = data.get("status", "Applied")

    if status not in allowed_statuses:
        return jsonify({
            "error": "Invalid application status"
        }), 400

    connection = get_connection()

    try:
        cursor = connection.execute(
            """
            INSERT INTO applications
            (company_name, role, location, status,
             applied_date, interview_date, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                company_name,
                role,
                data.get("location"),
                status,
                data.get("applied_date"),
                data.get("interview_date"),
                data.get("notes")
            )
        )

        connection.commit()

        new_id = cursor.lastrowid

        application = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (new_id,)
        ).fetchone()

        return jsonify(dict(application)), 201
    
    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()
    


# ==========================================
# PUT - UPDATE APPLICATION
# ==========================================

@app.route("/api/applications/<int:application_id>", methods=["PUT"])
def update_application(application_id):

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "JSON data is required"}), 400

    connection = get_connection()

    try:
        existing = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        if existing is None:
            return jsonify({
                "error": "Application not found"
            }), 404

        company_name = data.get(
            "company_name", existing["company_name"]
        )

        role = data.get("role", existing["role"])

        location = data.get("location", existing["location"])

        status = data.get("status", existing["status"])

        applied_date = data.get(
            "applied_date", existing["applied_date"]
        )

        interview_date = data.get(
            "interview_date", existing["interview_date"]
        )

        notes = data.get("notes", existing["notes"])

        if isinstance(company_name, str):
            company_name = company_name.strip()

        if isinstance(role, str):
            role = role.strip()

        if not company_name or not role:
            return jsonify({
                "error": "Company name and role are required"
            }), 400

        allowed_statuses = [
            "Applied",
            "Interview Scheduled",
            "Offer",
            "Rejected"
        ]

        if status not in allowed_statuses:
            return jsonify({
                "error": "Invalid application status"
            }), 400

        connection.execute(
            """
            UPDATE applications
            SET company_name = ?,
                role = ?,
                location = ?,
                status = ?,
                applied_date = ?,
                interview_date = ?,
                notes = ?
            WHERE id = ?
            """,
            (
                company_name,
                role,
                location,
                status,
                applied_date,
                interview_date,
                notes,
                application_id
            )
        )

        connection.commit()

        updated = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        return jsonify({
            "message": "Application updated successfully",
            "application": dict(updated)
        }), 200

    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()


# ==========================================
# DELETE - DELETE APPLICATION
# ==========================================

@app.route("/api/applications/<int:application_id>", methods=["DELETE"])
def delete_application(application_id):

    connection = get_connection()

    try:
        cursor = connection.execute(
            "DELETE FROM applications WHERE id = ?",
            (application_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "error": "Application not found"
            }), 404

        return jsonify({
            "message": "Application deleted successfully",
            "id": application_id
        }), 200

    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":
    app.run(debug=True)
