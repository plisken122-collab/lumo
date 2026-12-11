/* --------------------------------------------------------------------
   Einladungs-Vorschau: diralo.app/e?l=el&v=Carsten#c=CODE

   Messenger (WhatsApp, Telegram, Facebook ...) holen fuer die Link-
   Vorschau nur die Seite selbst - alles hinter dem # sehen sie nicht.
   Frueher zeigte die Vorschau deshalb die allgemeine Startseite auf
   Englisch. Hier bekommt sie Sprache (l) und Namen (v) der Einladung:
   "Carsten: Γράψε μου στο Diralo ..." in der Sprache der eingeladenen
   Person.

   Der Chat-Code bleibt hinter dem # und geht nie an den Server. Ein
   Browser springt sofort weiter auf /#c=CODE&l=..&v=.. - dort laeuft
   alles wie bisher (und zaehlt "Ueber Link").

   Holt ein Vorschau-Dienst die Seite, wurde der Link offenbar wirklich
   verschickt: das zaehlt als "einl_vorschau".
-------------------------------------------------------------------- */
const EINL_TEXT = {"de": "Schreib mit mir in Diralo — jeder in seiner Sprache:", "en": "Write with me in Diralo — everyone in their own language:", "pt-PT": "Fala comigo no Diralo — cada um na sua língua:", "pt-BR": "Fale comigo no Diralo — cada um no seu idioma:", "es": "Escribe conmigo en Diralo — cada uno en su idioma:", "fr": "Écris avec moi sur Diralo — chacun dans sa langue :", "it": "Scrivi con me su Diralo — ognuno nella propria lingua:", "nl": "Schrijf met mij in Diralo — iedereen in zijn eigen taal:", "pl": "Pisz ze mną w Diralo — każdy w swoim języku:", "ru": "Пишите со мной в Diralo — каждый на своём языке:", "uk": "Пишіть зі мною в Diralo — кожен своєю мовою:", "tr": "Diralo'da benimle yaz — herkes kendi dilinde:", "ar": "اكتب معي في Diralo — كل شخص بلغته:", "ja": "Diraloで一緒にチャットしよう。それぞれ自分の言語で話せます：", "hi": "Diralo में मेरे साथ लिखें — हर कोई अपनी भाषा में:", "ur": "Diralo میں میرے ساتھ لکھیں — ہر کوئی اپنی زبان میں:", "fa": "در Diralo با من بنویس — هر کس به زبان خودش:", "bn": "Diralo-তে আমার সাথে লিখুন — সবাই নিজের ভাষায়:", "pa": "ਮੇਰੇ ਨਾਲ Diralo ਵਿੱਚ ਲਿਖੋ — ਹਰ ਕੋਈ ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ:", "ne": "Diralo मा मसँग लेख्नुहोस् — सबैले आफ्नै भाषामा:", "el": "Γράψε μου στο Diralo — ο καθένας στη γλώσσα του:"};

const VORSCHAU_DIENSTE = /whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|slackbot|discordbot|linkedinbot|skypeuripreview|viber|line\/|snapchat|pinterest|embedly|iframely|signal/i;

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function einladungsText(lang) {
  const l = String(lang || "");
  return EINL_TEXT[l] || EINL_TEXT[l.slice(0, 2)] || EINL_TEXT.en;
}

export function einladungsSeite({ lang, von }) {
  const l = EINL_TEXT[lang] ? lang : (EINL_TEXT[String(lang).slice(0, 2)] ? String(lang).slice(0, 2) : "en");
  const name = String(von || "").replace(/[<>]/g, "").trim().slice(0, 30);
  const satz = einladungsText(l).replace(/\s*[:：]\s*$/, "");
  const titel = name && name !== "Gast" ? `${name}: ${satz}` : satz;
  const text = l === "en"
    ? "Diralo translates every message – you write in your language, they read in theirs."
    : EINL_TEXT.en.replace(/\s*:\s*$/, "") + " · Diralo";
  return `<!DOCTYPE html>
<html lang="${escHtml(l)}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${escHtml(titel)}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Diralo">
<meta property="og:title" content="${escHtml(titel)}">
<meta property="og:description" content="${escHtml(text)}">
<meta property="og:image" content="https://diralo.app/og-image-v2.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(titel)}">
<meta name="twitter:description" content="${escHtml(text)}">
<meta name="twitter:image" content="https://diralo.app/og-image-v2.png">
<style>body{font-family:system-ui,sans-serif;background:#0b1f3a;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;text-align:center;padding:24px}a{color:#f5c542;font-weight:700}</style>
</head><body>
<p>${escHtml(titel)}<br><br><a id="weiter" href="/">Diralo</a></p>
<script>
(function () {
  var q = new URLSearchParams(location.search);
  var c = /[#&]c=([^&]+)/.exec(location.hash || "");
  var ziel = "/";
  if (c) {
    ziel = "/#c=" + c[1];
    if (q.get("l")) ziel += "&l=" + encodeURIComponent(q.get("l"));
    if (q.get("v")) ziel += "&v=" + encodeURIComponent(q.get("v"));
  }
  document.getElementById("weiter").href = ziel;
  location.replace(ziel);
})();
</script>
</body></html>`;
}

/* Route anmelden. zaehle/istIntern/take kommen aus server.js. */
export function einladungsRoute(app, { zaehle, istIntern, take }) {
  app.get(/^\/e\/?$/, (req, res) => {
    const ua = String(req.headers["user-agent"] || "");
    if (VORSCHAU_DIENSTE.test(ua) && !istIntern(req) && take(`einlvorschau:${req.ip}`, 20, 60 * 60 * 1000)) {
      zaehle("einl_vorschau");
    }
    res.setHeader("Cache-Control", "no-store");
    res.type("html").send(einladungsSeite({ lang: String(req.query.l || ""), von: String(req.query.v || "") }));
  });
}
