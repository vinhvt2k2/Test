import { useState } from "react";

export default function ChatInput({ onSend, loading }) {
  const [text, setText] = useState("");

  const send = () => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText("");
  };

  return (
    <div className="chat-input">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Hỏi về Sổ tay sinh viên… (vd: Điều kiện miễn giảm học phí?)"
      />
      <button onClick={send} disabled={loading}>
        {loading ? "Đang hỏi..." : "Gửi"}
      </button>
    </div>
  );
}
