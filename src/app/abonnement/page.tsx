import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import SellerBadges from "@/components/SellerBadges";
import { Badge, BORDER, card, formatDate, GREEN, h2, MUTED, Shell, sub, TEXT } from "../dashboard/ui";
import RequestForm from "./request-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Abonnement Pro | GOWINMALL" };

type Sub = { id: string; status: string; provider_reference: string; reject_reason: string | null; requested_at: string; ends_at: string | null };

const benefits = [
  "Le badge « Certificat pro » sur toutes vos offres, dans le catalogue et sur vos fiches.",
  "Un examen de votre profil et de vos offres par l'équipe GOWINMALL avant l'activation.",
  "Valable pour la durée indiquée ci-dessous, à renouveler vous-même : il n'y a pas de prélèvement automatique.",
];

export default async function ProPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [settingsRes, subsRes, methodsRes, offersRes, identityRes] = await Promise.all([
    supabase.from("platform_settings").select("key, int_value").in("key", ["pro_price_usd_cents", "pro_period_days"]),
    supabase.from("pro_subscriptions").select("id, status, provider_reference, reject_reason, requested_at, ends_at").eq("user_id", user.id).order("requested_at", { ascending: false }).limit(10),
    supabase.from("platform_payment_methods").select("label, instructions").eq("active", true).order("sort_order"),
    supabase.from("offers").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "published"),
    supabase.from("identity_documents").select("status").eq("user_id", user.id).eq("status", "approved").limit(1),
  ]);

  const settings = new Map((settingsRes.data ?? []).map((s) => [s.key as string, Number(s.int_value)]));
  const price = settings.get("pro_price_usd_cents") ?? 1500;
  const days = settings.get("pro_period_days") ?? 30;
  const subs = (subsRes.data ?? []) as Sub[];
  const now = Date.now();
  const active = subs
    .filter((s) => s.status === "active" && s.ends_at && new Date(s.ends_at).getTime() > now)
    .sort((a, b) => new Date(b.ends_at as string).getTime() - new Date(a.ends_at as string).getTime())[0];
  const pending = subs.find((s) => s.status === "pending");
  const lastRejected = !pending && !active ? subs.find((s) => s.status === "rejected") : undefined;
  const methods = (methodsRes.data ?? []) as { label: string; instructions: string }[];
  const hasOffer = (offersRes.count ?? 0) > 0;
  const verified = (identityRes.data ?? []).length > 0;
  const canRequest = hasOffer && verified && !pending;

  return (
    <Shell active="vendre">
      <a href="/vendre" style={{ color: MUTED, fontSize: "13px", fontWeight: 600 }}>
        ← Mes offres
      </a>
      <h1 style={{ margin: "8px 0 4px", fontSize: "24px", color: TEXT }}>Abonnement Pro</h1>
      <p style={{ margin: "0 0 18px", fontSize: "14px", color: MUTED }}>Affichez le badge « Certificat pro » sur vos offres.</p>

      <section style={card}>
        <div style={{ marginBottom: "10px" }}>
          <SellerBadges badges={[{ key: "certificat_pro", label: "Certificat pro", description: "", tone: "green" }]} />
        </div>
        <div style={{ fontSize: "30px", fontWeight: 800, color: TEXT }}>
          {formatPrice(price, "USD")} <span style={{ fontSize: "15px", fontWeight: 600, color: MUTED }}>pour {days} jours</span>
        </div>
        <ul style={{ margin: "14px 0 0", padding: "0 0 0 18px", fontSize: "14px", lineHeight: 1.7, color: "#26352d" }}>
          {benefits.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <p style={{ ...sub, margin: "14px 0 0" }}>
          Le Certificat pro est un abonnement : il ne remplace pas les badges gagnés comme « Vendeur fidèle ». L&apos;équipe peut refuser une demande si le profil ou les offres ne sont pas sérieux ; vous seriez alors remboursé.
        </p>
      </section>

      {active && (
        <section style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ fontSize: "14px", lineHeight: 1.5 }}>
            <strong style={{ color: TEXT }}>Votre abonnement est actif</strong>
            <div style={{ color: MUTED }}>Jusqu&apos;au {formatDate(active.ends_at as string)}. Vous pouvez demander le renouvellement dès maintenant : il s&apos;ajoute à la fin de la période en cours.</div>
          </div>
          <Badge tone="ok">Actif</Badge>
        </section>
      )}

      {pending && (
        <section style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ fontSize: "14px", lineHeight: 1.5 }}>
            <strong style={{ color: TEXT }}>Demande en cours d&apos;examen</strong>
            <div style={{ color: MUTED }}>Référence {pending.provider_reference}, envoyée le {formatDate(pending.requested_at)}. Vous serez prévenu par notification.</div>
          </div>
          <Badge tone="wait">En attente</Badge>
        </section>
      )}

      {lastRejected && (
        <section style={{ ...card, fontSize: "14px", lineHeight: 1.5 }}>
          <strong style={{ color: TEXT }}>Votre dernière demande n&apos;a pas été acceptée</strong>
          <div style={{ color: MUTED }}>{lastRejected.reject_reason || "L'équipe n'a pas pu la valider."}</div>
        </section>
      )}

      <section style={card}>
        <h2 style={h2}>{active ? "Renouveler" : "Demander le Certificat pro"}</h2>
        {!verified ? (
          <p style={{ ...sub, margin: 0 }}>
            Faites d&apos;abord vérifier votre identité. <a href="/verification" style={{ color: GREEN, fontWeight: 700 }}>Vérifier mon identité</a>
          </p>
        ) : !hasOffer ? (
          <p style={{ ...sub, margin: 0 }}>
            Publiez au moins une offre : l&apos;équipe l&apos;examine avant d&apos;activer le badge. <a href="/vendre/nouvelle" style={{ color: GREEN, fontWeight: 700 }}>Créer une offre</a>
          </p>
        ) : pending ? (
          <p style={{ ...sub, margin: 0 }}>Une demande est déjà en cours. Attendez la réponse de l&apos;équipe.</p>
        ) : (
          <>
            <p style={sub}>1. Envoyez {formatPrice(price, "USD")} à GOWINMALL, avec l&apos;un de ces moyens. 2. Entrez la référence reçue par SMS. 3. L&apos;équipe vérifie le paiement et vos offres.</p>
            <div style={{ marginBottom: "14px" }}>
              {methods.map((m, i) => (
                <div key={m.label} style={{ padding: "10px 0", borderTop: i === 0 ? "none" : `1px solid ${BORDER}`, fontSize: "14px" }}>
                  <strong style={{ color: TEXT }}>{m.label}</strong>
                  <div style={{ color: MUTED }}>{m.instructions}</div>
                </div>
              ))}
            </div>
            {canRequest && <RequestForm renew={Boolean(active)} />}
          </>
        )}
      </section>
    </Shell>
  );
}
