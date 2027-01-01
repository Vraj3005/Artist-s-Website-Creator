"use client";
// Immediately mask other owner tabs during account changes. Server checks remain authoritative.
export default function SessionButton({ login = false }: { login?: boolean }) {
  return (
    <button
      name="action"
      value={login ? "login" : "logout"}
      onClick={() => {
        if (!login) {
          try {
            sessionStorage.removeItem("press");
          } catch {}
        }
        if ("BroadcastChannel" in window) {
          const channel = new BroadcastChannel("sedani-studio");
          channel.postMessage("session");
          channel.close();
        }
      }}
    >
      {login ? "Enter studio" : "Sign out"}
    </button>
  );
}
