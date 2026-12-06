#!/usr/bin/env python3
"""Visuels de la refonte (motion design 2D/2.5D) à partir des images fournies par le client.
Usage : BF_MODELES=<cache> studio/.venv/bin/python scripts/preparer_v2.py <menu.png> <pizza.jpg>"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ia_images import agrandir, detourer  # noqa: E402

ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'v2')
os.makedirs(ICI, exist_ok=True)
MENU = Image.open(sys.argv[1]).convert('RGB')
PIZZA = Image.open(sys.argv[2]).convert('RGB')
rng = np.random.default_rng(6)
S = lambda im, n: im.save(os.path.join(ICI, n), **({'quality': 93} if n.endswith('.jpg') else {}))


def zone(m):
    lab, n = ndimage.label(m)
    if n <= 1:
        return m
    return lab == 1 + int(np.argmax(ndimage.sum(m, lab, range(1, n + 1))))


def detoure(box, seuil=0.5):
    im = agrandir(MENU.crop(box))
    m = detourer(im)
    b = ndimage.binary_fill_holes(zone(m > seuil))
    a = np.minimum(ndimage.gaussian_filter(b.astype(np.float32), 1.2), np.clip(m * 1.6, 0, 1) + ndimage.binary_erosion(b, iterations=3))
    out = im.convert('RGBA')
    out.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)))
    return out.crop(out.getbbox())


def fondu(box, bord=0.16):
    im = agrandir(MENU.crop(box))
    a = np.asarray(im, dtype=np.int16)
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = lambda t: (lambda u: u * u * (3 - 2 * u))(np.clip(t, 0, 1))
    al = r(xx / (W * bord)) * r((W - 1 - xx) / (W * bord)) * r(yy / (H * bord * 0.8)) * r((H - 1 - yy) / (H * bord * 0.9))
    vert = ndimage.binary_dilation((a[..., 1] > a[..., 0] + 25) & (a[..., 1] > a[..., 2] + 25), iterations=6)
    al *= 1 - ndimage.gaussian_filter(vert.astype(np.float32), 4)
    out = im.convert('RGBA')
    out.putalpha(Image.fromarray((np.clip(al, 0, 1) * 255).astype(np.uint8)))
    return out


# produits issus de la carte officielle (sans prix)
S(detoure((0, 505, 147, 640)), 'tacos.png')
for n, b in {'americain': (468, 1153, 658, 1238), 'classic': (702, 1153, 892, 1238), 'honey': (468, 1327, 658, 1413), 'double': (702, 1327, 892, 1413)}.items():
    S(fondu(b), f'smash-{n}.png')
for n, b in {'escalope': (40, 708, 150, 768), 'viande-hachee': (172, 708, 288, 768), 'cordon-bleu': (300, 704, 416, 768),
             'tenders': (40, 790, 150, 850), 'nuggets': (172, 790, 288, 850), 'chicken-pane': (300, 790, 416, 850)}.items():
    S(detoure(b, 0.4), f'{n}.png')
g = agrandir(MENU.crop((112, 1524, 398, 1602)))
S(g.convert('RGB'), 'gratin.jpg')
S(g.resize((540, 960)).filter(ImageFilter.GaussianBlur(28)).resize((1080, 1920), Image.BICUBIC), 'gratin-flou.jpg')
# pizza : macro (photo réelle, perspective) agrandie x4
S(agrandir(PIZZA.crop((0, 505, 720, 1052))), 'pizza-macro.jpg')
S(Image.open(os.path.join(ICI, '..', 'produits', 'pizza-boisee.jpg')).convert('RGB'), 'pizza-dessus.jpg')

# bokeh chaud (2 couches), grain, vapeur — déterministes
for k, (n, rmin, rmax) in enumerate([(26, 30, 90), (14, 70, 170)]):
    W, H = 1400, 2400
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for i in range(n):
        x, y, r = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(rmin, rmax)
        c = [(255, 190, 90), (255, 140, 60), (255, 220, 150), (227, 60, 40)][i % 4]
        d = Image.new('RGBA', (int(r * 2) + 4,) * 2, (0, 0, 0, 0))
        ImageDraw.Draw(d).ellipse((2, 2, r * 2 + 2, r * 2 + 2), fill=c + (int(rng.uniform(40, 110)),), outline=c + (150,), width=3)
        im.alpha_composite(d.filter(ImageFilter.GaussianBlur(r * (0.08 + 0.12 * k))), (int(x - r), int(y - r)))
    S(im, f'bokeh-{k}.png')
gr = (rng.normal(128, 40, (256, 256))).clip(0, 255).astype(np.uint8)
S(Image.merge('RGBA', [Image.fromarray(gr)] * 3 + [Image.fromarray(np.full((256, 256), 22, np.uint8))]), 'grain.png')
v = Image.new('L', (600, 1000), 0)
dv = ImageDraw.Draw(v)
for i in range(40):
    t = i / 40
    x = 300 + np.sin(t * 7) * 90 * t
    dv.ellipse((x - 120 * (0.5 + t), 1000 - t * 950 - 110, x + 120 * (0.5 + t), 1000 - t * 950 + 110), fill=int(70 * np.sin(t * np.pi)))
v = v.filter(ImageFilter.GaussianBlur(40))
S(Image.merge('RGBA', [Image.new('L', v.size, 255)] * 3 + [v]), 'vapeur.png')
print('ok', sorted(os.listdir(ICI)))
