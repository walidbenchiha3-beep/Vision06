"""Prépare les visuels du site à partir des ressources officielles (carte, photo pizza, logo) -> public/images/*.webp
Usage : BF_MODELES=<cache> ../.venv/bin/python scripts/preparer-images.py <carte.png>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', '..', 'BanavFood-Cannes-Premium-3D', 'scripts'))
from ia_images import agrandir, detourer  # noqa: E402
OUT = os.path.join(ICI, '..', 'public', 'images'); os.makedirs(OUT, exist_ok=True)
SRC = os.path.join(ICI, '..', '..', 'BanavFood-Cannes-Premium-3D', 'assets')
MENU = Image.open(sys.argv[1]).convert('RGB')
W = lambda im, n, q=84: im.save(os.path.join(OUT, n + '.webp'), 'WEBP', quality=q, method=6)

def detoure(box, seuil=0.45):
    im = agrandir(MENU.crop(box)); m = detourer(im)
    lab, n = ndimage.label(m > seuil)
    b = lab == 1 + int(np.argmax(ndimage.sum(m > seuil, lab, range(1, n + 1)))) if n > 1 else m > seuil
    b = ndimage.binary_fill_holes(b)
    a = np.minimum(ndimage.gaussian_filter(b.astype(np.float32), 1.2), np.clip(m * 1.6, 0, 1) + ndimage.binary_erosion(b, iterations=3))
    o = im.convert('RGBA'); o.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)))
    return o.crop(o.getbbox())

# burgers à la carte (photos de la carte officielle, étiquettes de prix exclues)
cols = [(458, 592), (622, 752), (784, 916)]; rows = [(530, 620), (676, 766), (822, 912), (970, 1060)]
noms = [['chicken-beef', 'chicken-b', 'cheese-b'], ['chicken-lux', 'geant', 'double-cheese'], ['fish', 'the-big', 'double-cheese-bacon'], ['toasty', 'bg-cheese', 'triple-cheese']]
for r, (y0, y1) in enumerate(rows):
    for c, (x0, x1) in enumerate(cols):
        im = agrandir(MENU.crop((x0, y0, x1, y0 + int((y1 - y0) * 0.70))))
        W(im.resize((im.width * 3 // 2, im.height * 3 // 2), Image.LANCZOS), 'burger-' + noms[r][c])
# smash burgers (déjà préparés), tacos, viandes, gratin
V2 = os.path.join(SRC, 'v2')
for n in ['smash-americain', 'smash-classic', 'smash-honey', 'smash-double', 'tacos', 'escalope', 'viande-hachee', 'cordon-bleu', 'tenders', 'nuggets', 'chicken-pane']:
    W(Image.open(os.path.join(V2, n + '.png')), n)
W(Image.open(os.path.join(V2, 'gratin.jpg')), 'gratinage')
W(Image.open(os.path.join(V2, 'pizza-macro.jpg')).resize((1600, 1216), Image.LANCZOS), 'pizza-boisee-macro', 80)
# garnitures
for n, b in {'tomate': (22, 925, 84, 985), 'salade': (160, 922, 232, 985), 'oignons': (304, 925, 362, 985)}.items():
    W(detoure(b, 0.4), n)
# pizza boisée : disque détouré (photo réelle redressée)
p = Image.open(os.path.join(SRC, 'produits', 'pizza-boisee.jpg')).convert('RGB').resize((1400, 1400), Image.LANCZOS).convert('RGBA')
mk = Image.new('L', (1400, 1400), 0); ImageDraw.Draw(mk).ellipse((14, 14, 1386, 1386), fill=255)
p.putalpha(mk.filter(ImageFilter.GaussianBlur(3))); W(p, 'pizza-boisee', 86)
# logo
W(Image.open(os.path.join(SRC, 'logo', 'logo-banav-food.png')), 'logo-banav-food', 90)
Image.open(os.path.join(SRC, 'logo', 'logo-banav-food-carre.png')).resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, '..', 'icon.png'))
print(sorted(os.listdir(OUT)))
