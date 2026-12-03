import SiteHeader from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import { commissionOf, formatPrice, formatRate, offerTypeLabels } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Comment ça marche et tarifs | GOWINMALL",
  description: "Les étapes pour acheter et vendre sur GOWINMALL, et les frais appliqués.",
};

const card: React.CSSProperties = {
  background: "white",
  padding: "22px 20px",
  borderRadius: "16px",
  boxShadow: "0 8px 35px #0000000d",
  marginBottom: "16px",
};

const buyerSteps = [
  "Créez un compte (gratuit) et parcourez le catalogue.",
  "Cliquez sur « Commander » : une commande est créée.",
  "Payez GOWINMALL avec l'un des moyens indiqués, puis déclarez votre paiement avec la référence de la transaction.",
  "L'équipe vérifie votre paiement.",
  "Produit digital : vous accédez à votre achat sur la page de la commande. Produit physique ou service : le vendeur vous livre, vous confirmez la réception.",
];

const sellerSteps = [
  "Créez un compte et faites vérifier votre identité.",
  "Indiquez où recevoir votre argent (Mobile Money ou compte bancaire).",
  "Publiez votre offre : le détail des frais est affiché avant la publication.",
  "Quand un acheteur paie, GOWINMALL vérifie le paiement.",
  "GOWINMALL vous reverse le prix moins la commission : dès la confirmation pour un produit digital, après la confirmation de réception de l'acheteur pour un produit physique ou un service.",
];

const goodToKnow = [
  "Vous payez GOWINMALL, pas directement le vendeur. Ne payez jamais en dehors du site.",
  "Personne ne peut garantir un revenu : vos gains dépendent de votre travail.",
  "Les reversements sont envoyés à la main par l'équipe : un délai est possible.",
  "Les frais éventuels de l'opérateur Mobile Money (envoi, retrait) ne sont pas inclus dans les commissions ci-dessus.",
  "Le paiement est vérifié par l'équipe : un délai est possible avant la confirmation.",
  "Vous pouvez annuler une commande tant que vous n'avez pas déclaré votre paiement. Ensuite, contactez l'équipe.",
  "Les conditions complètes sont dans les conditions d'utilisation.",
];

const missionSteps = [
  "Un client publie une mission avec son prix (rubrique Missions).",
  "Les personnes dont l'identité est vérifiée postulent, et le client choisit celle qu'il préfère.",
  "Le client paie GOWINMALL, puis l'équipe vérifie le paiement. Le travailleur commence seulement après cette confirmation.",
  "Le travailleur livre, puis le client valide le travail.",
  "GOWINMALL reverse au travailleur le prix de la mission moins la commission du type « Service » indiquée ci-dessus.",
];

export default async function HowItWorksPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("fee_schedule")
    .select("offer_type, rate_bps")
    .order("offer_type");
  const fees = data ?? [];
  const { data: settingsData } = await supabase
    .from("platform_settings")
    .select("key, int_value")
    .in("key", ["affiliate_share_bps", "affiliate_window_months", "pro_price_usd_cents", "pro_period_days"]);
  const settings = new Map((settingsData ?? []).map((s) => [s.key as string, Number(s.int_value)]));
  const sharePct = (settings.get("affiliate_share_bps") ?? 3000) / 100;
  const months = settings.get("affiliate_window_months") ?? 6;
  const proPrice = settings.get("pro_price_usd_cents") ?? 1500;
  const proDays = settings.get("pro_period_days") ?? 30;
  const example = 10000; // 100 $ exprimé en cents

  return (
    <main style={{ minHeight: "100vh", background: "#f5f8f5", fontFamily: "var(--font-dm-sans)" }}>
      <SiteHeader />
      <div style={{ maxWidth: "720px", margin: "auto", padding: "24px 15px" }}>
        <h1 style={{ color: "#087443", margin: "0 0 6px" }}>Comment ça marche</h1>
        <p style={{ color: "#68766e", fontSize: "15px", lineHeight: 1.6, marginTop: 0 }}>
          GOWINMALL met en relation acheteurs et vendeurs vérifiés. Voici les étapes et les frais, sans surprise.
        </p>

        <div style={card}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Pour acheter</h2>
          <ol style={{ margin: 0, paddingLeft: "20px", fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            {buyerSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>

        <div style={card}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Pour vendre</h2>
          <ol style={{ margin: 0, paddingLeft: "20px", fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            {sellerSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>

        <div style={card}>
          <h2 style={{ margin: "0 0 6px", fontSize: "18px", color: "#172d22" }}>Tarifs et commissions</h2>
          <p style={{ fontSize: "14px", color: "#68766e", marginTop: 0 }}>
            La commission est prélevée sur le prix de vente, payée par le vendeur. L&apos;acheteur paie le prix affiché.
          </p>
          {fees.map((f) => {
            const commission = commissionOf(example, f.rate_bps);
            return (
              <div key={f.offer_type} style={{ borderTop: "1px solid #e5ebe7", padding: "12px 0", fontSize: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <strong>{offerTypeLabels[f.offer_type] ?? f.offer_type}</strong>
                  <strong style={{ color: "#087443" }}>{formatRate(f.rate_bps)}</strong>
                </div>
                <div style={{ color: "#68766e", marginTop: "4px" }}>
                  Exemple : pour une vente de {formatPrice(example, "USD")}, commission de{" "}
                  {formatPrice(commission, "USD")}, le vendeur reçoit {formatPrice(example - commission, "USD")}.
                </div>
              </div>
            );
          })}
          <div style={{ fontSize: "12px", color: "#68766e", marginTop: "6px" }}>
            Ces tarifs peuvent évoluer ; le tarif appliqué à une commande est celui en vigueur au moment où elle est passée.
          </div>
        </div>

        <div style={card}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Pour faire des missions</h2>
          <ol style={{ margin: 0, paddingLeft: "20px", fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            {missionSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>

        <div style={card}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Votre portefeuille et vos notifications</h2>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            La page Portefeuille montre où en est votre argent : <strong>en attente</strong> (le client a payé, le travail n&apos;est pas encore validé),{" "}
            <strong>à recevoir</strong> (validé : GOWINMALL doit vous l&apos;envoyer) et <strong>déjà reçu</strong>. Le portefeuille est un affichage : il ne garde pas votre argent.
            La petite cloche vous prévient à chaque étape (paiement confirmé, travail livré, reversement envoyé).
          </p>
        </div>

        <div style={card}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Affiliation</h2>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            Chaque utilisateur a un lien personnel (rubrique Affiliation). Quand une personne que vous avez parrainée termine une commande ou une mission, vous recevez{" "}
            {sharePct.toLocaleString("fr-FR")} % de la commission de GOWINMALL sur cette commande, pendant {months} mois après son inscription. Aucune récompense pour une simple
            inscription, ni pour vos propres commandes. Les récompenses sont versées par l&apos;équipe.
          </p>
        </div>

        <div style={card}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Badges et confiance</h2>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            Tous les vendeurs ont leur identité vérifiée. L&apos;équipe peut en plus reconnaître les plus sérieux avec des badges : <strong>Vendeur fidèle</strong> (nombreuses ventes réussies),{" "}
            <strong>Formateur pro</strong> et <strong>Prestataire pro</strong>. Le <strong>Certificat pro</strong> est un abonnement ({formatPrice(proPrice, "USD")} pour {proDays} jours) :
            il n&apos;est activé qu&apos;après examen du profil et des offres du vendeur. C&apos;est un abonnement, pas une ancienneté.
          </p>
        </div>

        <div style={{ ...card, background: "#edf7f0" }}>
          <h2 style={{ margin: "0 0 10px", fontSize: "18px", color: "#172d22" }}>Bon à savoir</h2>
          <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "14px", lineHeight: 1.8, color: "#26352d" }}>
            {goodToKnow.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <div style={{ marginTop: "12px", fontSize: "14px" }}>
            <a href="/conditions" style={{ color: "#087443", fontWeight: 700 }}>Conditions d&apos;utilisation</a>
            {" · "}
            <a href="/confidentialite" style={{ color: "#087443", fontWeight: 700 }}>Confidentialité</a>
          </div>
        </div>
      </div>
    </main>
  );
}
