import { useCallback, useRef, useState } from "react";
import { Platform, Share, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { Btn, Glass, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { CONFIG } from "@/lib/config";
import type { Program } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

/** QR code unique d'inscription : PNG (partage) et PDF A5 prêt à imprimer pour le comptoir. */
export default function QrScreen() {
  const { t } = useTheme();
  const { api, session, can } = useSession();
  const [p, setP] = useState<Program | null>(null);
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const svg = useRef<{ toDataURL: (cb: (d: string) => void) => void } | null>(null);
  useFocusEffect(useCallback(() => { api.program().then(setP).catch(() => {}); }, [api]));
  const base = CONFIG.apiUrl || (Platform.OS === "web" && typeof location !== "undefined" ? location.origin : "https://visionloyalty.app");
  const url = p ? `${base}/c/${p.enrollment_code}` : "";

  const png = () => new Promise<string>((res) => svg.current?.toDataURL((d) => res(d)));

  const downloadPng = async () => {
    try {
      const data = await png();
      if (Platform.OS === "web") {
        const a = document.createElement("a"); a.href = `data:image/png;base64,${data}`; a.download = `qr-${p?.enrollment_code}.png`; a.click(); return;
      }
      const f = new File(Paths.cache, `qr-${p?.enrollment_code}.png`);
      f.create({ overwrite: true }); f.write(data, { encoding: "base64" });
      await Sharing.shareAsync(f.uri, { mimeType: "image/png", dialogTitle: "QR code d'inscription" });
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };

  const downloadPdf = async () => {
    if (!p) return;
    try {
      const data = await png();
      const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
      const html = `<html><head><meta charset="utf-8"><style>@page{size:A5;margin:0}body{margin:0;font-family:-apple-system,Helvetica,Arial;background:${p.color_bg};color:${p.color_fg};height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
        h1{font-size:30px;margin:0 30px 6px}p{opacity:.8;margin:4px 30px;font-size:15px}.qr{background:#fff;padding:18px;border-radius:24px;margin:22px 0}.b{font-weight:700;color:${p.color_accent};font-size:18px}small{position:absolute;bottom:18px;opacity:.5;font-size:10px}</style></head>
        <body><h1>${esc(p.business_name)}</h1><p class="b">Votre carte de fidélité</p><div class="qr"><img src="data:image/png;base64,${data}" width="260" height="260"/></div>
        <p>Scannez avec l'appareil photo, saisissez votre nom</p><p>et ajoutez la carte à Apple Wallet ou Google Wallet.</p><p class="b">${esc(p.reward_label)} · ${p.threshold} ${p.type === "stamps" ? "tampons" : "points"}</p>
        ${can("no_branding") ? "" : "<small>Propulsé par Vision Loyalty</small>"}</body></html>`;
      if (Platform.OS === "web") { await Print.printAsync({ html }); return; }
      const { uri } = await Print.printToFileAsync({ html, width: 420, height: 595 });
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Affiche QR code (PDF)" });
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };

  return (
    <Screen back title="QR code d'inscription" subtitle="À afficher au comptoir ou à partager.">
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {p && (
        <Glass strong style={{ padding: 24, alignItems: "center" }}>
          <View style={{ backgroundColor: "#fff", padding: 16, borderRadius: 22 }}>
            <QRCode value={url} size={220} color="#0B0814" backgroundColor="#FFFFFF" ecl="M" getRef={(c) => (svg.current = c)} />
          </View>
          <Text style={{ color: t.texte, fontWeight: "800", fontSize: 18, marginTop: 16 }}>{p.business_name}</Text>
          <Text style={{ color: t.texte3, marginTop: 4, fontSize: 12 }} selectable>{url}</Text>
        </Glass>
      )}
      {session?.demo && <View style={{ marginTop: 14 }}><Notice text="Démonstration : ce QR pointe vers la page d'inscription publique une fois le serveur déployé." /></View>}
      <Btn label="Télécharger en PNG" icon="download" onPress={downloadPng} style={{ marginTop: 16 }} />
      <Btn label="Affiche PDF à imprimer" icon="doc" variant="soft" onPress={downloadPdf} style={{ marginTop: 10 }} />
      <Btn label="Partager le lien" variant="ghost" onPress={() => Share.share({ message: `Rejoignez le programme de fidélité ${p?.business_name} : ${url}` })} style={{ marginTop: 10 }} />
    </Screen>
  );
}
