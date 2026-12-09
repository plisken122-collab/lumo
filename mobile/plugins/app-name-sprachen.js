/* v29: Name unter dem Symbol auf dem Handy in der Sprache des Geraets,
   z. B. "Diralo Übersetzer" / "Diralo Tradutor". Play zeigte: nur ~1 von 4
   Installationen wird geoeffnet - "Diralo" allein sagt nicht, wofuer die
   App ist. Standard (unbekannte Sprache) = Englisch. */
const fs = require("fs");
const path = require("path");
const { withDangerousMod, withStringsXml, AndroidConfig } = require("expo/config-plugins");

const STANDARD = "Diralo Translator";
const NAMEN = {
  de: "Diralo Übersetzer",
  pt: "Diralo Tradutor",
  es: "Diralo Traductor",
  fr: "Diralo Traducteur",
  it: "Diralo Traduttore",
  nl: "Diralo Vertaler",
  pl: "Diralo Tłumacz",
  ro: "Diralo Traducător",
  el: "Diralo Μεταφραστής",
  tr: "Diralo Çevirmen",
  ru: "Diralo Переводчик",
  uk: "Diralo Перекладач",
  ar: "Diralo مترجم",
  ur: "Diralo مترجم",
  hi: "Diralo अनुवादक",
  ne: "Diralo अनुवादक",
  bn: "Diralo অনুবাদক",
  pa: "Diralo ਅਨੁਵਾਦਕ",
  ja: "Diralo 翻訳",
};

function xml(name) {
  const s = name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "\\'");
  return `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <string name="app_name">${s}</string>\n</resources>\n`;
}

module.exports = function appNameSprachen(config) {
  config = withStringsXml(config, (cfg) => {
    cfg.modResults = AndroidConfig.Strings.setStringItem(
      [{ $: { name: "app_name", translatable: "true" }, _: STANDARD }],
      cfg.modResults
    );
    return cfg;
  });
  return withDangerousMod(config, [
    "android",
    async (cfg) => {
      const res = path.join(cfg.modRequest.platformProjectRoot, "app", "src", "main", "res");
      for (const [sprache, name] of Object.entries(NAMEN)) {
        const ordner = path.join(res, "values-" + sprache);
        fs.mkdirSync(ordner, { recursive: true });
        fs.writeFileSync(path.join(ordner, "app_name.xml"), xml(name), "utf8");
      }
      return cfg;
    },
  ]);
};
