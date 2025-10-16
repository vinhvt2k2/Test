import { useEffect, useState } from "react";
import { askChat } from "../lib/api.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import ChatSidebar from "../components/ChatSidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import ChatInput from "../components/ChatInput.jsx";
import PdfPanel from "../components/PdfPanel.jsx";
import Toolbar from "../components/Toolbar.jsx";

export default function ChatLayout() {
  const [messages, setMessages] = useLocalStorage("stsv_chat_history", []);
  const [loading, setLoading] = useState(false);
  const [pdfPage, setPdfPage] = useState(1);
  const [showPDF, setShowPDF] = useState(true);
  const [status, setStatus] = useState("chưa kiểm tra");

  useEffect(() => {
    // ping /hello để hiển thị trạng thái (không bắt buộc)
    (async () => {
      try {
        const base = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8010";
        const r = await fetch(`${base}/hello`);
        setStatus(r.ok ? "OK" : `Lỗi ${r.status}`);
      } catch {
        setStatus("không kết nối");
      }
    })();
  }, []);

  const send = async (text) => {
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);
    try {
      const data = await askChat(text);
      setMessages((m) => [...m, { role: "assistant", content: data.text || "" }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `❌ Lỗi gọi API: ${e.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      <ChatSidebar
        onPickQuickAsk={(q) => send(q)}
        onClear={() => setMessages([])}
        onOpenSettings={() => alert("Bạn có thể đưa các tuỳ chọn ở đây (MAX_PAGES, model...).")}
      />
      <main className="main">
        <Toolbar status={status} onToggle={() => setShowPDF((v) => !v)} />
        <div className="columns">
          <section className="chat">
            <ChatWindow messages={messages} onScrollToPage={(p) => setPdfPage(p)} />
            <ChatInput onSend={send} loading={loading} />
          </section>

          <section className={`pdf ${showPDF ? "" : "hidden"}`}>
            <PdfPanel page={pdfPage} />
          </section>
        </div>
      </main>
    </div>
  );
}
