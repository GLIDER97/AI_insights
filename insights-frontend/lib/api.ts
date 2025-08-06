const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// Upload CSV to backend
export async function uploadCsv(file: File, username = "guest") {
  const form = new FormData();
  form.append("file", file);
  form.append("username", username);

  const res = await fetch(`${API}/api/upload/`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Send chat message to backend
export async function sendChat(question: string, username = "guest") {
  const res = await fetch(`${API}/api/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, question }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    // Handle empty or malformed error responses
    if (
      !errorText ||
      errorText === '{"detail": ""}' ||
      errorText === "{'detail': ''}"
    ) {
      throw new Error("Server error occurred. Please try again later.");
    }
    throw new Error(errorText);
  }

  return res.json();
}
