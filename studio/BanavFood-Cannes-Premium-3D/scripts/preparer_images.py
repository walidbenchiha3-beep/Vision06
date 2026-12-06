#!/usr/bin/env python3
"""Prépare les visuels officiels BANAV FOOD à partir des 3 images fournies :
  - la carte (menu) → logo détouré + photos des produits (sans les prix)
  - la photo de la pizza boisée → vue de dessus redressée (2048×2048)
Usage : BF_MODELES=<dossier cache> studio/.venv/bin/python scripts/preparer_images.py <menu.png> <pizza.jpg>
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ia_images import agrandir, detourer  # noqa: E402

ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MENU = Image.open(sys.argv[1]).convert('RGB')
PIZZA = Image.open(sys.argv[2]).convert('RGB')
os.makedirs(os.path.join(ICI, 'assets', 'logo'), exist_ok=True)
os.makedirs(os.path.join(ICI, 'assets', 'produits'), exist_ok=True)
DBG = os.environ.get('BF_DEBUG')


def plus_grande_zone(m):
    lab, n = ndimage.label(m)
    if n <= 1:
        return m
    tailles = ndimage.sum(m, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(tailles)))


def decoupe(img, seuil=0.5, sans_vert=False, remplir=True):
    """RGBA détouré : masque ISNet, plus grande zone, trous bouchés, bord adouci."""
    m = detourer(img)
    b = m > seuil
    if sans_vert:  # retire le texte vert de la carte (noms des produits)
        a = np.asarray(img, dtype=np.int16)
        vert = (a[..., 1] > a[..., 0] + 25) & (a[..., 1] > a[..., 2] + 25)
        b &= ~ndimage.binary_dilation(vert, iterations=3)
    b = plus_grande_zone(b)
    if remplir:
        b = ndimage.binary_fill_holes(b)
    alpha = Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
    # conserve la douceur d'ISNet sur le contour
    al = np.minimum(np.asarray(alpha, np.float32), np.maximum(m * 255 * 1.4, 0) + (b * 255) * 0.0 + 255 * ndimage.binary_erosion(b, iterations=2))
    out = img.convert('RGBA')
    out.putalpha(Image.fromarray(np.clip(al, 0, 255).astype(np.uint8)))
    return out.crop(out.getbbox())


# ---------- logo ----------
logo = agrandir(MENU.crop((298, 0, 642, 316)))
logo_rgba = decoupe(logo, 0.35)
l2 = logo_rgba.resize((logo_rgba.width * 2, logo_rgba.height * 2), Image.LANCZOS)
l2.save(os.path.join(ICI, 'assets', 'logo', 'logo-banav-food.png'))
cote = int(max(l2.size) * 1.22)
carre = Image.new('RGBA', (cote, cote), (0, 0, 0, 0))
carre.paste(l2, ((cote - l2.width) // 2, (cote - l2.height) // 2), l2)
carre.resize((1024, 1024), Image.LANCZOS).save(os.path.join(ICI, 'assets', 'logo', 'logo-banav-food-carre.png'))
print('logo', l2.size)

# ---------- pizza boisée : ellipse en perspective → disque vu de dessus ----------
m = detourer(PIZZA) > 0.5
m = ndimage.binary_fill_holes(plus_grande_zone(m))
ys, xs = np.nonzero(m)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
largeurs = m.sum(axis=1)
y_large = int(np.argmax(largeurs))  # ligne la plus large ≈ centre de l'ellipse
cx = (x0 + x1) / 2
a_ = (x1 - x0) / 2
b_haut = y_large - y0
b_bas = y1 - y_large
print('pizza bbox', x0, x1, y0, y1, 'ligne large', y_large, 'b haut/bas', b_haut, b_bas)
# redressement : chaque moitié (lointaine / proche) est étirée séparément pour devenir un demi-disque
N = 2048
R = N / 2 * 0.985
src = np.asarray(PIZZA, np.float32)
gy, gx = np.mgrid[0:N, 0:N].astype(np.float32)
u = (gx - N / 2) / R
v = (gy - N / 2) / R
sx = cx + u * a_
b_eff = np.where(v < 0, b_haut, b_bas)  # la moitié proche s'arrête au bord de la photo
sy = y_large + v * b_eff
from scipy.ndimage import map_coordinates  # noqa: E402
plan = np.stack([map_coordinates(src[..., c], [sy, sx], order=3, mode='nearest') for c in range(3)], axis=-1)
pz = Image.fromarray(np.clip(plan, 0, 255).astype(np.uint8))
pz.save(os.path.join(ICI, 'assets', 'produits', 'pizza-boisee.jpg'), quality=95)


# ---------- cartes produits 960×1200 ----------
def fond_carte(w=960, h=1200, teinte=(200, 40, 30)):
    g = np.zeros((h, w, 3), np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w / 2) / w) ** 2 + ((yy - h * 0.46) / h) ** 2)
    base = np.array([12, 8, 7], np.float32)
    lueur = np.array(teinte, np.float32)
    k = np.clip(1 - d / 0.62, 0, 1) ** 2.2
    g[:] = base + lueur[None, None] * k[..., None] * 0.55
    # sol : léger dégradé chaud
    sol = np.clip((yy - h * 0.70) / (h * 0.3), 0, 1)[..., None]
    g = g * (1 - sol * 0.35) + np.array([30, 18, 12]) * sol * 0.35
    return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).convert('RGBA')


def carte_produit(rgba, nom_fichier, teinte=(200, 40, 30), largeur=0.84, centre_y=0.53):
    c = fond_carte(teinte=teinte)
    W, H = c.size
    s = min(W * largeur / rgba.width, H * 0.66 / rgba.height)
    p = rgba.resize((int(rgba.width * s), int(rgba.height * s)), Image.LANCZOS)
    # ombre portée elliptique sous le produit
    ombre = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(ombre)
    bas = int(H * centre_y + p.height / 2)
    d.ellipse((W / 2 - p.width * 0.46, bas - 26, W / 2 + p.width * 0.46, bas + 30), fill=170)
    ombre = ombre.filter(ImageFilter.GaussianBlur(26))
    noir = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    c = Image.composite(noir, c, ombre)
    c.alpha_composite(p, (int(W / 2 - p.width / 2), int(H * centre_y - p.height / 2)))
    c.convert('RGB').save(os.path.join(ICI, 'assets', 'produits', nom_fichier), quality=94)
    if DBG:
        print('carte', nom_fichier, p.size)


def depuis_menu(box, **kw):
    return decoupe(agrandir(MENU.crop(box)), **kw)


def fondu_menu(box, bord=0.16):
    """Burgers sur fond sombre : le détourage perd la viande, on garde donc la photo
    entière avec des bords fondus dans le noir de la carte ; texte vert du nom effacé."""
    im = agrandir(MENU.crop(box))
    a = np.asarray(im, dtype=np.int16)
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    def rampe(t):
        t = np.clip(t, 0, 1)
        return t * t * (3 - 2 * t)
    al = rampe(xx / (W * bord)) * rampe((W - 1 - xx) / (W * bord)) * rampe(yy / (H * bord * 0.8)) * rampe((H - 1 - yy) / (H * bord * 0.9))
    vert = (a[..., 1] > a[..., 0] + 25) & (a[..., 1] > a[..., 2] + 25)
    vert = ndimage.binary_dilation(vert, iterations=6)
    al = al * (1 - ndimage.gaussian_filter(vert.astype(np.float32), 4))
    out = im.convert('RGBA')
    out.putalpha(Image.fromarray((np.clip(al, 0, 1) * 255).astype(np.uint8)))
    return out


carte_produit(depuis_menu((0, 505, 147, 640)), 'french-tacos.jpg', teinte=(210, 120, 40))
carte_produit(fondu_menu((468, 1153, 658, 1238)), 'smash-americain.jpg')
carte_produit(fondu_menu((468, 1327, 658, 1413)), 'smash-honey.jpg', teinte=(220, 150, 30))
carte_produit(fondu_menu((702, 1327, 892, 1413)), 'smash-double.jpg', teinte=(200, 70, 30))
carte_produit(fondu_menu((702, 1153, 892, 1238)), 'smash-classic.jpg', teinte=(190, 50, 40))
# viandes du tacos : le panneau de la carte (photos + noms, sans prix), en vignette arrondie
pan = agrandir(MENU.crop((22, 692, 424, 858))).convert('RGBA')
masque = Image.new('L', pan.size, 0)
ImageDraw.Draw(masque).rounded_rectangle((0, 0, pan.width - 1, pan.height - 1), 36, fill=255)
pan.putalpha(masque)
carte_produit(pan, 'tacos-viandes.jpg', teinte=(40, 140, 60), largeur=0.92, centre_y=0.5)
# pizza boisée vue en photo (carte du carrousel), recadrée sur la photo d'origine
pc = PIZZA.crop((int(x0 - 10), int(y0 - 10), int(x1 + 10), int(min(PIZZA.height, y1 + 10)))).convert('RGBA')
pc = agrandir(pc.convert('RGB')).convert('RGBA')
mk = Image.new('L', pc.size, 0)
ImageDraw.Draw(mk).rounded_rectangle((0, 0, pc.width - 1, pc.height - 1), 60, fill=255)
pc.putalpha(mk)
carte_produit(pc, 'pizza-boisee-carte.jpg', teinte=(220, 120, 50), largeur=0.94, centre_y=0.5)
print('ok')
