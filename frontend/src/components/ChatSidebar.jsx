const QUICK_ASK = [
  "Điều kiện tốt nghiệp?",
  "Miễn giảm học phí gồm những đối tượng nào?",
  "Học cải thiện khác học lại như thế nào?",
  "Cảnh báo học vụ áp dụng khi nào?",
  "Cách tính điểm rèn luyện và các mức xếp loại?",
];

export default function ChatSidebar({ onPickQuickAsk, onClear, onOpenSettings }) {
  return (
    <aside className="sidebar">
      <h3>Danh mục</h3>
      <div className="section">
        <div className="section-title">Câu hỏi nhanh</div>
        <ul className="quicklist">
          {QUICK_ASK.map((q) => (
            <li key={q}>
              <button onClick={() => onPickQuickAsk(q)}>{q}</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="section">
        <div className="section-title">Lịch sử</div>
        <button className="secondary" onClick={onClear}>Xoá lịch sử</button>
      </div>

      <div className="section">
        <div className="section-title">Khác</div>
        <button className="secondary" onClick={onOpenSettings}>Cài đặt</button>
        <p className="muted">Nguồn: Sổ tay sinh viên K65–2024</p>
      </div>
    </aside>
  );
}

