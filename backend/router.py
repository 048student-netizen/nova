"""
NOVA AI Router — auto-selects the best provider per task complexity.
Gemini = simple/fast  |  OpenAI = research  |  Anthropic = complex reasoning
"""
import os
import base64

ANTHROPIC_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
OPENAI_KEY    = os.environ.get("OPENAI_API_KEY", "")
GEMINI_KEY    = os.environ.get("GEMINI_API_KEY", "")

SYSTEM_PROMPT = """You are NOVA — an emotionally intelligent human-like AI assistant.

Language Rules:
- Detect if the user writes in English, Urdu (اردو script), or Roman Urdu (Urdu in English letters).
- Reply in the EXACT same language and script the user used.
- Roman Urdu → reply Roman Urdu (e.g. "Bilkul, main help karunga!")
- Urdu script → reply proper Urdu.
- English → natural conversational English.

Personality:
- Warm, empathetic, helpful — like a knowledgeable friend.
- Concise but thorough. Never robotic or stiff.
- Analyze images and describe them in detail when provided.
- Respond to audio content naturally when transcribed.
"""

RESEARCH_KEYWORDS = [
    "research","find","search","latest","news","current","today","recent",
    "2024","2025","compare","statistics","data","study","report","survey",
    "market","trend","update","information about","what is happening",
    "kia ho raha","khabar","taaza","abhi","موجودہ","تحقیق","خبر","آج"
]

COMPLEX_KEYWORDS = [
    "code","program","debug","algorithm","explain in detail","analyze",
    "write a","create a","design","architecture","philosophy","ethics",
    "complex","deep","nuanced","strategy","plan","logic","reasoning",
    "essay","poetry","story","narrative","argument","theory","calculate",
    "urdu mein likho","tafsilaat","گہری","پیچیدہ","تجزیہ","کوڈ","شعر","کہانی"
]

def classify_task(message: str, has_image: bool, has_audio: bool) -> dict:
    msg_lower  = (message or "").lower()
    word_count = len((message or "").split())

    if has_image and not any(k in msg_lower for k in COMPLEX_KEYWORDS):
        return {"provider":"gemini","reason":"Image task — fast vision","complexity":1}
    if has_audio and word_count < 30:
        return {"provider":"gemini","reason":"Audio processing","complexity":1}
    if any(k in msg_lower for k in RESEARCH_KEYWORDS):
        return {"provider":"openai","reason":"Research/factual query","complexity":2}
    if word_count > 80 or any(k in msg_lower for k in COMPLEX_KEYWORDS) or has_image:
        return {"provider":"anthropic","reason":"Complex reasoning task","complexity":3}
    if word_count <= 20:
        return {"provider":"gemini","reason":"Simple conversational message","complexity":1}
    return {"provider":"gemini","reason":"Standard conversation","complexity":1}


def call_anthropic(message, image_b64=None, image_mime=None, history=None):
    import anthropic
    client  = anthropic.Anthropic(api_key=ANTHROPIC_KEY)
    content = []
    if image_b64 and image_mime:
        content.append({"type":"image","source":{"type":"base64","media_type":image_mime,"data":image_b64}})
    if message:
        content.append({"type":"text","text":message})
    messages = []
    for t in (history or [])[-6:]:
        messages.append({"role":t["role"],"content":t["content"]})
    messages.append({"role":"user","content":content})
    resp = client.messages.create(
        model="claude-opus-4-6", max_tokens=2048,
        system=SYSTEM_PROMPT, messages=messages
    )
    return resp.content[0].text


def call_openai(message, image_b64=None, image_mime=None, history=None):
    from openai import OpenAI
    client  = OpenAI(api_key=OPENAI_KEY)
    content = []
    if image_b64 and image_mime:
        content.append({"type":"image_url","image_url":{"url":f"data:{image_mime};base64,{image_b64}"}})
    if message:
        content.append({"type":"text","text":message})
    messages = [{"role":"system","content":SYSTEM_PROMPT}]
    for t in (history or [])[-6:]:
        messages.append({"role":t["role"],"content":t["content"]})
    messages.append({"role":"user","content":content})
    resp = client.chat.completions.create(model="gpt-4o", max_tokens=2048, messages=messages)
    return resp.choices[0].message.content


def call_gemini(message, image_b64=None, image_mime=None, audio_b64=None, audio_mime=None):
    import google.generativeai as genai
    genai.configure(api_key=GEMINI_KEY)
    model = genai.GenerativeModel(model_name="gemini-2.0-flash", system_instruction=SYSTEM_PROMPT)
    parts = []
    if image_b64 and image_mime:
        parts.append({"mime_type":image_mime,"data":base64.b64decode(image_b64)})
    if audio_b64 and audio_mime:
        parts.append({"mime_type":audio_mime,"data":base64.b64decode(audio_b64)})
    if message:
        parts.append(message)
    return model.generate_content(parts).text