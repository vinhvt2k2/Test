import { useEffect, useRef } from "react";
import { PDF_URL } from "../lib/api";

export default function PdfPanel({ page = 1 }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      const base = PDF_URL.split("#")[0];
      ref.current.src = `${base}#page=${page}`;
    }
  }, [page]);

  return (
    <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", background: "#fff" }}>
      <iframe ref={ref} title="STSV PDF" src={`${PDF_URL}#page=1`} style={{ width: "100%", height: "70vh", border: 0 }} />
    </div>
  );
}
