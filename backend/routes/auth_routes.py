from flask import Blueprint, request, jsonify
import bcrypt
import jwt
import datetime
from utils.db import get_db

auth_bp = Blueprint("auth", __name__)

SECRET = "secret123"

# =========================
# REGISTER
# =========================
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "Employee")

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    db = get_db()
    cursor = db.cursor()

    # Check if user already exists
    cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
    existing = cursor.fetchone()

    if existing:
        return jsonify({"error": "User already exists"}), 400

    # Hash password
    hashed_password = bcrypt.hashpw(password.encode(), bcrypt.gensalt())

    # Insert user
    cursor.execute(
        "INSERT INTO users(name, email, password, role) VALUES(%s,%s,%s,%s)",
        (name, email, hashed_password.decode(), role)
    )

    db.commit()

    return jsonify({"message": "User registered successfully"}), 201


# =========================
# LOGIN
# =========================
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    db = get_db()
    cursor = db.cursor()

    cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
    user = cursor.fetchone()

    if not user:
        return jsonify({"error": "User not found"}), 404

    # user structure: (id, name, email, password, role, ...)
    if not bcrypt.checkpw(password.encode(), user[3].encode()):
        return jsonify({"error": "Invalid password"}), 401

    # Create JWT
    token = jwt.encode({
        "id": user[0],
        "email": user[2],
        "role": user[4],
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=2)
    }, SECRET, algorithm="HS256")

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user[0],
            "name": user[1],
            "email": user[2],
            "role": user[4]
        }
    })