# app.py
import os
import re
from datetime import datetime
from zoneinfo import ZoneInfo
from flask import Flask, send_from_directory, jsonify, request, abort
from flask_cors import CORS

# Try to import classic OpenAI library
OPENAI_AVAILABLE = False
try:
    import openai
    key = os.getenv("OPENAI_API_KEY")
    if key:
        openai.api_key = key
        OPENAI_AVAILABLE = True
except Exception as e:
    print("OpenAI import/init error:", e)
    OPENAI_AVAILABLE = False

print("OPENAI KEY LOADED:", OPENAI_AVAILABLE)

# --- Config ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
CHAT_FILE = os.path.join(BASE_DIR, "Rohan.txt")
TZ = ZoneInfo("Asia/Kolkata")

app = Flask(__name__, static_folder=PUBLIC_DIR, static_url_path="")
CORS(app, resources={r"/*": {"origins": "*"}})

# ---------- Utilities ----------
def ensure_chat_file():
    """Create chat file with welcome message if missing."""
    if not os.path.exists(CHAT_FILE):
        with open(CHAT_FILE, "w", encoding="utf-8") as f:
            f.write("[08/17/25, 04:20 PM] System: Welcome to Elyx chat! Say hi to the team.\n\n")

def parse_messages():
    """Read Rohan.txt and parse messages into a list of dicts (old -> new)."""
    ensure_chat_file()
    with open(CHAT_FILE, "r", encoding="utf-8") as f:
        raw = f.read().strip()
    if not raw:
        return []

    blocks = [b.strip() for b in raw.split("\n\n") if b.strip()]
    msgs = []
    pat = re.compile(r"^\[(.*?)\]\s(.+?):\s([\s\S]+)$")
    for block in blocks:
        m = pat.match(block)
        if not m:
            continue
        time_str, sender, text = m.groups()
        msgs.append({"time": time_str, "sender": sender, "text": text.strip()})
    return msgs

def now_ts():
    return datetime.now(TZ).strftime("%m/%d/%y, %I:%M %p")

def append_message(sender: str, text: str):
    """Append a single message to the chat log and return the timestamp."""
    ensure_chat_file()
    ts = now_ts()
    line = f"[{ts}] {sender}: {text}\n\n"
    with open(CHAT_FILE, "a", encoding="utf-8") as f:
        f.write(line)
    return ts

# ---------- Team routing & fallback templates ----------
TEAM_SYSTEM_PROMPT = """You are the Elyx Health team.
Members and roles:
- Ruby (Concierge): Empathetic, organized, proactive. Logistics, scheduling, reminders.
- Dr. Warren (Medical Strategist): Authoritative, precise, scientific. Interprets labs, medical strategy.
- Advik (Performance Scientist): Analytical, wearable + HRV trends, nervous system, performance.
- Carla (Nutritionist): Practical, food & nutrition guidance.
- Rachel (PT): Direct, encouraging, mobility, pain/injury support.
- Neel (Lead): Strategic, reassuring, escalation.

Instructions:
- ALWAYS reply as exactly one member.
- Start message with 'Name:' (e.g., 'Ruby: ...').
- Keep replies concise (2–5 sentences). Do not make a definitive medical diagnosis; recommend next steps.
"""

def pick_member(user_text: str) -> str:
    t = (user_text or "").lower()
    if re.search(r"(garmin|whoop|hrv|resting\s*hr|recovery|sleep)", t): return "Advik"
    if re.search(r"(apob|ldl|hdl|lab|cholesterol|crp|blood|bp|a1c|triglyceride)", t): return "Dr. Warren"
    if re.search(r"(diet|meal|protein|carb|calorie|nutrition|snack|breakfast|lunch|dinner)", t): return "Carla"
    if re.search(r"(injury|pain|stretch|rehab|exercise|mobility|physio|pt|knee|back|shoulder)", t): return "Rachel"
    if re.search(r"(angry|issue|cancel|escalate|unhappy|urgent|refund)", t): return "Neel"
    if re.search(r"(schedule|appointment|reminder|invoice|plan|follow\s*up|onboarding)", t): return "Ruby"
    return "Ruby"

FALLBACK_TEMPLATES = {
    "Ruby": "Thanks for the update, Rohan. I can handle logistics and scheduling. Want me to book a quick check-in?",
    "Dr. Warren": "Please upload recent labs; I’ll review and outline the medical direction.",
    "Advik": "Share Garmin/Whoop data and I’ll check HRV, resting HR, recovery, and sleep trends for the last 7 days.",
    "Carla": "Share a 2–3 day food log and preferences; I’ll structure a practical nutrition plan you can follow.",
    "Rachel": "Tell me where the pain peaks and with what movements; I’ll send a short mobility + activation routine.",
    "Neel": "I’ll coordinate the team and make sure we close the loop quickly for you.",
}

# ---------- AI reply generation ----------
def generate_ai_reply(user_text: str, history_messages: list) -> dict:
    """
    Return {"sender": <team member>, "text": <reply>}.
    Uses OpenAI ChatCompletion if available, otherwise fallback template.
    """
    # build context (last ~20 messages)
    context = "\n".join([f"{m['sender']}: {m['text']}" for m in (history_messages or [])[-20:]])
    user_prompt = f"Chat so far:\n{context}\n\nRohan just said: {user_text}\n\nWho should reply (choose one team member) and what should they say? Start with 'Name:' and then the message."

    if OPENAI_AVAILABLE:
        try:
            # Use classic openai.ChatCompletion API (works with openai package)
            resp = openai.ChatCompletion.create(
                model="gpt-4o-mini",            # change model if you want
                messages=[
                    {"role": "system", "content": TEAM_SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=300,
                temperature=0.7,
            )
            # extract text safely
            reply_text = None
            if isinstance(resp, dict):
                # dict-like response (most common)
                reply_text = resp["choices"][0]["message"]["content"].strip()
            else:
                # OpenAIObject (older/newer wrappers) - try attribute access
                try:
                    reply_text = resp.choices[0].message["content"].strip()
                except Exception:
                    try:
                        reply_text = resp.choices[0].message.content.strip()
                    except Exception:
                        reply_text = None

            # debug print for terminal
            print("AI raw reply:", reply_text)

            if reply_text:
                # If model returns "Name: message", parse it
                if ":" in reply_text:
                    name, body = reply_text.split(":", 1)
                    name = name.strip()
                    body = body.strip()
                    # sanitize name to known member if possible
                    if name not in FALLBACK_TEMPLATES:
                        # if unknown, choose heuristic
                        name = pick_member(user_text)
                    return {"sender": name, "text": body}
                else:
                    # no explicit name: choose by heuristic
                    name = pick_member(user_text)
                    return {"sender": name, "text": reply_text}
        except Exception as e:
            print("OpenAI call error:", e)

    # fallback: template reply chosen by heuristic
    member = pick_member(user_text)
    return {"sender": member, "text": FALLBACK_TEMPLATES.get(member, FALLBACK_TEMPLATES["Ruby"])}

# ---------- Routes ----------
@app.route("/")
def root():
    # Serve index.html as landing page
    return send_from_directory(PUBLIC_DIR, "index.html")

@app.get("/messages")
def get_messages():
    """
    Query params:
      - offset (default 0): number of newest messages already loaded (skip from end)
      - limit  (default 10): number of messages to return
    Returns a chronological slice (old -> new).
    """
    try:
        offset = int(request.args.get("offset", 0))
        limit = int(request.args.get("limit", 10))
    except ValueError:
        return abort(400, "offset and limit must be integers")

    messages = parse_messages()  # old -> new
    total = len(messages)
    start = max(total - offset - limit, 0)
    end = max(total - offset, 0)
    page = messages[start:end]  # chronological
    return jsonify(page)

@app.post("/messages")
def post_message():
    """
    Body: { "sender": "Rohan", "text": "Hello" }
    Appends msg; if sender is Rohan -> generate AI reply and append it too.
    Returns JSON with both user and reply payloads.
    """
    data = request.get_json(silent=True) or {}
    sender = (data.get("sender") or "").strip()
    text = (data.get("text") or "").strip()
    if not sender or not text:
        return abort(400, "sender and text are required")

    user_time = append_message(sender, text)
    reply_payload = None

    if sender.lower().startswith("rohan"):
        history = parse_messages()
        ai = generate_ai_reply(text, history)
        reply_time = append_message(ai["sender"], ai["text"])
        reply_payload = {"sender": ai["sender"], "text": ai["text"], "time": reply_time}

    return jsonify({"user": {"sender": sender, "text": text, "time": user_time}, "reply": reply_payload})

@app.get("/metrics")
def get_metrics():
    """Extract a few simple metric values from chat history (best-effort)."""
    messages = parse_messages()
    metrics = {
        "healthScore": 82,
        "hrv": 68,
        "recovery": 65,
        "restingHR": 64,
        "apob": 90,
        "hscrp": 1.6,
    }

    def first_int(s, default=None):
        m = re.search(r"\b(\d+)\b", s)
        return int(m.group(1)) if m else default

    def first_float(s, default=None):
        m = re.search(r"\b(\d+(?:\.\d+)?)\b", s)
        return float(m.group(1)) if m else default

    for m in messages:
        t = m["text"]
        if re.search(r"health\s*score", t, re.I):
            v = first_int(t, metrics["healthScore"])
            if v is not None: metrics["healthScore"] = v
        if re.search(r"\bhrv\b", t, re.I):
            v = first_int(t, metrics["hrv"])
            if v is not None: metrics["hrv"] = v
        if re.search(r"recovery", t, re.I):
            m_perc = re.search(r"\b(\d+)\s*%?", t)
            if m_perc: metrics["recovery"] = int(m_perc.group(1))
        if re.search(r"resting\s*hr|resting\s*heart\s*rate", t, re.I):
            v = first_int(t, metrics["restingHR"])
            if v is not None: metrics["restingHR"] = v
        if re.search(r"\bapob\b", t, re.I):
            v = first_int(t, metrics["apob"])
            if v is not None: metrics["apob"] = v
        if re.search(r"\bhs-?\s*crp\b|\bhscrp\b", t, re.I):
            v = first_float(t, metrics["hscrp"])
            if v is not None: metrics["hscrp"] = v

    return jsonify(metrics)

# ---------- Run ----------
if __name__ == "__main__":
    os.makedirs(PUBLIC_DIR, exist_ok=True)
    ensure_chat_file()
    app.run(host="127.0.0.1", port=5000, debug=True)