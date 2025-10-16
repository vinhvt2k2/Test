import { useState } from "react";
import { ask, rebuildIndex } from "./lib/api";
import PdfPanel from "./components/PdfPanel";
import Answer from "./components/Answer";
import Toolbar from "./components/Toolbar";

export default function App() {
  const [page, setPage] = useState(1);
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAsk(e) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await ask(input.trim());
      setAnswer(res.text || res.error || "Không có phản hồi.");
    } catch (err) {
      setAnswer(`⚠️ ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleRebuild() {
    try {
      const r = await rebuildIndex();
      alert(r.ok ? "Rebuild index: OK" : `Rebuild thất bại: ${r.error || r.msg}`);
    } catch (e) {
      alert(`Lỗi gọi rebuild: ${e.message}`);
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: 16 }}>
      <h2 style={{ marginBottom: 8 }}>🎓 Q&A Sổ tay SV</h2>

      <Toolbar onRebuild={handleRebuild} />

      <form onSubmit={handleAsk} style={{ display: "flex", gap: 8, margin: "12px 0" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi..."
          style={{ flex: 1, padding: 10, border: "1px solid #e5e7eb", borderRadius: 10 }}
        />
        <button type="submit" disabled={loading} style={{ padding: "10px 14px" }}>
          {loading ? "Đang hỏi…" : "Hỏi"}
        </button>
      </form>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <h3 style={{ margin: "8px 0" }}>🧠 Trả lời</h3>
          <Answer text={answer} onJump={setPage} />
        </div>
        <div>
          <h3 style={{ margin: "8px 0" }}>📄 PDF</h3>
          <PdfPanel page={page} />
        </div>
      </div>
    </div>
  );
}
