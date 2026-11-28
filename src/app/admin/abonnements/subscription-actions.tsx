"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SubscriptionActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function run(fn: "admin_approve_pro_subscription" | "admin_reject_pro_subscription", args: Record<string, unknown>) {
    setMessage("");
    setLoading(true);
    const { error } = await createClient().rpc(fn, args);
    setLoading(false);
    if (error) return setMessage(error.message);
    router.refresh();
  }

  function approve() {
    if (!window.confirm(`Confirmer l'abonnement de ${name || "ce vendeur"} ?\n\nAvez-vous vu l'argent arriver dans votre compte Mobile Money, et examiné son profil et ses offres ?`)) return;
    run("admin_approve_pro_subscription", { p_id: id });
  }

  function reject() {
    const reason = window.prompt("Motif du refus (le vendeur le verra). Pensez à le rembourser s'il a payé :");
    if (reason === null) return;
    run("admin_reject_pro_subscription", { p_id: id, p_reason: reason });
  }

  return (
    <div>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <button type="button" onClick={approve} disabled={loading} style={{ padding: "10px 16px", borderRadius: "8px", border: "none", background: "#087443", color: "white", fontWeight: 700, fontSize: "13px", cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
          Confirmer et activer
        </button>
        <button type="button" onClick={reject} disabled={loading} style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #dce4df", background: "white", color: "#26352d", fontWeight: 700, fontSize: "13px", cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
          Refuser
        </button>
      </div>
      {message && <div style={{ marginTop: "8px", padding: "8px", background: "#fff4df", borderRadius: "8px", fontSize: "12px" }}>{message}</div>}
    </div>
  );
}
