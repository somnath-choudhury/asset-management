from flask import Flask
from flask_cors import CORS

from routes.auth_routes import auth_bp
from routes.asset_routes import asset_bp
from routes.issue_routes import issue_bp
from routes.assignment_routes import assignment_bp

app = Flask(__name__)
app.url_map.strict_slashes = False
CORS(app, origins=["http://localhost:5173"])

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(asset_bp, url_prefix="/api/assets")
app.register_blueprint(issue_bp, url_prefix="/api/issues")
app.register_blueprint(assignment_bp, url_prefix="/api/assignments")

if __name__ == "__main__":
    app.run(debug=True)