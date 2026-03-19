from flask import Blueprint, request, jsonify
from models.assignment import create_assignment, get_all_assignments, return_assignment
from utils.db import get_db

assignment_bp = Blueprint("assignments", __name__)

# GET all
@assignment_bp.route("/", methods=["GET"])
def fetch_assignments():
    db = get_db()
    cursor = db.cursor()

    cursor.execute("SELECT * FROM assignments")
    rows = cursor.fetchall()

    result = []

    for row in rows:
        result.append({
            "id": row[0],
            "assetId": row[1],
            "userId": row[2],
            "assignedDate": str(row[3]),
            "returnDate": str(row[4]) if row[4] else None,
            "assignedBy": row[5],
            "notes": row[6]
        })
    
    print("DATA RECEIVED:", rows)

    return jsonify(result)


# CREATE
@assignment_bp.route("/", methods=["POST"])
def assign_asset():
    data = request.json

    assignment_id = create_assignment(
        data["assetId"],
        data["userId"],
        data.get("assignedBy", 1),  # default admin
        data.get("notes", "")
    )

    return jsonify({"message": "Assigned", "id": assignment_id})


# RETURN
@assignment_bp.route("/<int:id>/return", methods=["PUT"])
def return_asset(id):
    return_assignment(id)
    return jsonify({"message": "Returned"})