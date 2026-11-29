"use client";

import { useState } from "react";

export function RegisterButton({ eventId, initialRegistered, disabled }: { eventId: string; initialRegistered: boolean; disabled: boolean }) {
  const [registered, setRegistered] = useState(initialRegistered);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function toggle() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/events/${eventId}/register`, { method: registered ? "DELETE" : "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update registration.");
      setRegistered(!registered); setMessage(registered ? "Your registration was cancelled." : "You're on the list. See you there!");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <div><button className={registered ? "button button-outline full-width" : "button button-dark full-width"} disabled={busy || (disabled && !registered)} onClick={toggle}>{busy ? "Please wait…" : registered ? "Cancel registration" : disabled ? "Event full" : "Register for event"}</button>{message && <p className="form-note" role="status">{message}</p>}</div>;
}
