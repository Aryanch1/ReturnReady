"""ReturnReady coach endpoint (Vercel Python serverless function).

POST /api/coach with {"kind": "steps"|"message"|"trip",
"purchase": {...}, "note": "..."} returns {"message", "tips",
"source": "live"|"demo"}.

Live route: Google Gemini (gemini-3.5-flash-lite) through the
OpenAI-compatible endpoint, key read server-side only from the
GEMINI_API_KEY environment variable. The key never ships in app
code. Without a key, or on any upstream failure, a clearly labelled
DEMO plain-words engine answers from the purchase data instead.
"""

import json
import os
import re
import urllib.request
from datetime import date, timedelta
from http.server import BaseHTTPRequestHandler

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
MODEL = "gemini-3.5-flash-lite"

TIPS = [
    "Photograph the receipt now, so a lost paper copy never blocks the return.",
    "Keep tags and packaging until you are sure you are keeping the item.",
    "Confirm the store policy before you travel; windows and conditions vary by store.",
]


def _deadline(purchase):
    try:
        bought = date.fromisoformat(str(purchase.get("purchaseDateISO", "")))
        window = int(purchase.get("windowDays") or 0)
        return bought + timedelta(days=max(0, window))
    except (ValueError, TypeError):
        return None


def _days_left(purchase):
    deadline = _deadline(purchase)
    if deadline is None:
        return None
    return (deadline - date.today()).days


def _money(amount):
    try:
        value = float(amount or 0)
    except (TypeError, ValueError):
        value = 0.0
    return "$%s" % (("%d" % value) if value == int(value) else ("%.2f" % value))


def demo_message(kind, purchase, note):
    item = re.sub(r"^Demo:\s*", "", str(purchase.get("item") or "your item"), flags=re.I).strip() or "your item"
    store = str(purchase.get("store") or "the store").strip() or "the store"
    deadline = _deadline(purchase)
    deadline_text = deadline.isoformat() if deadline else "the deadline"
    left = _days_left(purchase)
    if left is None:
        left_text = "deadline unknown"
    elif left < 0:
        left_text = "%d days past deadline" % abs(left)
    elif left == 0:
        left_text = "last day today"
    elif left == 1:
        left_text = "1 day left"
    else:
        left_text = "%d days left" % left
    condition = str(purchase.get("note") or "").strip()
    if kind == "message":
        message = (
            "Hello %s team, I bought %s on %s for %s and I would like to return it. "
            % (store, item, purchase.get("purchaseDateISO", ""), _money(purchase.get("price")))
        )
        if condition:
            message += "Condition: %s. " % condition
        message += (
            "I understand the return window runs to %s. Could you please confirm what I should bring, "
            "and whether the refund goes back to my original payment method? Thank you for your help."
            % deadline_text
        )
    elif kind == "trip":
        message = (
            "One trip to %s: pack %s with %s, bring the receipt or order email and the card you paid with, "
            "and go before %s (%s). Start with the soonest deadline if you have more stops."
            % (store, item, condition or "tags, box and receipt together", deadline_text, left_text)
        )
    else:
        message = (
            "%s from %s: %s, deadline %s. Check the item over (%s). Bring the receipt or order email, "
            "the card you paid with, and photo ID in case %s asks. Go before %s; earlier in the day is "
            "usually a shorter queue. Ask for the refund to your original payment method, and keep the "
            "return receipt until the money lands."
            % (item, store, left_text, deadline_text, condition or "keep tags, box and receipt together",
               store, deadline_text)
        )
    if note and str(note).strip():
        message += " " + str(note).strip()
    return message


def live_message(kind, purchase, note, api_key):
    prompt = (
        "You are the ReturnReady coach. Write plain, warm, practical words for a shopper. "
        "Kind: %s (steps = clear return steps, message = a polite message to the store, "
        "trip = a one trip checklist). Purchase JSON: %s. Extra note: %s. "
        "Use the exact deadline and days left from the data. Never invent a store policy; "
        "remind them to confirm with the store. No financial or legal advice. "
        "Reply with the message text only, under 160 words."
        % (kind, json.dumps(purchase), note or "")
    )
    body = json.dumps({
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.6,
    }).encode("utf-8")
    request = urllib.request.Request(
        GEMINI_URL,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + api_key,
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8"))
    return payload["choices"][0]["message"]["content"].strip()


class handler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length > 0 else b"{}"
            body = json.loads(raw.decode("utf-8") or "{}")
        except (ValueError, TypeError):
            body = {}
        kind = body.get("kind") if body.get("kind") in ("steps", "message", "trip") else "steps"
        purchase = body.get("purchase") if isinstance(body.get("purchase"), dict) else {}
        note = body.get("note") or ""
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if api_key:
            try:
                message = live_message(kind, purchase, note, api_key)
                if message:
                    self._send(200, {"message": message, "tips": TIPS, "source": "live"})
                    return
            except Exception:
                pass  # fall through to the labelled DEMO engine
        self._send(200, {"message": demo_message(kind, purchase, note), "tips": TIPS, "source": "demo"})

    def do_GET(self):
        self._send(200, {"ok": True, "service": "returnready-coach", "model": MODEL,
                         "live": bool(os.environ.get("GEMINI_API_KEY", "").strip())})
