from flask import Blueprint, request, jsonify
from utils.db import get_db

asset_bp = Blueprint("assets", __name__)

@asset_bp.route("/", methods=["GET"])
def get_assets():
    db = get_db()
    cursor = db.cursor()

    cursor.execute("SELECT * FROM assets")
    data = cursor.fetchall()

    return jsonify(data)


@asset_bp.route("/", methods=["POST"])
def add_asset():
    data = request.json
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "INSERT INTO assets(name, category, status) VALUES(%s,%s,%s)",
        (data["name"], data["category"], data["status"])
    )

    db.commit()
    return jsonify({"message": "Asset added"})