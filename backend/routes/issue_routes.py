from flask import Blueprint, request, jsonify
from utils.db import get_db
import datetime

issue_bp = Blueprint("issues", __name__)

@issue_bp.route("/", methods=["GET"])
def get_issues():
    db = get_db()
    cursor = db.cursor()

    cursor.execute("SELECT * FROM issues")
    data = cursor.fetchall()

    return jsonify(data)


@issue_bp.route("/", methods=["POST"])
def create_issue():
    data = request.json
    db = get_db()
    cursor = db.cursor()

    cursor.execute("""
        INSERT INTO issues(asset_id, title, description, priority, status, reported_by)
        VALUES (%s, %s, %s, %s, 'Open', %s)
    """, (data["assetId"], data["title"], data["description"], data["priority"], data["userId"]))

    db.commit()
    return jsonify({"message": "Issue created"})


@issue_bp.route("/<int:id>", methods=["PUT"])
def update_issue(id):
    data = request.json
    db = get_db()
    cursor = db.cursor()

    resolved_date = datetime.datetime.now() if data["status"] in ["Resolved", "Closed"] else None

    cursor.execute("""
        UPDATE issues SET status=%s, resolved_date=%s WHERE id=%s
    """, (data["status"], resolved_date, id))

    db.commit()
    return jsonify({"message": "Updated"})