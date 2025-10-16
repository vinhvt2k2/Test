import React from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";

export default function Answer({ text, onJump }) {
  return (
    <div style={{ border: "1px solid #05080eff", borderRadius: 12, padding: 12, background: "#131212ff" }}>
      <ReactMarkdown
        rehypePlugins={[rehypeRaw]}
        components={{
          // hỗ trợ <scrollbutton page="N" />
          scrollbutton: ({ node, ...props }) => {
            const p = Number(props.page || props["data-page"] || 1);
            return (
              <button
                onClick={() => onJump?.(p)}
                style={{
                  background: "#eef2ff",
                  border: "1px solid #0d0f14ff",
                  borderRadius: 999,
                  padding: "3px 10px",
                  fontWeight: 600,
                  cursor: "pointer",
                  margin: "0 3px",
                }}
                title={`Tới trang ${p}`}
              >
                Tới trang {p}
              </button>
            );
          },
        }}
      >
        {text || "Chưa có nội dung."}
      </ReactMarkdown>
    </div>
  );
}

// src/components/Answer.jsx

