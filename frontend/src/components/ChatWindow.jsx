import Answer from "./Answer.jsx";
import MessageBubble from "./MessageBubble.jsx";

export default function ChatWindow({ messages, onScrollToPage }) {
  return (
    <div className="chat-window">
      {messages.map((m, i) =>
        m.role === "assistant" ? (
          <div key={i} className="bubble assistant">
            <div className="bubble-role">Trợ lý</div>
            <div className="bubble-content">
              <Answer markdown={m.content} onScroll={onScrollToPage} />
            </div>
          </div>
        ) : (
          <MessageBubble key={i} role="user" content={m.content} />
        )
      )}
    </div>
  );
}
