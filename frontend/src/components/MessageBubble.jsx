export default function MessageBubble({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`bubble ${isUser ? "user" : "assistant"}`}>
      <div className="bubble-role">{isUser ? "Bạn" : "Trợ lý"}</div>
      <div className="bubble-content">{content}</div>
    </div>
  );
}
