import os
import json
import pathlib
from typing import List

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory, abort
from google import genai
from google.genai import types

BASE_DIR   = pathlib.Path(__file__).resolve().parent            
ASSETS_DIR = (BASE_DIR / "assets").resolve()                    
TOC_PATH   = ASSETS_DIR / "table_content.json"
WHOLE_PDF  = ASSETS_DIR / os.getenv("SINGLE_PDF_NAME", "stsv.pdf")
FILE_PART = None
API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("GOOGLE_GENAI_API_KEY")


load_dotenv()  
MODEL_NAME = os.getenv("GENAI_MODEL", "gemini-2.5-flash")
MAX_PAGES  = int(os.getenv("MAX_PAGES", "8"))
PORT       = int(os.getenv("PORT", "8000"))

# ====== Flask app ======
app = Flask(__name__)

@app.route("/assets/<path:filename>")
def serve_assets(filename: str):
    requested = (ASSETS_DIR / filename).resolve()
    if ASSETS_DIR not in requested.parents or not requested.is_file():
        abort(404)
    return send_from_directory(str(ASSETS_DIR), filename)

@app.after_request
def after_request(resp):
    h = resp.headers
    h.add("Access-Control-Allow-Origin", "*")
    h.add("Access-Control-Allow-Credentials", "true")
    h.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
    h.add("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS")
    return resp

def _read_toc_text() -> str:
    return TOC_PATH.read_text(encoding="utf-8") if TOC_PATH.exists() else ""

def _pick_pages(client: genai.Client, question: str, toc_text: str) -> List[int]:

    prompt = (
        'Chỉ trả về JSON đúng chuẩn: {"pages":[1,2,...]}. '
        'Nếu câu hỏi không nằm trong tài liệu, trả {"pages":[0]}. '
        'Nếu có thể trả lời không cần xem PDF, trả {"pages":[]}.'
    )
    resp = client.models.generate_content(
        model=MODEL_NAME,
        contents=[prompt, f"Câu hỏi: {question}", f"Mục lục: {toc_text}"],
    )
    raw = (resp.text or "").strip()
    try:
        data = json.loads(raw)
        pages = [int(x) for x in data.get("pages", [])]
    except Exception:
        pages = []

    if not pages:    
        return []
    if pages and pages[0] == 0:
        return [0]    

    uniq = []
    for p in pages:
        if isinstance(p, int) and p > 0 and p not in uniq:
            uniq.append(p)
    return uniq[:MAX_PAGES]

def _make_pdf_parts(client):
    global FILE_PART
    if FILE_PART is not None:
        return [FILE_PART]

    if not WHOLE_PDF.exists():
        return []

    try:
        uploaded = client.files.upload(file=WHOLE_PDF) 
        FILE_PART = types.Part(file_data=types.FileData(file_uri=uploaded.uri))
    except Exception:
        FILE_PART = types.Part(
            inline_data=types.Blob(
                mime_type="application/pdf",
                data=WHOLE_PDF.read_bytes()
            )
        )
    return [FILE_PART]

def _client() -> genai.Client:
    if not API_KEY:
        raise RuntimeError(
            "Missing API key. Set GOOGLE_API_KEY (preferred) hoặc GOOGLE_GENAI_API_KEY trong .env"
        )
    return genai.Client(api_key=API_KEY)

@app.get("/hello")
def hello():
    return jsonify({
        "message": "hello world",
        "model": MODEL_NAME,
        "pdf": str(WHOLE_PDF.name),
        "api_key_loaded": bool(API_KEY)
    })

@app.post("/chat")
def chat():
    data = request.get_json(silent=True) or {}
    question = (data.get("prompt") or "").strip()
    if not question:
        return jsonify({"text": "No prompt provided"}), 400

    client = _client()

    pages = _pick_pages(client, question, _read_toc_text())
    if pages == [0]:
        return jsonify({"text": "Xin lỗi, không tìm thấy nội dung phù hợp trong tài liệu."})

    contents = []
    contents.extend(_make_pdf_parts(client))          
    if pages:
        contents.append(f"Các trang liên quan gợi ý: {json.dumps(pages)}")

    instruction = (
        "Trả lời ngắn gọn (100–200 từ) dựa trên PDF đính kèm. "
        "Dùng các gạch đầu dòng ngắn; mỗi gạch tối đa 1 câu; chia đoạn 2–3 câu/lần."
        "Trả về Markdown. Nếu trích trang, chèn thẻ <scrollbutton page=\"10\" />."
    )
    contents.append(f"{instruction}\nCâu hỏi: {question}")

    resp = client.models.generate_content(model=MODEL_NAME, contents=contents)
    answer = (resp.text or "").strip() or "Xin lỗi, hiện chưa có câu trả lời phù hợp."
    return jsonify({"text": answer})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT, debug=True)
