#!/usr/bin/env python3
"""Maquettes du futur site de commande Banav' Food Cannes : 5 écrans iPhone présentés en 3D.
Produit 01-accueil.html … 05-validation.html ; rendu PNG via rendu.mjs."""
import os

ICI = os.path.dirname(os.path.abspath(__file__))

CSS = r"""
@font-face{font-family:Anton;src:url(img/Anton-400-normal.woff2)}
@font-face{font-family:Inter;font-weight:500;src:url(img/Inter-500-normal.woff2)}
@font-face{font-family:Inter;font-weight:600;src:url(img/Inter-600-normal.woff2)}
@font-face{font-family:Inter;font-weight:800;src:url(img/Inter-800-normal.woff2)}
@font-face{font-family:Playfair;font-style:italic;font-weight:700;src:url(img/PlayfairDisplay-700-italic.woff2)}
@font-face{font-family:Playfair;font-style:italic;font-weight:800;src:url(img/PlayfairDisplay-800-italic.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
:root{--r:#e3262b;--r2:#ff4a3d;--j:#f7c21a;--c:#fff4e6;--bg:#0d0807;--card:#1a1311;--ln:rgba(255,244,230,.09);--mu:rgba(255,244,230,.55)}
html,body{width:1200px;height:1500px;background:#070404;overflow:hidden;font-family:Inter,sans-serif;color:var(--c)}
.stage{position:absolute;inset:0;overflow:hidden;
 background:radial-gradient(700px 600px at 62% 48%,rgba(227,38,43,.30),transparent 70%),
  radial-gradient(500px 420px at 22% 86%,rgba(247,194,26,.13),transparent 70%),
  radial-gradient(900px 700px at 50% 0%,#1d0f0c,#070404 70%)}
.stage:before{content:"";position:absolute;inset:-100px;background:url(img/bokeh-1.png) center/1500px auto;opacity:.33;filter:blur(2px)}
.stage:after{content:"";position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(transparent,rgba(0,0,0,.65))}
.entete{position:absolute;left:70px;right:70px;top:54px;display:flex;align-items:center;justify-content:space-between;z-index:5}
.marque{display:flex;align-items:center;gap:18px}
.marque img{height:78px;filter:drop-shadow(0 6px 18px rgba(0,0,0,.6))}
.marque b{font-family:Anton;font-size:30px;letter-spacing:.04em;display:block;font-weight:400}
.marque span{white-space:nowrap;font-size:15px;color:var(--mu);letter-spacing:.24em;text-transform:uppercase;font-weight:600}
.etape{text-align:right}
.etape i{font-family:Playfair;font-size:44px;color:var(--j);display:block;line-height:1}
.etape span{font-size:14px;letter-spacing:.32em;text-transform:uppercase;color:var(--mu);font-weight:600}
.pied{position:absolute;left:0;right:0;bottom:34px;text-align:center;font-size:14px;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,244,230,.42);font-weight:600;z-index:5}
/* téléphone */
.scene{position:absolute;left:50%;top:150px;width:418px;height:872px;margin-left:-209px;zoom:1.36;perspective:2200px;z-index:3}
.tel{position:absolute;inset:0;border-radius:66px;transform:rotateY(-11deg) rotateX(3deg) rotateZ(1.2deg);transform-style:preserve-3d;
 background:linear-gradient(135deg,#6b625c,#2b2522 18%,#141110 50%,#3a332f 82%,#7a706a);padding:12px;
 box-shadow:0 0 0 1.5px #000 inset,0 0 0 3px #4a423d inset,40px 60px 90px rgba(0,0,0,.75),12px 18px 30px rgba(0,0,0,.6),-1px -1px 0 rgba(255,255,255,.18)}
.tel:before{content:"";position:absolute;right:-4px;top:200px;width:5px;height:96px;border-radius:3px;background:linear-gradient(90deg,#2a2421,#6f6660)}
.tel:after{content:"";position:absolute;left:-4px;top:170px;width:5px;height:60px;border-radius:3px;background:linear-gradient(90deg,#6f6660,#2a2421);box-shadow:0 90px 0 #3d3531}
.ecran{position:relative;width:394px;height:848px;border-radius:55px;overflow:hidden;background:var(--bg);font-size:14px}
.reflet{position:absolute;inset:0;border-radius:55px;pointer-events:none;z-index:50;
 background:linear-gradient(118deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,.03) 28%,transparent 42%)}
.ilot{position:absolute;left:50%;top:11px;width:122px;height:36px;margin-left:-61px;background:#000;border-radius:20px;z-index:40}
.statut{position:absolute;left:0;right:0;top:0;height:54px;display:flex;align-items:center;justify-content:space-between;padding:4px 30px 0 40px;font-weight:600;font-size:16px;z-index:30}
.statut svg{height:13px;margin-left:6px}
.indic{position:absolute;left:50%;bottom:8px;width:136px;height:5px;margin-left:-68px;border-radius:3px;background:rgba(255,244,230,.85);z-index:40}
.sol{position:absolute;left:50%;top:1330px;width:760px;height:90px;margin-left:-380px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.85),transparent);filter:blur(6px);z-index:2}
/* éléments d'interface */
.pad{padding:0 20px}
.an{font-family:Anton;font-weight:400;letter-spacing:.01em}
.pf{font-family:Playfair;font-style:italic}
.mu{color:var(--mu)}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;height:56px;border-radius:18px;font-weight:800;font-size:16px;letter-spacing:.01em;
 background:linear-gradient(180deg,#ff4b3e,#d8191f);box-shadow:0 12px 28px rgba(227,38,43,.45),0 1px 0 rgba(255,255,255,.35) inset;color:#fff}
.chip{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 13px;border-radius:16px;background:rgba(255,244,230,.07);border:1px solid var(--ln);font-size:12.5px;font-weight:600;white-space:nowrap}
.chip.on{background:rgba(227,38,43,.16);border-color:rgba(255,74,61,.75);color:#fff}
.chip.on:before{content:"✓";font-weight:800;color:var(--r2)}
.carte{background:linear-gradient(180deg,#1e1613,#160f0d);border:1px solid var(--ln);border-radius:22px}
.titre-sec{display:flex;justify-content:space-between;align-items:baseline;margin:18px 0 10px}
.titre-sec b{font-size:17px;font-weight:800}
.titre-sec span{font-size:12px;color:var(--j);font-weight:600}
.nav{position:absolute;left:14px;right:14px;bottom:22px;height:66px;border-radius:26px;display:flex;justify-content:space-around;align-items:center;z-index:35;
 background:rgba(30,22,19,.78);backdrop-filter:blur(18px);border:1px solid rgba(255,244,230,.1);box-shadow:0 10px 30px rgba(0,0,0,.5)}
.nav div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:600;color:var(--mu);position:relative}
.nav div.on{color:var(--j)}
.nav svg{width:23px;height:23px}
.badge{position:absolute;top:-5px;right:2px;min-width:17px;height:17px;border-radius:9px;background:var(--r);color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 4px}
.rond{width:42px;height:42px;border-radius:21px;background:rgba(255,244,230,.08);border:1px solid var(--ln);display:flex;align-items:center;justify-content:center;position:relative}
.rond svg{width:20px;height:20px}
.prix{font-family:Anton;font-size:19px;color:var(--j);letter-spacing:.02em}
.plus{width:34px;height:34px;border-radius:12px;background:var(--r);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;box-shadow:0 6px 14px rgba(227,38,43,.45)}
/* objets flottants hors écran */
.flot{position:absolute;z-index:4}
.ombre-flot{filter:drop-shadow(0 30px 40px rgba(0,0,0,.7)) drop-shadow(0 8px 12px rgba(0,0,0,.5))}
.verre{background:rgba(32,23,20,.72);backdrop-filter:blur(16px);border:1px solid rgba(255,244,230,.14);border-radius:26px;box-shadow:0 30px 60px rgba(0,0,0,.6)}
"""

ICO = {
    'maison': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    'carte': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    'sac': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    'profil': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
    'loupe': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    'retour': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    'coeur': '<svg viewBox="0 0 24 24" fill="#e3262b"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg>',
    'pin': '<svg viewBox="0 0 24 24" fill="#f7c21a" width="13" height="13"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    'fleche': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'wa': '<svg viewBox="0 0 32 32" width="26" height="26"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.2 1.2-4-.3-.4a10.4 10.4 0 0 1-1.6-5.6C5.3 9.9 10.1 5.2 16 5.2s10.6 4.7 10.6 10.4S21.9 26.2 16 26.2zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.9-1.7-2.2-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>',
}

STATUT = ('<div class="statut"><span>21:30</span><span style="display:flex;align-items:center">'
          '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="#fff4e6"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="#fff4e6"/>'
          '<rect x="10" y="3" width="3" height="9" rx="1" fill="#fff4e6"/><rect x="15" y="0" width="3" height="12" rx="1" fill="#fff4e6"/></svg>'
          '<svg viewBox="0 0 16 12"><path d="M8 11.5l2.4-3a3.4 3.4 0 0 0-4.8 0zM3.2 6a6.8 6.8 0 0 1 9.6 0l1.5-1.7a9.2 9.2 0 0 0-12.6 0zM.3 2.8a11 11 0 0 1 15.4 0L16 2.5V2.4A13 13 0 0 0 0 2.4z" fill="#fff4e6"/></svg>'
          '<svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="#fff4e6" opacity=".45"/>'
          '<rect x="2" y="2" width="17" height="9" rx="2" fill="#fff4e6"/><rect x="24.5" y="4.5" width="2" height="4" rx="1" fill="#fff4e6" opacity=".45"/></svg>'
          '</span></div>')


def nav(actif, panier=3):
    items = [('maison', 'Accueil'), ('carte', 'La carte'), ('sac', 'Panier'), ('profil', 'Compte')]
    h = ''
    for k, n in items:
        b = f'<span class="badge">{panier}</span>' if k == 'sac' and panier else ''
        h += f'<div class="{"on" if k == actif else ""}">{ICO[k]}{b}{n}</div>'
    return f'<div class="nav">{h}</div>'


def page(num, nom, sous, ecran, flottants='', fond_extra=''):
    return f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Banav' Food — {nom}</title>
<style>{CSS}{fond_extra}</style></head><body><div class="stage">
<div class="entete"><div class="marque"><img src="img/logo-banav-food.png" alt=""><div><b>BANAV' FOOD</b><span>Cannes · concept web</span></div></div>
<div class="etape"><i>{nom}</i><span>Maquette {num:02d} / 05</span></div></div>
<div class="sol"></div>
{flottants}
<div class="scene"><div class="tel"><div class="ecran">{STATUT}<div class="ilot"></div>{ecran}<div class="indic"></div><div class="reflet"></div></div></div></div>
<div class="pied">Les saveurs lyonnaises, à Cannes · Snapchat : banavfood06</div>
</div></body></html>"""


# ---------------------------------------------------------------- 1. Accueil
E1 = f"""
<style>
.h1top{{position:absolute;top:58px;left:20px;right:20px;display:flex;align-items:center;justify-content:space-between}}
.h1top .id{{display:flex;align-items:center;gap:10px}}
.h1top .id img{{width:46px;height:46px;object-fit:contain}}
.h1top .id b{{display:block;font-size:15px;font-weight:800}}
.h1top .id span{{font-size:12px;color:var(--mu);display:flex;align-items:center;gap:4px}}
.h1top .id span em{{font-style:normal;color:#4ade80}}
.hero{{position:absolute;top:116px;left:14px;right:14px;height:502px;border-radius:32px;overflow:hidden;
 background:radial-gradient(260px 260px at 72% 34%,rgba(247,140,40,.42),transparent 70%),radial-gradient(400px 300px at 20% 100%,rgba(227,38,43,.35),transparent 70%),linear-gradient(160deg,#2a1611,#110a08 60%);
 border:1px solid rgba(255,244,230,.1);box-shadow:0 24px 50px rgba(0,0,0,.55)}}
.hero .piz{{position:absolute;width:300px;height:300px;right:-50px;top:18px;border-radius:50%;background:url(img/pizza-dessus.jpg) center/104%;transform:rotate(-18deg);
 box-shadow:0 0 0 7px rgba(0,0,0,.25),0 30px 50px rgba(0,0,0,.7),0 10px 18px rgba(0,0,0,.55),inset 0 -12px 30px rgba(0,0,0,.35)}}
.hero .vap{{position:absolute;right:20px;top:-60px;width:220px;opacity:.55}}
.hero .tag{{position:absolute;left:20px;top:22px;display:flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:15px;background:var(--j);color:#1a0f00;font-weight:800;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase}}
.hero .txt{{position:absolute;left:22px;right:22px;top:236px}}
.hero .txt i{{font-family:Playfair;font-size:34px;color:var(--c);display:block;line-height:1}}
.hero .txt b{{font-family:Anton;font-weight:400;font-size:78px;line-height:.95;color:var(--j);display:block;letter-spacing:.01em;text-shadow:0 6px 24px rgba(0,0,0,.5)}}
.hero .ing{{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 16px}}
.hero .ing span{{font-size:11.5px;font-weight:600;padding:5px 10px;border-radius:12px;background:rgba(255,244,230,.08);border:1px solid var(--ln)}}
.cats{{position:absolute;top:634px;left:20px;right:0}}
.cats .row{{display:flex;gap:10px}}
.cat{{width:84px;flex:none;border-radius:20px;padding:8px 0 10px;text-align:center;font-size:11.5px;font-weight:700;background:var(--card);border:1px solid var(--ln)}}
.cat.on{{background:linear-gradient(180deg,rgba(227,38,43,.35),rgba(227,38,43,.12));border-color:rgba(255,74,61,.7)}}
.cat div{{height:40px;background-size:contain;background-repeat:no-repeat;background-position:center;margin-bottom:4px}}
</style>
<div class="h1top"><div class="id"><img src="img/logo-banav-food-carre.png" alt=""><div><b>Banav' Food</b><span>{ICO['pin']} Cannes · <em>Ouvert</em></span></div></div>
<div class="rond">{ICO['sac']}<span class="badge">3</span></div></div>
<div class="hero"><img class="vap" src="img/vapeur-0.png" alt=""><div class="piz"></div>
<div class="tag">★ La star de la maison</div>
<div class="txt"><i>La pizza</i><b>BOISÉE</b>
<div class="ing"><span>Poulet</span><span>Poivrons</span><span>Fromage fondant</span><span>Pâte dorée</span></div>
<div class="btn">Commander maintenant {ICO['fleche']}</div></div></div>
<div class="cats"><div class="titre-sec" style="margin:0 20px 10px 0"><b>Nos univers</b><span>Tout voir</span></div>
<div class="row">
<div class="cat on"><div style="background-image:url(img/pizza-dessus.jpg);border-radius:50%;background-size:cover;width:46px;margin:0 auto 4px"></div>Pizzas</div>
<div class="cat"><div style="background-image:url(img/tacos.png)"></div>Tacos</div>
<div class="cat"><div style="background-image:url(img/smash-classic.png);background-size:120%"></div>Smash</div>
<div class="cat"><div style="background-image:url(img/geant.jpg);background-size:cover;border-radius:12px;width:58px;margin:0 auto 4px"></div>Burgers</div>
</div></div>
{nav('maison')}
"""
F1 = """
<img class="flot ombre-flot" src="img/pizza-dessus.jpg" style="left:-150px;top:860px;width:430px;height:430px;border-radius:50%;object-fit:cover;transform:rotate(25deg);filter:blur(5px) drop-shadow(0 30px 40px rgba(0,0,0,.7));opacity:.9">
<div class="flot verre" style="right:62px;top:330px;width:250px;padding:20px 22px;transform:rotate(3deg)">
<div style="font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:var(--j);font-weight:800">Notre incontournable</div>
<div style="font-family:Playfair;font-style:italic;font-size:30px;margin-top:6px">Pizza boisée</div>
<div style="font-size:13.5px;color:var(--mu);margin-top:6px;line-height:1.45">Poulet, poivrons, fromage fondant et pâte dorée à souhait.</div></div>
<div class="flot verre" style="left:70px;top:520px;width:220px;padding:18px 20px;transform:rotate(-4deg)">
<div style="font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:var(--mu);font-weight:800">En un geste</div>
<div style="font-family:Anton;font-size:27px;margin-top:6px;line-height:1.1">COMMANDE<br><span style="color:var(--r2)">EN 3 TAPS</span></div></div>
"""

# ---------------------------------------------------------------- 2. La carte
def ligne(img, nom, desc, prix, fit='contain'):
    return f"""<div class="carte" style="display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:10px">
<div style="width:86px;height:72px;flex:none;border-radius:16px;background:#0a0605 url(img/{img}) center/{fit} no-repeat"></div>
<div style="flex:1;min-width:0"><b style="font-size:15px;font-weight:800">{nom}</b><div class="mu" style="font-size:11.5px;line-height:1.35;margin-top:3px">{desc}</div>
<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px"><span class="prix">{prix}</span></div></div>
<div class="plus">+</div></div>"""


E2 = f"""
<style>
.t2{{position:absolute;top:60px;left:20px;right:20px}}
.t2 h1{{font-family:Anton;font-weight:400;font-size:44px;line-height:1;letter-spacing:.01em}}
.t2 h1 em{{font-style:normal;color:var(--j)}}
.rech{{display:flex;align-items:center;gap:10px;height:48px;border-radius:16px;background:var(--card);border:1px solid var(--ln);padding:0 16px;margin-top:14px;color:var(--mu);font-size:13.5px}}
.rech svg{{width:18px;height:18px}}
.tabs{{display:flex;gap:8px;margin-top:14px;white-space:nowrap}}
.tabs span{{height:36px;padding:0 15px;border-radius:18px;display:flex;align-items:center;font-size:13px;font-weight:700;background:rgba(255,244,230,.06);border:1px solid var(--ln)}}
.tabs span.on{{background:var(--r);border-color:var(--r);box-shadow:0 8px 18px rgba(227,38,43,.4)}}
.vedette{{position:relative;height:172px;border-radius:24px;margin-top:16px;overflow:hidden;background:radial-gradient(200px 160px at 75% 50%,rgba(247,194,26,.35),transparent 70%),linear-gradient(120deg,#2b1510,#120a08);border:1px solid rgba(247,194,26,.25)}}
.vedette img{{position:absolute;right:-16px;top:6px;width:230px;filter:drop-shadow(0 18px 20px rgba(0,0,0,.7))}}
.vedette .c{{position:absolute;left:18px;top:18px;width:170px}}
</style>
<div class="t2"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div class="mu" style="font-size:12px;letter-spacing:.24em;font-weight:700;text-transform:uppercase">Banav' Food · Cannes</div>
<h1>LA <em>CARTE</em></h1></div><div class="rond" style="margin-top:6px">{ICO['sac']}<span class="badge">3</span></div></div>
<div class="rech">{ICO['loupe']}Un burger, un tacos, une sauce…</div>
<div class="tabs"><span class="on">Smash burgers</span><span>Burgers</span><span>Tacos</span><span>Pizzas</span></div>
<div class="vedette"><img src="img/smash-americain.png" alt="">
<div class="c"><div style="display:inline-block;background:var(--j);color:#1a0f00;font-size:10.5px;font-weight:800;letter-spacing:.1em;padding:4px 9px;border-radius:9px">SIGNATURE</div>
<div style="font-family:Anton;font-size:30px;line-height:1.05;margin-top:8px">L'AMÉRICAIN</div>
<div class="mu" style="font-size:11px;line-height:1.35;margin-top:4px">Pain brioché, 2 steaks boucher, cornichons, cheddar, oignon, sauce maison</div>
<div class="prix" style="margin-top:8px;font-size:22px">12,00 €</div></div></div>
<div class="titre-sec"><b>Smash burgers</b><span>4 recettes</span></div>
{ligne('smash-classic.png', 'Classic', 'Pain brioché, steak boucher, cornichons, cheddar, oignon, sauce maison', '8,50 €', '125%')}
{ligne('smash-honey.png', 'Honey', 'Pain brioché, 2 steaks boucher, cheddar, oignon, miel, sauce maison', '12,00 €', '125%')}
{ligne('smash-double.png', 'Double', 'Pain brioché, 2 steaks boucher, cornichons, cheddar, oignon, sauce maison', '10,00 €', '125%')}
<div class="titre-sec"><b>Burgers à la carte</b><span>Seul · Menu</span></div>
{ligne('chicken-beef.jpg', 'Chicken Beef', 'Seul 8,00 € · Menu 10,50 €', '8,00 €', 'cover')}
</div>
{nav('carte')}
"""
F2 = """
<img class="flot ombre-flot" src="img/smash-honey.png" style="left:10px;top:900px;width:330px;transform:rotate(-8deg)">
<div class="flot verre" style="right:52px;top:300px;width:270px;padding:18px 20px;transform:rotate(3deg)">
<div style="font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:var(--j);font-weight:800">Carte complète</div>
<div style="font-size:14px;color:var(--c);line-height:1.6;margin-top:8px">Tacos M · L · XL<br>12 burgers à la carte<br>4 smash burgers<br>10 sauces · 10 suppléments</div></div>
<div class="flot verre" style="right:70px;top:1010px;width:220px;padding:14px 16px;display:flex;align-items:center;gap:12px;transform:rotate(-3deg)">
<div style="width:58px;height:46px;border-radius:12px;background:#0a0605 url(img/triple-cheese.jpg) center/cover"></div>
<div><b style="font-size:14px">Triple Cheese</b><div style="font-family:Anton;color:var(--j);font-size:17px">11,00 €</div></div></div>
"""

# ---------------------------------------------------------------- 3. Personnalisation
def viande(img, nom, on):
    c = 'border-color:rgba(255,74,61,.85);background:linear-gradient(180deg,rgba(227,38,43,.25),rgba(227,38,43,.06))' if on else ''
    ck = '<span style="position:absolute;top:6px;right:6px;width:18px;height:18px;border-radius:9px;background:var(--r);font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center">✓</span>' if on else ''
    return f'<div class="carte" style="position:relative;padding:6px 4px 7px;text-align:center;font-size:10.5px;font-weight:700;border-radius:16px;{c}">{ck}<div style="height:36px;background:url(img/{img}) center/contain no-repeat;margin-bottom:3px"></div>{nom}</div>'


def supp(nom, prix, on, extra=''):
    box = ('background:var(--r);border-color:var(--r)', '✓') if on else ('', '')
    return f"""<div style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid var(--ln)">
<span style="width:22px;height:22px;border-radius:7px;border:1.5px solid rgba(255,244,230,.3);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;{box[0]}">{box[1]}</span>
<span style="flex:1;font-weight:600;font-size:13.5px">{nom}{extra}</span><span style="font-weight:800;color:{'var(--j)' if on else 'var(--mu)'};font-size:13.5px">+{prix}</span></div>"""


E3 = f"""
<style>
.h3{{position:absolute;top:0;left:0;right:0;height:250px;background:radial-gradient(220px 160px at 50% 62%,rgba(247,150,40,.45),transparent 70%),linear-gradient(180deg,#2c1610,#0d0807)}}
.h3 img{{position:absolute;left:50%;top:64px;width:250px;margin-left:-125px;transform:rotate(-8deg);filter:drop-shadow(0 26px 22px rgba(0,0,0,.75))}}
.h3 .rond{{position:absolute;top:58px}}
.c3{{position:absolute;top:236px;left:0;right:0;bottom:0;border-radius:30px 30px 0 0;background:var(--bg);padding:18px 20px 0;box-shadow:0 -14px 30px rgba(0,0,0,.4)}}
.seg{{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}}
.seg div{{border-radius:16px;padding:8px 0;text-align:center;background:var(--card);border:1px solid var(--ln)}}
.seg div b{{font-family:Anton;font-weight:400;font-size:20px;display:block}}
.seg div span{{font-size:11px;color:var(--mu);font-weight:600}}
.seg div.on{{background:linear-gradient(180deg,#ff4b3e,#d8191f);border-color:transparent;box-shadow:0 10px 22px rgba(227,38,43,.45)}}
.seg div.on span{{color:#fff}}
.st{{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 8px}}
.st b{{font-size:14.5px;font-weight:800}}
.st span{{font-size:11px;font-weight:700;color:var(--j);letter-spacing:.04em}}
.bas3{{position:absolute;left:0;right:0;bottom:0;height:108px;padding:14px 20px 0;display:flex;gap:12px;background:linear-gradient(180deg,rgba(13,8,7,.4),#0d0807 35%);z-index:20}}
.qte{{display:flex;align-items:center;gap:14px;height:56px;padding:0 14px;border-radius:18px;background:var(--card);border:1px solid var(--ln);font-weight:800;font-size:16px}}
.qte span{{color:var(--mu);font-size:20px}}
</style>
<div class="h3"><img src="img/tacos.png" alt=""><div class="rond" style="left:20px">{ICO['retour']}</div><div class="rond" style="right:20px">{ICO['coeur']}</div></div>
<div class="c3">
<div style="display:flex;justify-content:space-between;align-items:flex-end"><div><div style="font-family:Anton;font-size:30px;line-height:1">COMPOSE TON TACOS</div>
<div class="mu" style="font-size:12px;margin-top:4px">Généreux, croustillant… et gratiné si tu veux.</div></div></div>
<div class="seg"><div><b>M</b><span>8,50 € · 1 viande</span></div><div class="on"><b>L</b><span>11,50 € · 2 viandes</span></div><div><b>XL</b><span>13,50 € · 3 viandes</span></div></div>
<div class="st"><b>Choisis ta viande</b><span>2 / 2 SÉLECTIONNÉES</span></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px">
{viande('escalope.png', 'Escalope de poulet', True)}{viande('viande-hachee.png', 'Viande hachée', False)}{viande('cordon-bleu.png', 'Cordon bleu', True)}
{viande('tenders.png', 'Tenders', False)}{viande('nuggets.png', 'Nuggets', False)}{viande('chicken-pane.png', 'Chicken pané', False)}</div>
<div class="st"><b>Choisis ta sauce</b><span>2 MAX</span></div>
<div style="display:flex;flex-wrap:wrap;gap:6px"><span class="chip">Mayonnaise</span><span class="chip">Ketchup</span><span class="chip on">Algérienne</span><span class="chip">Harissa</span><span class="chip">Blanche</span>
<span class="chip">BBQ</span><span class="chip">Tartare</span><span class="chip">Curry</span><span class="chip on">Biggy</span><span class="chip">Andalouse</span></div>
<div class="st"><b>Suppléments</b><span>OPTIONNEL</span></div>
<div style="display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:16px;background:linear-gradient(90deg,rgba(247,194,26,.22),rgba(247,194,26,.04));border:1px solid rgba(247,194,26,.5)">
<div style="width:52px;height:38px;border-radius:10px;background:url(img/gratin.jpg) center/cover"></div>
<span style="flex:1;font-weight:800;font-size:14px">Gratinage<div class="mu" style="font-size:11px;font-weight:600">Fromage fondu, doré au four</div></span>
<span style="font-weight:800;color:var(--j)">+3,50 €</span><span style="width:22px;height:22px;border-radius:7px;background:var(--j);color:#1a0f00;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800">✓</span></div>
{supp('Boursin', '2,00 €', True)}{supp('Raclette', '2,00 €', False)}{supp('Bacon', '2,50 €', False)}
</div>
<div class="bas3"><div class="qte"><span>–</span>1<span>+</span></div><div class="btn" style="flex:1">Ajouter · 17,00 €</div></div>
"""
F3 = """
<img class="flot ombre-flot" src="img/cordon-bleu.png" style="left:60px;top:560px;width:220px;transform:rotate(-14deg)">
<img class="flot ombre-flot" src="img/escalope.png" style="left:130px;top:820px;width:170px;transform:rotate(10deg);filter:blur(1.5px) drop-shadow(0 30px 40px rgba(0,0,0,.7))">
<div class="flot verre" style="right:46px;top:330px;width:270px;padding:18px 20px;transform:rotate(3deg)">
<div style="font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:var(--j);font-weight:800">Ta composition</div>
<div style="font-size:13.5px;line-height:1.7;margin-top:8px">Tacos L <span style="float:right">11,50 €</span><br>Escalope · Cordon bleu<br>Algérienne · Biggy<br>Gratinage <span style="float:right">+3,50 €</span><br>Boursin <span style="float:right">+2,00 €</span></div>
<div style="border-top:1px solid var(--ln);margin-top:8px;padding-top:8px;display:flex;justify-content:space-between;font-weight:800"><span>Total</span><span style="font-family:Anton;font-size:20px;color:var(--j);font-weight:400">17,00 €</span></div></div>
<img class="flot ombre-flot" src="img/gratin.jpg" style="right:40px;top:1030px;width:270px;border-radius:24px;transform:rotate(-5deg);border:1px solid rgba(255,244,230,.15)">
"""

# ---------------------------------------------------------------- 4. Panier
def article(img, nom, det, prix, q, fit='contain'):
    return f"""<div class="carte" style="display:flex;gap:12px;padding:12px;margin-bottom:10px">
<div style="width:78px;height:78px;flex:none;border-radius:18px;background:#0a0605 url(img/{img}) center/{fit} no-repeat"></div>
<div style="flex:1;min-width:0"><b style="font-size:15px;font-weight:800">{nom}</b><div class="mu" style="font-size:11.5px;line-height:1.4;margin-top:2px">{det}</div>
<div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px"><span class="prix">{prix}</span>
<span style="display:flex;align-items:center;gap:12px;height:30px;padding:0 10px;border-radius:12px;background:rgba(255,244,230,.07);border:1px solid var(--ln);font-weight:800;font-size:13px"><span class="mu">–</span>{q}<span style="color:var(--r2)">+</span></span></div></div></div>"""


E4 = f"""
<style>
.t4{{position:absolute;top:60px;left:20px;right:20px;bottom:0}}
.mode{{display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:16px;background:var(--card);border:1px solid var(--ln);margin:14px 0}}
.mode span{{height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13.5px;color:var(--mu)}}
.mode span.on{{background:var(--c);color:#1a0f00}}
.recap{{position:absolute;left:0;right:0;bottom:0;padding:16px 20px 30px;border-radius:30px 30px 0 0;background:linear-gradient(180deg,#1f1613,#140d0b);border-top:1px solid rgba(255,244,230,.12);box-shadow:0 -20px 40px rgba(0,0,0,.5);z-index:20}}
.recap .l{{display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:8px}}
</style>
<div class="t4"><div style="display:flex;align-items:center;justify-content:space-between"><div class="rond">{ICO['retour']}</div>
<div style="text-align:center"><div style="font-family:Anton;font-size:24px">MON PANIER</div><div class="mu" style="font-size:12px">3 articles</div></div><div class="rond" style="opacity:.0"></div></div>
<div class="mode"><span>Livraison</span><span class="on">À emporter</span></div>
{article('tacos.png', 'Tacos L', 'Escalope de poulet, cordon bleu · Algérienne, Biggy · Gratinage, Boursin', '17,00 €', 1)}
{article('smash-classic.png', 'Smash Classic', 'Pain brioché, steak boucher, cornichons, cheddar, oignon, sauce maison', '17,00 €', 2, '125%')}
{article('chicken-beef.jpg', 'Chicken Beef · Menu', 'Formule menu', '10,50 €', 1, 'cover')}
<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;border:1px dashed rgba(247,194,26,.45);background:rgba(247,194,26,.06);font-size:12.5px">
<span style="font-size:18px">✦</span><span style="flex:1"><b>Ajouter un gratinage</b> à ton Smash ?</span><span style="font-weight:800;color:var(--j)">+3,50 €</span></div>
</div>
<div class="recap">
<div class="l"><span class="mu">Sous-total</span><span style="font-weight:700">44,50 €</span></div>
<div class="l"><span class="mu">Retrait</span><span style="font-weight:700">Banav' Food · Cannes</span></div>
<div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--ln);padding-top:10px;margin:4px 0 14px">
<b style="font-size:16px">Total</b><span style="font-family:Anton;font-size:34px;color:var(--j)">44,50 €</span></div>
<div class="btn">Valider la commande {ICO['fleche']}</div></div>
"""
F4 = """
<div class="flot" style="left:58px;top:430px;width:250px;padding:22px 22px 26px;background:#fbf6ee;color:#1a1210;border-radius:6px;transform:rotate(-7deg);box-shadow:0 40px 60px rgba(0,0,0,.7),0 10px 18px rgba(0,0,0,.4);
 -webkit-mask:radial-gradient(8px at 50% 100%,transparent 98%,#000) 0 0/16px 100% repeat-x;font-family:Inter">
<img src="img/logo-banav-food.png" style="width:86px;display:block;margin:0 auto 6px">
<div style="text-align:center;font-size:10.5px;letter-spacing:.24em;font-weight:800;color:#8a7d72">TICKET · À EMPORTER</div>
<div style="border-top:1.5px dashed #cbbfb2;margin:12px 0"></div>
<div style="font-size:12.5px;line-height:1.9;font-weight:600">1× Tacos L <span style="float:right">17,00</span><br>2× Smash Classic <span style="float:right">17,00</span><br>1× Chicken Beef menu <span style="float:right">10,50</span></div>
<div style="border-top:1.5px dashed #cbbfb2;margin:12px 0 8px"></div>
<div style="display:flex;justify-content:space-between;align-items:baseline"><b>TOTAL</b><span style="font-family:Anton;font-size:26px;color:#e3262b">44,50 €</span></div></div>
<img class="flot ombre-flot" src="img/smash-classic.png" style="right:-20px;top:900px;width:360px;transform:rotate(9deg)">
<div class="flot verre" style="right:60px;top:360px;width:230px;padding:18px 20px;transform:rotate(4deg)">
<div style="font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:var(--j);font-weight:800">Tout est clair</div>
<div style="font-size:13.5px;line-height:1.55;margin-top:8px;color:var(--c)">Quantités modifiables, détail de chaque recette et total calculé en direct.</div></div>
"""

# ---------------------------------------------------------------- 5. Validation
def champ(lab, val, ico=''):
    return f"""<div style="margin-bottom:10px"><div class="mu" style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin:0 0 6px 4px">{lab}</div>
<div style="height:50px;border-radius:16px;background:var(--card);border:1px solid var(--ln);display:flex;align-items:center;padding:0 16px;font-size:14.5px;font-weight:600;gap:10px">{ico}{val}</div></div>"""


E5 = f"""
<style>
.t5{{position:absolute;top:60px;left:20px;right:20px}}
.pas{{display:flex;align-items:center;gap:8px;margin:16px 0 18px;font-size:11.5px;font-weight:700}}
.pas i{{font-style:normal;width:24px;height:24px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;margin-right:6px}}
.pas .tr{{flex:1;height:2px;background:var(--ln)}}
.wa{{display:flex;align-items:center;justify-content:center;gap:10px;height:60px;border-radius:20px;font-weight:800;font-size:16.5px;color:#fff;
 background:linear-gradient(180deg,#2fe57a,#1aa858);box-shadow:0 14px 30px rgba(37,211,102,.4),0 1px 0 rgba(255,255,255,.4) inset}}
</style>
<div class="t5"><div style="display:flex;align-items:center;justify-content:space-between"><div class="rond">{ICO['retour']}</div>
<div style="font-family:Anton;font-size:24px">VALIDATION</div><div class="rond" style="opacity:0"></div></div>
<div class="pas"><span><i style="background:var(--r)">✓</i>Panier</span><span class="tr" style="background:var(--r)"></span><span><i style="background:var(--c);color:#1a0f00">2</i>Coordonnées</span><span class="tr"></span><span class="mu"><i style="border:1.5px solid var(--ln)">3</i>Envoi</span></div>
{champ('Prénom et nom', 'Camille Martin')}
{champ('Téléphone', '06 12 34 56 78', '<span style="font-size:13px">🇫🇷</span>')}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
{champ('Mode', 'À emporter')}{champ('Heure', 'Dès que possible')}</div>
{champ('Note pour la cuisine', '<span class="mu" style="font-weight:500">Sauce à part, s’il vous plaît</span>')}
<div class="carte" style="padding:14px 16px;margin:6px 0 16px;display:flex;align-items:center;gap:12px">
<div style="display:flex"><div style="width:40px;height:40px;border-radius:12px;background:#0a0605 url(img/tacos.png) center/contain no-repeat;border:1px solid var(--ln)"></div>
<div style="width:40px;height:40px;border-radius:12px;background:#0a0605 url(img/smash-classic.png) center/130% no-repeat;margin-left:-10px;border:1px solid var(--ln)"></div>
<div style="width:40px;height:40px;border-radius:12px;background:#0a0605 url(img/chicken-beef.jpg) center/cover;margin-left:-10px;border:1px solid var(--ln)"></div></div>
<div style="flex:1"><b style="font-size:14px">3 articles</b><div class="mu" style="font-size:11.5px">Retrait · Banav' Food Cannes</div></div>
<span style="font-family:Anton;font-size:24px;color:var(--j)">44,50 €</span></div>
<div class="wa">{ICO['wa']}Commander par WhatsApp</div>
<div class="mu" style="text-align:center;font-size:11.5px;margin-top:12px;line-height:1.5">Ton récapitulatif s’ouvre dans WhatsApp,<br>prêt à être envoyé au restaurant.</div>
</div>
"""
F5 = """
<div class="flot" style="right:36px;top:470px;width:300px;transform:rotate(3deg);border-radius:26px;overflow:hidden;box-shadow:0 40px 70px rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.12)">
<div style="background:#1f2c33;padding:12px 16px;display:flex;align-items:center;gap:10px">
<img src="img/logo-banav-food-carre.png" style="width:38px;height:38px;border-radius:19px;background:#0d0807;object-fit:contain">
<div><b style="font-size:14px">Banav' Food</b><div style="font-size:11px;color:#8fa3ad">WhatsApp</div></div></div>
<div style="background:#0b141a url(img/bokeh-0.png) center/600px;padding:16px 14px 18px">
<div style="margin-left:auto;width:240px;background:#005c4b;border-radius:14px 4px 14px 14px;padding:10px 12px 8px;font-size:12.5px;line-height:1.55;color:#e9edef;box-shadow:0 2px 2px rgba(0,0,0,.3)">
<b>Nouvelle commande · À emporter</b><br>1× Tacos L (escalope, cordon bleu, algérienne, biggy, gratinage, boursin) — 17,00 €<br>2× Smash Classic — 17,00 €<br>1× Chicken Beef menu — 10,50 €<br><b>Total : 44,50 €</b><br>Camille Martin · 06 12 34 56 78
<div style="text-align:right;font-size:10px;color:#8fd3c2;margin-top:2px">21:31 ✓✓</div></div></div></div>
<div class="flot ombre-flot" style="left:70px;top:520px;width:120px;height:120px;border-radius:34px;background:linear-gradient(180deg,#2fe57a,#1aa858);display:flex;align-items:center;justify-content:center;transform:rotate(-12deg);box-shadow:0 30px 50px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.4) inset">
<svg viewBox="0 0 32 32" width="70" height="70"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm5.8 15.4c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.9-1.7-2.2-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg></div>
<img class="flot ombre-flot" src="img/pizza-dessus.jpg" style="left:-90px;top:930px;width:360px;height:360px;border-radius:50%;object-fit:cover;transform:rotate(-20deg);filter:blur(3px) drop-shadow(0 30px 40px rgba(0,0,0,.7))">
"""

PAGES = [
    ('01-accueil', 1, 'Accueil', 'la pizza boisée en vedette', E1, F1),
    ('02-carte', 2, 'La carte', 'catégories, photos et prix', E2, F2),
    ('03-personnalisation', 3, 'Personnalisation', 'viandes, sauces et suppléments', E3, F3),
    ('04-panier', 4, 'Panier', 'récapitulatif et total', E4, F4),
    ('05-validation', 5, 'Validation', 'coordonnées et envoi WhatsApp', E5, F5),
]
for f, n, nom, sous, e, fl in PAGES:
    open(os.path.join(ICI, f + '.html'), 'w').write(page(n, nom, sous, e, fl))
print('ok', len(PAGES))
