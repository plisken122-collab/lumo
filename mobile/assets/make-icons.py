"""Erzeugt die App-Symbole aus dem Diralo-Logo (brand/export/diralo-marke.png).
Vorher lagen hier noch die Platzhalter aus der Expo-Vorlage (blaues "A")."""
from pathlib import Path
from PIL import Image

HIER = Path(__file__).parent
MARKE = Image.open(HIER.parent.parent / "brand" / "export" / "diralo-marke.png").convert("RGBA")
# Leerraum um die Blase abschneiden
MARKE = MARKE.crop(MARKE.getbbox())
# v29: "A" und "文" in die Blasen, damit man auf dem Handy sofort sieht:
# das ist ein Uebersetzer (Play: nur ~1 von 4 Installationen wird geoeffnet).
from PIL import ImageDraw, ImageFont
_d = ImageDraw.Draw(MARKE)
_d.text((225, 290), "A", font=ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 330), fill=(255, 255, 255, 255), anchor="mm")
_d.text((610, 285), "文", font=ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 250), fill=(255, 255, 255, 255), anchor="mm")


def mitte(groesse, anteil, grund):
    """Blase mittig auf eine Flaeche setzen, Breite = anteil * groesse."""
    c = Image.new("RGBA", (groesse, groesse), grund)
    b = int(groesse * anteil)
    h = int(MARKE.height * b / MARKE.width)
    m = MARKE.resize((b, h), Image.LANCZOS)
    c.alpha_composite(m, ((groesse - b) // 2, (groesse - h) // 2))
    return c


WEISS = (255, 255, 255, 255)
LEER = (0, 0, 0, 0)

# Klassisches Symbol (iOS / Fallback): weisser Grund wie im Play Store
mitte(1024, 0.62, WEISS).convert("RGB").save(HIER / "icon.png")
# Adaptives Android-Symbol: Vordergrund nur im sicheren Kreis (~66 %)
mitte(1024, 0.50, LEER).save(HIER / "android-icon-foreground.png")
Image.new("RGB", (1024, 1024), (255, 255, 255)).save(HIER / "android-icon-background.png")
# Einfarbig (Themen-Symbole, Benachrichtigungen): weisse Silhouette
mono = mitte(1024, 0.50, LEER)
weiss = Image.new("RGBA", mono.size, WEISS)
# Weisse Zeichen als Loecher, sonst verschwinden sie in der Silhouette
alpha = mono.getchannel("A").copy()
for (x, y), (r, g, b, a) in zip(((x, y) for y in range(mono.height) for x in range(mono.width)), mono.getdata()):
    if a and r > 200 and g > 200 and b > 200:
        alpha.putpixel((x, y), 0)
weiss.putalpha(alpha)
weiss.save(HIER / "android-icon-monochrome.png")
# Startbildschirm und Web-Favicon
mitte(1024, 0.55, LEER).save(HIER / "splash-icon.png")
mitte(48, 0.9, LEER).save(HIER / "favicon.png")
print("ok")
