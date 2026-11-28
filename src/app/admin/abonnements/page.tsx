import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import SubscriptionActions from "./subscription-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Abonnements Pro | GOWINMALL Admin" };

type Row = {
  id: string;
  user_id: string;
  display_name: string;
  city: string;
  status: string;
  amount: number;
  provider_reference: string;
  requested_at: string;
  ends_at: string | null;
  published_offers: number;
};

const card: React.CSSProperties = { background: "white", borderRadius: "14px", padding: "16px", marginBottom: "12px" };

function Frame({ children }: { children: ReactNode }) {
  return (
    <main style={{ minHeight: "100vh", background: "#101b17", padding: "22px 16px 40px", fontFamily: "var(--font-dm-sans)", boxSizing: "border-box" }}>
      <div style={{ maxWidth: "900px", margin: "auto" }}>{children}</div>
    </main>
  );
}

export default async function AdminSubscriptionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: role } = await supabase.rpc("my_admin_role");
  if (!role) redirect("/");
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") redirect("/admin");

  const back = (
    <a href="/admin" style={{ color: "#f5a623", fontWeight: 700, textDecoration: "none" }}>
      ← Retour à l&apos;administration
    </a>
  );
  if (role !== "owner") {
    return (
      <Frame>
        {back}
        <div style={{ ...card, marginTop: "16px" }}>Les abonnements Pro sont réservés au propriétaire.</div>
      </Frame>
    );
  }

  const { data } = await supabase.rpc("admin_pro_subscriptions");
  const rows = (data ?? []) as Row[];
  const pending = rows.filter((r) => r.status === "pending");
  const active = rows.filter((r) => r.status === "active");

  return (
    <Frame>
      {back}
      <h1 style={{ color: "white", fontSize: "24px", margin: "14px 0 6px" }}>Abonnements Pro</h1>
      <p style={{ color: "#9db3a8", fontSize: "14px", lineHeight: 1.6, margin: "0 0 18px" }}>
        Avant de confirmer : vérifiez que l&apos;argent est bien arrivé dans votre compte Mobile Money (référence ci-dessous) et regardez le profil et les offres du vendeur. Le badge dit aux acheteurs que l&apos;équipe a examiné ce vendeur.
      </p>

      <h2 style={{ color: "white", fontSize: "17px", margin: "0 0 10px" }}>À traiter ({pending.length})</h2>
      {pending.length === 0 ? (
        <div style={card}>Aucune demande en attente.</div>
      ) : (
        pending.map((r) => (
          <div key={r.id} style={card}>
            <div style={{ fontWeight: 800, color: "#172d22", fontSize: "16px" }}>
              {r.display_name || "Vendeur sans nom"}
              {r.city ? <span style={{ color: "#68766e", fontWeight: 500, fontSize: "13px" }}> · {r.city}</span> : null}
            </div>
            <div style={{ fontSize: "14px", color: "#26352d", lineHeight: 1.7, margin: "6px 0 12px" }}>
              Montant attendu : <strong>{formatPrice(Number(r.amount), "USD")}</strong>
              <br />
              Référence Mobile Money : <strong>{r.provider_reference}</strong>
              <br />
              Offres publiées : <strong>{Number(r.published_offers)}</strong> · demandé le {new Date(r.requested_at).toLocaleDateString("fr-FR")}
            </div>
            <SubscriptionActions id={r.id} name={r.display_name} />
          </div>
        ))
      )}

      <h2 style={{ color: "white", fontSize: "17px", margin: "22px 0 10px" }}>Actifs ({active.length})</h2>
      {active.length === 0 ? (
        <div style={card}>Aucun abonnement actif.</div>
      ) : (
        active.map((r) => (
          <div key={r.id} style={{ ...card, display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", fontSize: "14px" }}>
            <strong style={{ color: "#172d22" }}>{r.display_name || "Vendeur sans nom"}</strong>
            <span style={{ color: "#26352d" }}>jusqu&apos;au {r.ends_at ? new Date(r.ends_at).toLocaleDateString("fr-FR") : "-"}</span>
          </div>
        ))
      )}
    </Frame>
  );
}
