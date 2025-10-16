export default function Toolbar({ onRebuild }) {
  return (
    <div style={{
      display: "flex",
      gap: 8,
      padding: 8,
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      background: "#fff",
    }}>
      <button onClick={onRebuild} style={{ padding: "8px 12px" }}>
        🔁 Rebuild Index
      </button>
      <a href="/"
         onClick={(e)=>{ e.preventDefault(); location.reload(); }}
         style={{ alignSelf: "center", color: "#2563eb", textDecoration: "none" }}>
        Làm mới trang
      </a>
    </div>
  );
}
