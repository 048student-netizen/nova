import os
import base64
import json
from dotenv import load_dotenv
load_dotenv()
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity
)
from datetime import timedelta, datetime
from router import classify_task, call_anthropic, call_openai, call_gemini

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"], supports_credentials=True)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///nova.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET", "nova-super-secret-change-in-prod")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=7)

db     = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt    = JWTManager(app)

class User(db.Model):
    id            = db.Column(db.Integer, primary_key=True)
    email         = db.Column(db.String(120), unique=True, nullable=False)
    name          = db.Column(db.String(80), nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    created_at    = db.Column(db.DateTime, default=datetime.utcnow)
    chats         = db.relationship("Chat", backref="user", lazy=True, cascade="all, delete-orphan")

    def __init__(self, **kwargs):
        super().__init__(**kwargs)

class Chat(db.Model):
    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    title      = db.Column(db.String(200), default="New Chat")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow)
    messages   = db.relationship("Message", backref="chat", lazy=True, cascade="all, delete-orphan")

    def __init__(self, **kwargs):
        super().__init__(**kwargs)

class Message(db.Model):
    id         = db.Column(db.Integer, primary_key=True)
    chat_id    = db.Column(db.Integer, db.ForeignKey("chat.id"), nullable=False)
    role       = db.Column(db.String(20), nullable=False)
    content    = db.Column(db.Text, nullable=False)
    provider   = db.Column(db.String(30))
    reason     = db.Column(db.String(200))
    complexity = db.Column(db.Integer)
    has_image  = db.Column(db.Boolean, default=False)
    has_audio  = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __init__(self, **kwargs):
        super().__init__(**kwargs)

@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json()
    if not data or not all(k in data for k in ("email","name","password")):
        return jsonify({"error": "Missing fields"}), 400
    if User.query.filter_by(email=data["email"].lower()).first():
        return jsonify({"error": "Email already registered"}), 409
    user = User(
        email=data["email"].lower().strip(),
        name=data["name"].strip(),
        password_hash=bcrypt.generate_password_hash(data["password"]).decode()
    )
    db.session.add(user)
    db.session.commit()
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": {"id": user.id, "email": user.email, "name": user.name}}), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=(data or {}).get("email","").lower()).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, (data or {}).get("password","")):
        return jsonify({"error": "Invalid email or password"}), 401
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": {"id": user.id, "email": user.email, "name": user.name}})

@app.route("/api/auth/me", methods=["GET"])
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    if not user: return jsonify({"error": "Not found"}), 404
    return jsonify({"id": user.id, "email": user.email, "name": user.name})

@app.route("/api/chats", methods=["GET"])
@jwt_required()
def get_chats():
    uid = int(get_jwt_identity())
    chats = Chat.query.filter_by(user_id=uid).order_by(Chat.updated_at.desc()).all()
    return jsonify([{
        "id": c.id, "title": c.title,
        "created_at": c.created_at.isoformat() if c.created_at else None,
        "updated_at": c.updated_at.isoformat() if c.updated_at else None,
        "message_count": len(c.messages)
    } for c in chats])

@app.route("/api/chats", methods=["POST"])
@jwt_required()
def create_chat():
    uid = int(get_jwt_identity())
    chat = Chat(user_id=uid)
    db.session.add(chat)
    db.session.commit()
    return jsonify({
        "id": chat.id, "title": chat.title, 
        "created_at": chat.created_at.isoformat() if chat.created_at else None, 
        "updated_at": chat.updated_at.isoformat() if chat.updated_at else None
    }), 201

@app.route("/api/chats/<int:cid>", methods=["GET"])
@jwt_required()
def get_chat(cid):
    uid = int(get_jwt_identity())
    chat = Chat.query.filter_by(id=cid, user_id=uid).first_or_404()
    msgs = Message.query.filter_by(chat_id=cid).order_by(Message.created_at).all()
    return jsonify({
        "id": chat.id, "title": chat.title,
        "messages": [{"id": m.id,"role": m.role,"content": m.content,
            "provider": m.provider,"reason": m.reason,"complexity": m.complexity,
            "has_image": m.has_image,"has_audio": m.has_audio,
            "created_at": m.created_at.isoformat()} for m in msgs]
    })

@app.route("/api/chats/<int:cid>", methods=["DELETE"])
@jwt_required()
def delete_chat(cid):
    uid = int(get_jwt_identity())
    chat = Chat.query.filter_by(id=cid, user_id=uid).first_or_404()
    db.session.delete(chat); db.session.commit()
    return jsonify({"ok": True})

@app.route("/api/chats/<int:cid>/rename", methods=["PATCH"])
@jwt_required()
def rename_chat(cid):
    uid = int(get_jwt_identity())
    chat = Chat.query.filter_by(id=cid, user_id=uid).first_or_404()
    chat.title = (request.get_json() or {}).get("title", chat.title)[:100]
    db.session.commit()
    return jsonify({"ok": True, "title": chat.title})

@app.route("/api/chats/<int:cid>/message", methods=["POST"])
@jwt_required()
def send_message(cid):
    uid = int(get_jwt_identity())
    chat = Chat.query.filter_by(id=cid, user_id=uid).first_or_404()

    text        = request.form.get("message","").strip()
    force_model = request.form.get("model","auto")
    image_b64 = image_mime = None
    audio_b64 = audio_mime = None

    if "image" in request.files:
        f = request.files["image"]
        image_mime = f.content_type or "image/jpeg"
        image_b64  = base64.b64encode(f.read()).decode()
    if "audio" in request.files:
        f = request.files["audio"]
        audio_mime = f.content_type or "audio/webm"
        audio_b64  = base64.b64encode(f.read()).decode()

    if not text and not image_b64 and not audio_b64:
        return jsonify({"error": "No input"}), 400

    past = Message.query.filter_by(chat_id=cid).order_by(Message.created_at).all()
    history = [{"role": m.role,"content": m.content} for m in past[-10:]]

    user_msg = Message(chat_id=cid, role="user", content=text or "[media]",
                       has_image=bool(image_b64), has_audio=bool(audio_b64))
    db.session.add(user_msg)
    if len(past)==0 and text:
        chat.title = text[:60]+("…" if len(text)>60 else "")

    try:
        if force_model == "auto":
            routing    = classify_task(text, bool(image_b64), bool(audio_b64))
            provider   = routing["provider"]
            reason     = routing["reason"]
            complexity = routing["complexity"]
        else:
            provider   = force_model
            reason     = "User selected"
            complexity = {"gemini":1,"openai":2,"anthropic":3}.get(force_model,1)

        if provider == "anthropic":
            reply = call_anthropic(text, image_b64, image_mime, history)
        elif provider == "openai":
            reply = call_openai(text, image_b64, image_mime, history)
        else:
            reply = call_gemini(text, image_b64, image_mime, audio_b64, audio_mime)
    except Exception as e:
        reply      = f"⚠️ Error: {e}"
        provider   = "error"; reason = str(e); complexity = 0

    ai_msg = Message(chat_id=cid, role="assistant", content=reply,
                     provider=provider, reason=reason, complexity=complexity)
    db.session.add(ai_msg)
    chat.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify({"reply":reply,"provider":provider,"reason":reason,
                    "complexity":complexity,"message_id":ai_msg.id})

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    print("NOVA backend running at http://localhost:5000")
    app.run(debug=True, host="0.0.0.0", port=5000)