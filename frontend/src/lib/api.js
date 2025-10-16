export const API =
  (import.meta.env.VITE_API_BASE_URL &&
    import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, "")) ||
  (typeof window !== "undefined"
    ? window.location.origin.replace(":5173", ":8010")
    : "http://127.0.0.1:8010");

export const PDF_URL =
  import.meta.env.VITE_PDF_URL || `${API}/assets/stsv.pdf`;

export async function ask(prompt) {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  return res.json(); // { text } | { error }
}

export async function rebuildIndex() {
  const res = await fetch(`${API}/rebuild_index`, { method: "POST" });
  return res.json(); // { ok } | { ok:false, error/msg }
}
