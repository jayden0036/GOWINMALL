"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { primaryButton } from "../dashboard/styles";

export default function RequestForm({ renew }: { renew: boolean }) {
  const router = useRouter();
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    if (reference.trim().length < 4) return setMessage("Entrez la référence de votre transaction Mobile Money.");
    setLoading(true);
    const { error } = await createClient().rpc("request_pro_subscription", { p_reference: reference.trim() });
    setLoading(false);
    if (error) return setMessage(error.message);
    setReference("");
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="ref">Référence de la transaction</label>
        <input id="ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reçue par SMS après votre paiement" autoComplete="off" />
      </div>
      <button type="submit" disabled={loading} style={{ ...primaryButton, opacity: loading ? 0.7 : 1 }}>
        {loading ? "Envoi…" : renew ? "Demander le renouvellement" : "Envoyer ma demande"}
      </button>
      {message && (
        <p role="status" style={{ marginTop: "12px", padding: "12px", background: "#fff4df", borderRadius: "8px", fontSize: "14px" }}>
          {message}
        </p>
      )}
    </form>
  );
}
