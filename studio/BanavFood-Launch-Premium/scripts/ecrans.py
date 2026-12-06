"""Écrans d'interface (repris des maquettes studio/maquettes-site) -> pages HTML 394x848 à capturer."""
import os, sys
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'maquettes-site')
sys.path.insert(0, M)
cwd = os.getcwd(); os.chdir(M)
import construire as C  # régénère aussi les maquettes (identiques)
os.chdir(cwd)
OUT = os.path.join(M, 'ecrans'); os.makedirs(OUT, exist_ok=True)


def page(nom, corps, h=848, fond='var(--bg)', chrome=True):
    st = C.STATUT + '<div class="ilot"></div>' if chrome else ''
    open(os.path.join(OUT, nom + '.html'), 'w').write(f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{C.CSS}
html,body{{width:394px;height:{h}px;background:transparent}} .ecran{{border-radius:0;height:{h}px;background:{fond}}}</style></head>
<body><div class="ecran">{st}{corps}</div></body></html>'''.replace('url(img/', 'url(../img/').replace('src="img/', 'src="../img/'))


page('accueil', C.E1)
# carte : contenu long sans barre de navigation + calque fixe (statut + navigation)
extra = (C.ligne('geant.jpg', 'Géant', 'Seul 9,50 € · Menu 12,00 €', '9,50 €', 'cover') +
         C.ligne('triple-cheese.jpg', 'Triple Cheese', 'Seul 11,00 € · Menu 13,50 €', '11,00 €', 'cover') +
         '<div class="titre-sec"><b>Tacos</b><span>M · L · XL</span></div>' +
         C.ligne('tacos.png', 'Compose ton tacos', 'M 8,50 € · L 11,50 € · XL 13,50 € — viande, sauce, suppléments', 'dès 8,50 €'))
e2 = C.E2.replace(C.nav('carte'), '')
i = e2.rindex('</div>')
page('carte-long', e2[:i] + extra + e2[i:], h=1500, chrome=True)
page('carte-chrome', C.nav('carte'), fond='transparent', chrome=True)
# personnalisation : 7 états successifs
E3 = C.E3
V = [('escalope.png', 'Escalope de poulet'), ('cordon-bleu.png', 'Cordon bleu')]
G_ON = 'border:1px solid rgba(247,194,26,.5)">'
G_OFF = 'border:1px solid var(--ln);background:var(--card)!important">'
grat_on_chk = '<span style="width:22px;height:22px;border-radius:7px;background:var(--j);color:#1a0f00;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800">✓</span>'
grat_off_chk = '<span style="width:22px;height:22px;border-radius:7px;border:1.5px solid rgba(255,244,230,.3)"></span>'
def etat(n):
    s = E3
    if n < 1: s = s.replace(C.viande(*V[0], True), C.viande(*V[0], False))
    if n < 2: s = s.replace(C.viande(*V[1], True), C.viande(*V[1], False))
    if n < 3: s = s.replace('<span class="chip on">Algérienne</span>', '<span class="chip">Algérienne</span>')
    if n < 4: s = s.replace('<span class="chip on">Biggy</span>', '<span class="chip">Biggy</span>')
    if n < 5: s = s.replace(G_ON, G_OFF, 1).replace(grat_on_chk, grat_off_chk)
    if n < 6: s = s.replace(C.supp('Boursin', '2,00 €', True), C.supp('Boursin', '2,00 €', False))
    prix = '17,00 €' if n >= 6 else '15,00 €' if n == 5 else '11,50 €'
    return s.replace('Ajouter · 17,00 €', 'Ajouter · ' + prix)
DEFIL = lambda x: x.replace('.c3{position:absolute;top:236px', '.c3{position:absolute;top:96px')
for n in range(7):
    page(f'perso-{n}', DEFIL(etat(n)) if n >= 5 else etat(n))
page('perso-4d', DEFIL(etat(4)))
page('panier', C.E4)
page('validation', C.E5)
# 6e écran : WhatsApp avec le récapitulatif
WA_HEAD = '''<div style="position:absolute;top:0;left:0;right:0;height:112px;background:#1f2c33;display:flex;align-items:flex-end;padding:0 16px 12px;gap:12px">
<span style="color:#e9edef">''' + C.ICO['retour'].replace('<svg', '<svg width="22" height="22"') + '''</span>
<img src="img/logo-banav-food-carre.png" style="width:44px;height:44px;border-radius:22px;background:#0d0807;object-fit:contain">
<div><b style="font-size:16px;color:#e9edef">Banav' Food · Cannes</b><div style="font-size:12px;color:#8fa3ad">en ligne</div></div></div>'''
BULLE = '''<div style="position:absolute;right:12px;top:{top}px;width:300px;background:#005c4b;border-radius:16px 4px 16px 16px;padding:12px 14px 8px;font-size:14px;line-height:1.55;color:#e9edef;box-shadow:0 2px 3px rgba(0,0,0,.3)">
<b>🍔 Nouvelle commande · À emporter</b><br>1× Tacos L — escalope de poulet, cordon bleu, algérienne, biggy, gratinage, boursin — 17,00 €<br>2× Smash Classic — 17,00 €<br>1× Chicken Beef menu — 10,50 €<br>
<b>Total : 44,50 €</b><br>Camille Martin · 06 12 34 56 78<br><i style="color:#b9d6cf">Note : sauce à part, s’il vous plaît</i>
<div style="text-align:right;font-size:11px;color:#8fd3c2;margin-top:2px">21:31 ✓✓</div></div>'''
SAISIE = '''<div style="position:absolute;left:8px;right:8px;bottom:34px;display:flex;gap:8px;align-items:center">
<div style="flex:1;height:48px;border-radius:24px;background:#1f2c33;color:{c};display:flex;align-items:center;padding:0 18px;font-size:14.5px">{t}</div>
<div style="width:48px;height:48px;border-radius:24px;background:#00a884;display:flex;align-items:center;justify-content:center">
<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></div></div>'''
FOND = '<div style="position:absolute;inset:0;background:#0b141a url(img/bokeh-0.png) center/700px;opacity:.18"></div><div style="position:absolute;top:126px;left:0;right:0;text-align:center"><span style="background:#182229;color:#8fa3ad;font-size:12px;padding:5px 12px;border-radius:8px">Aujourd’hui</span></div>'
page('wa-0', FOND + WA_HEAD + SAISIE.format(c='#e9edef', t='🍔 Nouvelle commande · À emporter…'), fond='#0b141a')
page('wa-1', FOND + WA_HEAD + BULLE.format(top=170) + SAISIE.format(c='#8fa3ad', t='Message'), fond='#0b141a')
print('ok')
