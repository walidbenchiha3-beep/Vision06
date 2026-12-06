#!/usr/bin/env python3
"""BANAV' FOOD — film de lancement de la plateforme de commande (30 s, 1080x1920, 60 fps).
Écrit : audio/montage.json, audio/cues.json, audio/voix/s1..s5.wav, compositions/*.html, index.html."""
import json, os, re, subprocess

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TOTAL = 30.0
TEMPO = 1.06
# voix : une seule prise découpée aux respirations [début, fin source] -> départ dans le film
COUPES = {'s1': (0.0, 1.6, 1.0), 's2': (1.6, 4.2, 4.4), 's3': (4.2, 6.57, 9.35), 's4': (6.57, 8.52, 14.35), 's5': (8.52, 19.66, 19.1)}
SC = {1: (0.0, 4.3), 2: (3.9, 9.3), 3: (8.9, 14.3), 4: (13.9, 19.3), 5: (18.9, 24.4), 6: (24.0, 30.0)}
Z = json.load(open(os.path.join(R, 'assets/ecrans/zones.json')))
CUES = []


def cue(t, typ, gain=-14, pan=0.0):
    CUES.append({'type': typ, 't': round(t, 3), 'gain': gain, 'pan': pan})


FONTS = '''    @font-face { font-family: "Anton"; src: url("assets/img/Anton-400-normal.woff2") format("woff2"); font-weight: 400; }
    @font-face { font-family: "Inter"; src: url("assets/img/Inter-800-normal.woff2") format("woff2"); font-weight: 800; }
    @font-face { font-family: "Inter"; src: url("assets/img/Inter-600-normal.woff2") format("woff2"); font-weight: 600; }
    @font-face { font-family: "Playfair Display"; src: url("assets/img/PlayfairDisplay-800-italic.woff2") format("woff2"); font-weight: 800; font-style: italic; }'''


def css(c):
    s = f'[data-composition-id="{c}"]'
    return f'''    {s} {{ position: absolute; inset: 0; overflow: hidden; }}
    {s} .abs {{ position: absolute; }}
    {s} .plein {{ position: absolute; inset: 0; }}
    {s} .fond {{ position: absolute; inset: 0; background: radial-gradient(900px 900px at 50% 52%, #2a100c 0%, #120706 45%, #050303 80%); }}
    {s} .faisceau {{ position: absolute; left: 50%; top: -300px; width: 1500px; height: 2300px; margin-left: -750px; transform-origin: 50% 0;
        background: conic-gradient(from 168deg at 50% 0%, transparent 0deg, rgba(255,190,110,.16) 8deg, transparent 16deg, rgba(227,38,43,.12) 22deg, transparent 30deg); mix-blend-mode: screen; }}
    {s} .bokeh {{ position: absolute; left: -160px; top: -240px; width: 1400px; height: 2400px; background: url("assets/img/bokeh-1.png") center/cover; opacity: .28; }}
    {s} .bloc {{ position: absolute; left: 120px; width: 768px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    {s} .an {{ font-family: "Anton", sans-serif; font-weight: 400; color: #fff4e6; text-transform: uppercase; line-height: 1.02; white-space: nowrap; text-shadow: 0 10px 40px rgba(0,0,0,.6); }}
    {s} .an em {{ font-style: normal; color: #f7c21a; }}
    {s} .ui {{ font-family: "Inter", sans-serif; font-weight: 800; color: #fff4e6; letter-spacing: .34em; text-transform: uppercase; white-space: nowrap; }}
    {s} .ch {{ display: inline-block; }}
    {s} .filet {{ height: 4px; width: 140px; border-radius: 2px; background: linear-gradient(90deg, #e3262b, #f7c21a); margin: 26px 0 0; }}
    {s} .persp {{ position: absolute; left: 50%; top: 50%; width: 418px; height: 872px; margin: -436px 0 0 -209px; }}
    {s} .tel {{ position: absolute; inset: 0; border-radius: 66px; padding: 12px;
        background: linear-gradient(135deg, #8a807a 0%, #3a332f 14%, #161312 46%, #2c2623 70%, #8f857e 100%);
        box-shadow: inset 0 0 0 1.5px #000, inset 0 0 0 3px #5a514b, inset 0 0 0 4px #1a1614, 0 60px 120px rgba(0,0,0,.75), 0 18px 36px rgba(0,0,0,.55); }}
    {s} .tel .bt1 {{ position: absolute; right: -4px; top: 210px; width: 5px; height: 100px; border-radius: 3px; background: linear-gradient(90deg, #2a2421, #8a807a); }}
    {s} .tel .bt2 {{ position: absolute; left: -4px; top: 180px; width: 5px; height: 62px; border-radius: 3px; background: linear-gradient(90deg, #8a807a, #2a2421); box-shadow: 0 86px 0 #4a423d; }}
    {s} .ecr {{ position: relative; width: 394px; height: 848px; border-radius: 55px; overflow: hidden; background: #0d0807; }}
    {s} .ecr img {{ position: absolute; left: 0; top: 0; width: 394px; height: 848px; }}
    {s} .ilot {{ position: absolute; left: 50%; top: 23px; width: 122px; height: 36px; margin-left: -61px; background: #000; border-radius: 20px; z-index: 9; }}
    {s} .ref {{ position: absolute; left: 12px; top: 12px; width: 394px; height: 848px; border-radius: 55px; overflow: hidden; z-index: 8; pointer-events: none; }}
    {s} .ref i {{ position: absolute; left: -300px; top: -200px; width: 260px; height: 1300px; transform: rotate(24deg); background: linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent); }}
    {s} .ref b {{ position: absolute; inset: 0; background: linear-gradient(120deg, rgba(255,255,255,.10), rgba(255,255,255,0) 34%); }}
    {s} .tap {{ position: absolute; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.55), rgba(255,255,255,.15) 60%, transparent 70%); border: 2px solid rgba(255,255,255,.7); z-index: 7; opacity: 0; }}
    {s} .sol {{ position: absolute; width: 760px; height: 120px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.85), transparent); }}
    {s} .flot {{ position: absolute; filter: drop-shadow(0 40px 50px rgba(0,0,0,.7)) drop-shadow(0 10px 14px rgba(0,0,0,.5)); }}
    {s} .verre {{ position: absolute; background: rgba(34,24,21,.74); border: 1px solid rgba(255,244,230,.16); border-radius: 30px; box-shadow: 0 40px 80px rgba(0,0,0,.6); color: #fff4e6; font-family: "Inter", sans-serif; }}
    {s} .lueur {{ position: absolute; left: -200px; top: -200px; width: 1480px; height: 2320px; background: radial-gradient(closest-side, rgba(255,214,140,.55), rgba(227,38,43,.2) 45%, transparent 75%); mix-blend-mode: screen; opacity: 0; }}
    {s} .part {{ position: absolute; border-radius: 50%; }}'''


def scene(c, L, corps, js):
    corps = f'    <div class="plein clip" id="{c}-cadre" data-start="0" data-duration="{L}">\n' + corps + '\n    </div>'
    js = js.replace('"#root"', "'[data-composition-id=\"" + c + "\"]'")
    open(os.path.join(R, f'compositions/{c}.html'), 'w').write(f'''<template>
  <style>
{FONTS}
{css(c)}
  </style>
  <div id="root" data-composition-id="{c}" data-width="1080" data-height="1920">
{corps}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{js}
    window.__timelines["{c}"] = tl;
  </script>
</template>
''')


def tel(i, imgs, extra=''):
    """iPhone : images empilées (la première visible), reflets, îlot. imgs = [(id, src)]."""
    im = ''.join(f'<img id="{a}" src="assets/ecrans/{b}" alt="" style="{"" if k == 0 else "opacity:0"}">' for k, (a, b) in enumerate(imgs))
    return (f'<div class="persp" id="{i}"><div class="tel" id="{i}-t"><span class="bt1"></span><span class="bt2"></span>'
            f'<div class="ecr" id="{i}-e">{im}{extra}</div><div class="ilot"></div><div class="ref"><b></b><i id="{i}-r" data-layout-allow-overflow></i></div></div></div>')


def lettres(t):
    return ''.join(f'<span class="ch">{c}</span>' if c != ' ' else ' ' for c in t)


def particules(pfx, n, cx, cy, rx, ry, graine):
    x = graine
    h = ''
    js = []
    for k in range(n):
        x = (x * 1103515245 + 12345) % 2 ** 31; a = x / 2 ** 31
        x = (x * 1103515245 + 12345) % 2 ** 31; b = x / 2 ** 31
        x = (x * 1103515245 + 12345) % 2 ** 31; d = x / 2 ** 31
        px, py = cx + (a - .5) * 2 * rx, cy + (b - .5) * 2 * ry
        sz = 3 + d * 8
        col = ['#f7c21a', '#ffb347', '#e3262b', '#fff1c4'][k % 4]
        h += f'<div class="part" id="{pfx}{k}" style="left:{px:.0f}px;top:{py:.0f}px;width:{sz:.1f}px;height:{sz:.1f}px;background:{col};box-shadow:0 0 {sz * 3:.0f}px {sz:.0f}px {col}88"></div>'
        js.append((f'#{pfx}{k}', (a - .5) * 260, -220 - d * 380, .4 + d * 1.2))
    return h, js


# ------------------------------------------------------------------ S1 : logo
def s1():
    c, (g0, g1) = 'scene-1', SC[1]; L = round(g1 - g0, 2)
    ph, pj = particules('p1-', 64, 504, 700, 470, 520, 7)
    corps = f'''      <div class="fond" style="background:#030202"></div>
      <div class="faisceau" id="s1-fx"></div>
      <div class="abs" id="s1-halo" style="left:104px;top:180px;width:800px;height:800px;border-radius:50%;background:radial-gradient(closest-side,rgba(227,38,43,.5),rgba(247,194,26,.12) 55%,transparent);"></div>
      <div class="abs" id="s1-onde" style="left:254px;top:330px;width:500px;height:500px;border-radius:50%;border:3px solid rgba(247,194,26,.8);box-shadow:0 0 40px rgba(247,194,26,.6),inset 0 0 40px rgba(247,194,26,.4);opacity:0"></div>
      <div class="plein" id="s1-parts">{ph}</div>
      <div class="abs" id="s1-strie" style="left:-96px;top:580px;width:1200px;height:6px;border-radius:3px;background:linear-gradient(90deg,transparent,rgba(255,220,150,.95),#fff,rgba(255,220,150,.95),transparent);box-shadow:0 0 30px rgba(255,200,120,.9)"></div>
      <div class="abs" id="s1-logo" style="left:235px;top:300px;width:538px;height:560px">
        <img src="assets/img/logo-banav-food.png" alt="" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 30px 60px rgba(0,0,0,.8))">
        <div class="plein" style="-webkit-mask-image:url(assets/img/logo-banav-food.png);mask-image:url(assets/img/logo-banav-food.png);-webkit-mask-size:100% 100%;mask-size:100% 100%;overflow:hidden">
          <div class="abs" id="s1-balai" data-layout-allow-overflow style="left:-300px;top:-100px;width:220px;height:900px;transform:rotate(22deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent)"></div></div>
      </div>
      <div class="bloc" id="s1-t" style="top:880px"><div class="an" style="font-size:124px">{lettres("CANNES,")}</div><div class="an" style="font-size:84px"><em>{lettres("PRÉPAREZ-VOUS.")}</em></div><div class="filet" id="s1-f"></div></div>'''
    js = ['    tl.fromTo("#s1-fx", { opacity: 0.6, rotation: -8 }, { opacity: 1, rotation: 6, duration: 4.3, ease: "sine.inOut" }, 0);',
          '    tl.fromTo("#s1-halo", { opacity: 0.35, scale: 0.6 }, { opacity: 1, scale: 1.1, duration: 1.9, ease: "power2.out" }, 0);',
          '    tl.fromTo("#s1-parts", { opacity: 0.7 }, { opacity: 1, duration: 0.8, ease: "power1.out" }, 0.05);']
    for i, dx, dy, dl in pj:
        js.append(f'    tl.fromTo("{i}", {{ x: 0, y: 60 }}, {{ x: {dx:.0f}, y: {dy:.0f}, duration: {3.9 - dl * .5:.2f}, ease: "sine.out" }}, {dl * .5:.2f});')
    js += ['    tl.fromTo("#s1-strie", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.45, ease: "expo.out" }, 0.8);',
           '    tl.to("#s1-strie", { opacity: 0, scaleY: 0.2, duration: 0.6, ease: "power2.in" }, 1.3);',
           '    tl.fromTo("#s1-logo", { opacity: 0.22, scale: 0.55, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: "expo.out" }, 0.95);',
           '    tl.to("#s1-logo", { scale: 1.06, duration: 2.25, ease: "none" }, 2.05);',
           '    tl.fromTo("#s1-onde", { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 2.6, duration: 1.3, ease: "power2.out" }, 1.0);',
           '    tl.fromTo("#s1-balai", { x: 0 }, { x: 1100, duration: 1.0, ease: "power2.inOut" }, 1.7);',
           '    tl.fromTo("#s1-t .ch", { opacity: 0, y: 50, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out", stagger: 0.035 }, 1.0);',
           '    tl.fromTo("#s1-f", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "expo.out" }, 1.6);',
           f'    tl.to("#s1-t", {{ opacity: 0, duration: 0.35, ease: "power2.in" }}, {L - 0.4});',
           f'    tl.to("#s1-logo", {{ opacity: 0, duration: 0.35, ease: "power2.in" }}, {L - 0.4});']
    cue(0.15, 'montee', -12); cue(0.8, 'souffle_court', -16); cue(1.0, 'impact', -8); cue(1.05, 'scintille', -18); cue(1.75, 'scintille', -22, .3)
    scene(c, L, corps, '\n'.join(js))


def entree(c, L):
    """Transition d'entrée commune : la scène monte en opacité avec un léger recul de caméra + éclat lumineux."""
    return [f'    tl.fromTo("#{c}-cadre", {{ opacity: 0, scale: 1.08 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }}, 0);',
            f'    tl.fromTo("#{c}-lu", {{ opacity: 0.9 }}, {{ opacity: 0, duration: 0.7, ease: "power2.out" }}, 0.05);']


def titre(i, l1, l2, top, t0, taille=104):
    h = f'<div class="bloc" id="{i}" style="top:{top}px"><div class="an" style="font-size:{taille}px">{lettres(l1)}</div><div class="an" style="font-size:{taille}px"><em>{lettres(l2)}</em></div><div class="filet" id="{i}-f"></div></div>'
    js = [f'    tl.fromTo("#{i} .ch", {{ opacity: 0, y: 46, scale: 0.85 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "expo.out", stagger: 0.028 }}, {t0});',
          f'    tl.fromTo("#{i}-f", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.6, ease: "expo.out" }}, {t0 + 0.4});']
    return h, js


# ------------------------------------------------------------------ S2 : accueil
def s2():
    c, (g0, g1) = 'scene-2', SC[2]; L = round(g1 - g0, 2)
    th, tj = titre('s2-t', 'UNE NOUVELLE', 'EXPÉRIENCE ARRIVE.', 304, 0.7, 88)
    corps = f'''      <div class="fond"></div><div class="bokeh" id="s2-bk"></div><div class="faisceau" id="s2-fx"></div>
      <div class="sol" style="left:160px;top:1700px"></div>
      {tel('s2-p', [('s2-i0', 'accueil.jpg')])}
      <img class="abs" id="s2-vap" src="assets/img/vapeur-0.png" alt="" style="left:440px;top:470px;width:420px;opacity:0">
      <div class="abs" id="s2-pz" style="left:415px;top:665px;width:470px;height:470px;border-radius:50%;background:url(assets/img/pizza-dessus.jpg) center/104%;box-shadow:0 0 0 8px rgba(0,0,0,.25),0 50px 80px rgba(0,0,0,.75),0 16px 24px rgba(0,0,0,.55),inset 0 -16px 40px rgba(0,0,0,.35)"></div>
      {th}
      <div class="lueur" id="{c}-lu"></div>'''
    js = entree(c, L) + [
        '    tl.fromTo("#s2-fx", { rotation: -6, opacity: 0.6 }, { rotation: 8, opacity: 1, duration: 5.4, ease: "none" }, 0);',
        '    tl.fromTo("#s2-bk", { y: 0 }, { y: -120, duration: 5.4, ease: "none" }, 0);',
        '    tl.fromTo("#s2-p", { y: 700, scale: 1.05 }, { y: 210, scale: 1.4, duration: 1.7, ease: "power3.out" }, 0);',
        '    tl.to("#s2-p", { y: 190, scale: 1.46, duration: 3.7, ease: "sine.inOut" }, 1.7);',
        '    tl.fromTo("#s2-p-t", { rotationY: 78, rotationX: 10, transformPerspective: 2400 }, { rotationY: -16, rotationX: 5, duration: 1.9, ease: "power3.out" }, 0);',
        '    tl.to("#s2-p-t", { rotationY: -7, rotationX: 3, duration: 3.5, ease: "sine.inOut" }, 1.9);',
        '    tl.fromTo("#s2-p-r", { x: 0 }, { x: 900, duration: 1.6, ease: "power2.inOut" }, 1.2);',
        '    tl.fromTo("#s2-pz", { opacity: 0, scale: 0.72, x: -30, y: 10, rotation: -20 }, { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0, duration: 1.3, ease: "expo.out" }, 1.55);',
        '    tl.to("#s2-pz", { rotation: 28, y: -30, duration: 2.55, ease: "none" }, 2.85);',
        '    tl.fromTo("#s2-vap", { opacity: 0, y: 40 }, { opacity: 0.5, y: -60, duration: 2.6, ease: "sine.out" }, 2.3);',
    ] + tj + [f'    tl.to("#s2-t", {{ opacity: 0, duration: 0.3, ease: "power2.in" }}, {L - 0.45});']
    cue(g0, 'souffle', -12); cue(g0 + .2, 'souffle_doux', -16, -.3); cue(g0 + 1.55, 'souffle_court', -15, .4); cue(g0 + 1.75, 'scintille', -20, .3); cue(g0 + 2.3, 'tic', -18, -.4)
    scene(c, L, corps, '\n'.join(js))


# ------------------------------------------------------------------ S3 : carte
def s3():
    c, (g0, g1) = 'scene-3', SC[3]; L = round(g1 - g0, 2)
    mots = [('BURGERS', 0.5), ('SMASH BURGERS', 1.6), ('TACOS', 2.7), ('PIZZAS', 3.8)]
    labels = ''.join(f'<div class="bloc" id="s3-m{k}" style="top:290px;opacity:0"><div class="ui" style="font-size:28px;color:#f7c21a">La carte</div><div class="an" style="font-size:112px;margin-top:10px">{m}</div></div>' for k, (m, t) in enumerate(mots))
    prod = [('s3-a', 'chicken-beef.jpg', 40, 560, 340, -12, 'border-radius:40px;', 0.5), ('s3-b', 'smash-americain.png', 610, 1380, 450, 8, '', 1.6),
            ('s3-c', 'tacos.png', 690, 560, 360, 14, '', 2.7), ('s3-d', None, -40, 1380, 380, -10, '', 3.8)]
    ph = ''
    for i, src, x, y, w, r, st, t in prod:
        if src:
            ph += f'<img class="flot" id="{i}" src="assets/img/{src}" alt="" style="left:{x}px;top:{y}px;width:{w}px;{st}opacity:0">'
        else:
            ph += f'<div class="abs" id="{i}" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;border-radius:50%;background:url(assets/img/pizza-macro.jpg) center/cover;box-shadow:0 40px 70px rgba(0,0,0,.75);opacity:0"></div>'
    corps = f'''      <div class="fond" style="background:radial-gradient(900px 900px at 50% 55%,#2b120d,#100605 55%,#050303)"></div><div class="bokeh" id="s3-bk"></div><div class="faisceau" id="s3-fx"></div>
      <div class="sol" style="left:160px;top:1720px"></div>
      {tel('s3-p', [('s3-i0', 'carte-long.jpg')], '<img id="s3-ch" src="assets/ecrans/carte-chrome.png" alt="" style="z-index:3">')}
      {ph}
      {labels}
      <div class="lueur" id="{c}-lu"></div>'''
    corps = corps.replace('<img id="s3-i0" src="assets/ecrans/carte-long.jpg" alt="" style="">', '<img id="s3-i0" src="assets/ecrans/carte-long.jpg" alt="" style="height:1500px">')
    js = entree(c, L) + [
        '    tl.fromTo("#s3-fx", { rotation: 8 }, { rotation: -6, duration: 5.4, ease: "none" }, 0);',
        '    tl.fromTo("#s3-bk", { y: -60 }, { y: 80, duration: 5.4, ease: "none" }, 0);',
        '    tl.fromTo("#s3-p", { y: 300, scale: 1.25 }, { y: 220, scale: 1.34, duration: 5.4, ease: "sine.inOut" }, 0);',
        '    tl.fromTo("#s3-p-t", { rotationY: 26, rotationX: 6, transformPerspective: 2400 }, { rotationY: 10, rotationX: 2, duration: 5.4, ease: "sine.inOut" }, 0);',
        '    tl.fromTo("#s3-i0", { y: 0 }, { y: -652, duration: 3.6, ease: "power2.inOut" }, 0.9);',
        '    tl.fromTo("#s3-p-r", { x: 0 }, { x: 900, duration: 1.8, ease: "power2.inOut" }, 2.4);',
    ]
    for i, src, x, y, w, r, st, t in prod:
        js.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, rotation: {r - 20}, y: 80 }}, {{ opacity: 1, scale: 1, rotation: {r}, y: 0, duration: 0.8, ease: "expo.out" }}, {t});')
        js.append(f'    tl.to("#{i}", {{ y: -50, rotation: {r + 6}, duration: {L - t - 0.8:.2f}, ease: "sine.inOut" }}, {t + 0.8});')
        cue(g0 + t, 'souffle_court', -17, -.4 if x < 300 else .4)
    for k, (m, t) in enumerate(mots):
        js.append(f'    tl.fromTo("#s3-m{k}", {{ opacity: 0, y: 40, scale: 0.92 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "expo.out" }}, {t});')
        if k < 3:
            js.append(f'    tl.to("#s3-m{k}", {{ opacity: 0, y: -30, duration: 0.3, ease: "power2.in" }}, {mots[k + 1][1] - 0.32:.2f});')
        cue(g0 + t, 'tic', -16)
    js.append(f'    tl.to("#s3-m3", {{ opacity: 0, duration: 0.3, ease: "power2.in" }}, {L - 0.45});')
    cue(g0, 'souffle', -12); cue(g0 + 1.0, 'souffle_doux', -20)
    scene(c, L, corps, '\n'.join(js))


# ------------------------------------------------------------------ S4 : personnalisation
def s4():
    c, (g0, g1) = 'scene-4', SC[4]; L = round(g1 - g0, 2)
    th, tj = titre('s4-t', 'COMPOSEZ', 'SELON VOS ENVIES.', 304, 0.45, 94)
    taps = [  # (temps, état révélé, zone)
        (1.0, 'perso-1', 'perso-6:Escalope de poulet', 0), (1.45, 'perso-2', 'perso-6:Cordon bleu', 0),
        (2.0, 'perso-3', 'perso-6:Algérienne', 0), (2.45, 'perso-4', 'perso-6:Biggy', 0),
        (2.95, 'perso-4d', None, 0), (3.4, 'perso-5', 'perso-6:Gratinage', 1), (3.85, 'perso-6', 'perso-6:Boursin', 1)]
    imgs = [('s4-i0', 'perso-0.jpg')] + [(f's4-i{k + 1}', t[1] + '.jpg') for k, t in enumerate(taps)]
    tp = ''
    for k, (t, e, z, d) in enumerate(taps):
        if z:
            x, y = Z[z]
            if not d:
                y += 140  # zones mesurées sur l'écran défilé : +140 px avant défilement
            tp += f'<div class="tap" id="s4-tp{k}" style="left:{x}px;top:{y}px"></div>'
    bx, by = Z['perso-6:Ajouter · 17,00 €']
    tp += f'<div class="tap" id="s4-tp9" style="left:{bx}px;top:{by}px"></div>'
    corps = f'''      <div class="fond" style="background:radial-gradient(900px 900px at 50% 60%,#2c140c,#120706 55%,#050303)"></div><div class="bokeh" id="s4-bk"></div><div class="faisceau" id="s4-fx"></div>
      {tel('s4-p', imgs, tp)}
      <img class="flot" id="s4-e" src="assets/img/escalope.png" alt="" style="left:-10px;top:880px;width:300px;opacity:0">
      <img class="flot" id="s4-c" src="assets/img/cordon-bleu.png" alt="" style="left:800px;top:820px;width:300px;opacity:0">
      <div class="verre" id="s4-g" style="left:400px;top:1090px;padding:14px;display:flex;align-items:center;gap:16px;opacity:0">
        <img src="assets/img/gratin.jpg" alt="" style="width:130px;height:92px;border-radius:18px;object-fit:cover">
        <div><div class="ui" style="font-size:28px;letter-spacing:.12em">Gratinage</div><div style="font-family:Anton;font-size:46px;color:#f7c21a">+3,50 €</div></div></div>
      {th}
      <div class="lueur" id="{c}-lu"></div>'''
    js = entree(c, L) + [
        '    tl.fromTo("#s4-fx", { rotation: -4 }, { rotation: 6, duration: 5.4, ease: "none" }, 0);',
        '    tl.fromTo("#s4-p", { y: 460, scale: 1.55 }, { y: 360, scale: 1.72, duration: 2.9, ease: "power2.out" }, 0);',
        '    tl.to("#s4-p", { y: 290, scale: 1.78, duration: 2.5, ease: "sine.inOut" }, 2.9);',
        '    tl.fromTo("#s4-p-t", { rotationY: -18, rotationX: 8, transformPerspective: 2400 }, { rotationY: -5, rotationX: 3, duration: 5.4, ease: "sine.inOut" }, 0);',
        '    tl.fromTo("#s4-p-r", { x: 0 }, { x: 900, duration: 1.6, ease: "power2.inOut" }, 3.0);',
    ] + tj + [f'    tl.to("#s4-t", {{ opacity: 0, duration: 0.3, ease: "power2.in" }}, {L - 0.45});']
    for k, (t, e, z, d) in enumerate(taps):
        js.append(f'    tl.fromTo("#s4-i{k + 1}", {{ opacity: 0{", y: 140" if e == "perso-4d" else ""} }}, {{ opacity: 1{", y: 0" if e == "perso-4d" else ""}, duration: {0.35 if e == "perso-4d" else 0.12}, ease: "power2.out" }}, {t + 0.08});')
        if z:
            js.append(f'    tl.fromTo("#s4-tp{k}", {{ opacity: 0.95, scale: 0.35 }}, {{ opacity: 0, scale: 1.7, duration: 0.5, ease: "power2.out" }}, {t});')
            cue(g0 + t, 'clic', -10)
        else:
            cue(g0 + t, 'souffle_court', -20)
    js += ['    tl.fromTo("#s4-tp9", { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 2.2, duration: 0.55, ease: "power2.out" }, 4.45);',
           '    tl.fromTo("#s4-e", { opacity: 0, scale: 0.4, x: 260, rotation: -30 }, { opacity: 1, scale: 1, x: 0, rotation: -12, duration: 0.7, ease: "expo.out" }, 1.0);',
           '    tl.to("#s4-e", { y: -60, rotation: -4, duration: 3.6, ease: "sine.inOut" }, 1.7);',
           '    tl.fromTo("#s4-c", { opacity: 0, scale: 0.4, x: -260, rotation: 30 }, { opacity: 1, scale: 1, x: 0, rotation: 12, duration: 0.7, ease: "expo.out" }, 1.45);',
           '    tl.to("#s4-c", { y: -50, rotation: 4, duration: 3.2, ease: "sine.inOut" }, 2.15);',
           '    tl.fromTo("#s4-g", { opacity: 0, scale: 0.6, y: 60 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.6)" }, 3.45);']
    cue(g0, 'souffle', -12); cue(g0 + 4.45, 'ping', -16)
    scene(c, L, corps, '\n'.join(js))


# ------------------------------------------------------------------ S5 : panier -> WhatsApp
def s5():
    c, (g0, g1) = 'scene-5', SC[5]; L = round(g1 - g0, 2)
    th, tj = titre('s5-t', 'COMMANDEZ EN', 'QUELQUES CLICS.', 304, 0.45, 100)
    vx, vy = Z['panier:Valider la commande']; wx, wy = Z['validation:Commander par WhatsApp']
    tp = (f'<div class="tap" id="s5-tp0" style="left:{vx}px;top:{vy}px"></div><div class="tap" id="s5-tp1" style="left:{wx}px;top:{wy}px;z-index:7"></div>'
          f'<div class="tap" id="s5-tp2" style="left:357px;top:790px;z-index:7"></div>')
    imgs = [('s5-i0', 'panier.jpg'), ('s5-i1', 'validation.jpg'), ('s5-i2', 'wa-0.jpg'), ('s5-i3', 'wa-1.jpg')]
    corps = f'''      <div class="fond" style="background:radial-gradient(900px 900px at 50% 55%,#2a100c,#100605 55%,#040303)"></div><div class="bokeh" id="s5-bk"></div><div class="faisceau" id="s5-fx"></div>
      <div class="sol" style="left:160px;top:1720px"></div>
      {tel('s5-p', imgs, tp)}
      <div class="verre" id="s5-tot" style="left:130px;top:900px;padding:22px 28px;opacity:0"><div class="ui" style="font-size:28px;color:#f7c21a">Total</div><div style="font-family:Anton;font-size:76px;line-height:1.05">44,50 €</div><div style="font-size:28px;font-weight:600;color:rgba(255,244,230,.7)">3 articles</div></div>
      <div class="abs" id="s5-wa" style="left:790px;top:760px;width:190px;height:190px;border-radius:54px;background:linear-gradient(180deg,#2fe57a,#1aa858);display:flex;align-items:center;justify-content:center;box-shadow:0 40px 70px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.4);opacity:0">
        <svg viewBox="0 0 32 32" width="112" height="112"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm5.8 15.4c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.9-1.7-2.2-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg></div>
      {th}
      <div class="lueur" id="{c}-lu"></div>'''
    js = entree(c, L) + [
        '    tl.fromTo("#s5-fx", { rotation: 6 }, { rotation: -6, duration: 5.5, ease: "none" }, 0);',
        '    tl.fromTo("#s5-p", { y: 330, scale: 1.3 }, { y: 240, scale: 1.4, duration: 5.5, ease: "sine.inOut" }, 0);',
        '    tl.fromTo("#s5-p-t", { rotationY: 20, rotationX: 6, transformPerspective: 2400 }, { rotationY: -12, rotationX: 3, duration: 5.5, ease: "sine.inOut" }, 0);',
        '    tl.fromTo("#s5-tot", { opacity: 0, x: -80 }, { opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }, 0.6);',
        '    tl.to("#s5-tot", { opacity: 0, x: -60, duration: 0.35, ease: "power2.in" }, 1.6);',
        '    tl.fromTo("#s5-tp0", { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 2.2, duration: 0.5, ease: "power2.out" }, 1.2);',
        '    tl.fromTo("#s5-i1", { opacity: 1, x: 394 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.inOut" }, 1.35);',
        '    tl.fromTo("#s5-tp1", { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 2.2, duration: 0.5, ease: "power2.out" }, 2.5);',
        '    tl.fromTo("#s5-i2", { opacity: 1, y: 848 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.inOut" }, 2.65);',
        '    tl.fromTo("#s5-wa", { opacity: 0, scale: 0.4, rotation: -30 }, { opacity: 1, scale: 1, rotation: -10, duration: 0.7, ease: "back.out(1.6)" }, 2.7);',
        '    tl.to("#s5-wa", { y: -50, rotation: -4, duration: 2.1, ease: "sine.inOut" }, 3.4);',
        '    tl.fromTo("#s5-tp2", { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 2, duration: 0.5, ease: "power2.out" }, 3.45);',
        '    tl.fromTo("#s5-i3", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, 3.55);',
        '    tl.fromTo("#s5-p-r", { x: 0 }, { x: 900, duration: 1.6, ease: "power2.inOut" }, 3.7);',
    ] + tj + [f'    tl.to("#s5-t", {{ opacity: 0, duration: 0.3, ease: "power2.in" }}, {L - 0.45});']
    js[0:0] = []
    corps = corps.replace('<img id="s5-i1" src="assets/ecrans/validation.jpg" alt="" style="opacity:0">', '<img id="s5-i1" src="assets/ecrans/validation.jpg" alt="" style="transform:translateX(394px)">')
    corps = corps.replace('<img id="s5-i2" src="assets/ecrans/wa-0.jpg" alt="" style="opacity:0">', '<img id="s5-i2" src="assets/ecrans/wa-0.jpg" alt="" style="transform:translateY(848px)">')
    cue(g0, 'souffle', -12); cue(g0 + 0.6, 'tic', -18, -.4); cue(g0 + 1.2, 'clic', -10); cue(g0 + 1.35, 'souffle_court', -16, .3)
    cue(g0 + 2.5, 'clic', -10); cue(g0 + 2.65, 'souffle_court', -16); cue(g0 + 3.45, 'clic', -10); cue(g0 + 3.55, 'ping', -14, .2)
    scene(c, L, corps, '\n'.join(js))


# ------------------------------------------------------------------ S6 : constellation d'iPhone -> logo
def s6():
    c, (g0, g1) = 'scene-6', SC[6]; L = round(g1 - g0, 2)
    th, tj = titre('s6-t', 'LA COMMANDE PASSE', 'AU NIVEAU SUPÉRIEUR.', 304, 0.45, 82)
    P = [('s6-a', 'carte-long.jpg', -380, 0.66, 34, 60), ('s6-e', 'wa-1.jpg', 380, 0.66, -34, 60), ('s6-b', 'perso-6.jpg', -205, 0.82, 20, 20),
         ('s6-d', 'panier.jpg', 205, 0.82, -20, 20), ('s6-c', 'accueil.jpg', 0, 1.0, 0, 0)]
    ph = ''.join(tel(i, [(i + '-i', s)]) for i, s, *_ in P)
    ph = ph.replace('src="assets/ecrans/carte-long.jpg" alt="" style=""', 'src="assets/ecrans/carte-long.jpg" alt="" style="height:1500px"')
    pp, pj = particules('p6-', 40, 504, 700, 460, 520, 11)
    corps = f'''      <div class="fond"></div><div class="bokeh" id="s6-bk"></div><div class="faisceau" id="s6-fx"></div>
      <div class="sol" style="left:160px;top:1640px"></div>
      <div class="plein" id="s6-grp">{ph}</div>
      <div class="plein" id="s6-parts" style="opacity:0">{pp}</div>
      <div class="abs" id="s6-halo" style="left:104px;top:180px;width:800px;height:800px;border-radius:50%;background:radial-gradient(closest-side,rgba(227,38,43,.45),rgba(247,194,26,.1) 55%,transparent);opacity:0"></div>
      <div class="abs" id="s6-logo" style="left:331px;top:296px;width:346px;height:360px;opacity:0">
        <img src="assets/img/logo-banav-food.png" alt="" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 30px 60px rgba(0,0,0,.8))">
        <div class="plein" style="-webkit-mask-image:url(assets/img/logo-banav-food.png);mask-image:url(assets/img/logo-banav-food.png);-webkit-mask-size:100% 100%;mask-size:100% 100%;overflow:hidden">
          <div class="abs" id="s6-balai" data-layout-allow-overflow style="left:-300px;top:-100px;width:220px;height:900px;transform:rotate(22deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent)"></div></div></div>
      <div class="bloc" id="s6-bd" style="top:690px;opacity:0"><div class="ui" style="font-size:28px;color:#fff4e6;letter-spacing:.2em">Votre plateforme de commande</div><div class="an" style="font-size:104px;margin-top:10px"><em>{lettres("BIENTÔT")}</em></div><div class="an" style="font-size:104px"><em>{lettres("DISPONIBLE")}</em></div></div>
      <div class="bloc" id="s6-sn" style="top:1060px;opacity:0"><div style="display:inline-flex;align-items:center;gap:18px;height:84px;padding:0 34px;border-radius:42px;background:#fffc00;color:#111;font-family:Inter;font-weight:800;font-size:30px;letter-spacing:.02em;box-shadow:0 24px 50px rgba(0,0,0,.55)">
        <svg viewBox="0 0 24 24" width="38" height="38"><path fill="#111" d="M12 2.2c2.9 0 5.2 2.2 5.2 5.4v2.3l1.6-.5c.5-.1 1 .3.8.8-.2.6-1.5.9-2.2 1.3.4 1.4 1.9 3.3 3.8 3.8.4.1.4.6.1.8-.6.4-1.7.5-2 .8-.2.3 0 .9-.4 1.1-.7.2-1.6-.2-2.7.3-1 .4-2 1.6-4.2 1.6s-3.2-1.2-4.2-1.6c-1.1-.5-2-.1-2.7-.3-.4-.2-.2-.8-.4-1.1-.3-.3-1.4-.4-2-.8-.3-.2-.3-.7.1-.8 1.9-.5 3.4-2.4 3.8-3.8-.7-.4-2-.7-2.2-1.3-.2-.5.3-.9.8-.8l1.6.5V7.6c0-3.2 2.3-5.4 5.2-5.4z"/></svg>
        SNAPCHAT : BANAVFOOD06</div></div>
      {th}
      <div class="lueur" id="{c}-lu"></div>'''
    js = entree(c, L) + [
        '    tl.fromTo("#s6-fx", { rotation: -6 }, { rotation: 6, duration: 6, ease: "none" }, 0);',
        '    tl.fromTo("#s6-bk", { y: 0 }, { y: -140, duration: 6, ease: "none" }, 0);']
    for k, (i, s, x, sc, ry, y) in enumerate(P):
        d = 0.12 * (4 - k) if k < 4 else 0.0
        js.append(f'    tl.fromTo("#{i}", {{ x: {x}, y: {y + 1100}, scale: {sc * 0.95:.3f}, opacity: 0 }}, {{ x: {x}, y: {y + 160}, scale: {sc * 1.02:.3f}, opacity: 1, duration: 1.2, ease: "power3.out" }}, {0.1 + d:.2f});')
        js.append(f'    tl.to("#{i}", {{ y: {y + 120 - (k % 2) * 30}, duration: {1.9 - d:.2f}, ease: "sine.inOut" }}, {1.3 + d:.2f});')
        js.append(f'    tl.fromTo("#{i}-t", {{ rotationY: {ry * 1.6:.0f}, rotationX: 14, transformPerspective: 2400 }}, {{ rotationY: {ry}, rotationX: 6, duration: 3.0, ease: "power2.out" }}, {0.1 + d:.2f});')
    js += ['    tl.fromTo("#s6-c-r", { x: 0 }, { x: 900, duration: 1.4, ease: "power2.inOut" }, 1.3);',
           '    tl.to("#s6-grp", { scale: 0.7, y: 260, opacity: 0, duration: 0.7, ease: "power3.in" }, 2.85);',
           '    tl.to("#s6-t", { opacity: 0, y: -40, duration: 0.4, ease: "power2.in" }, 2.85);',
           '    tl.fromTo("#s6-parts", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, 3.0);']
    for i, dx, dy, dl in pj:
        js.append(f'    tl.fromTo("{i}", {{ x: 0, y: 80 }}, {{ x: {dx:.0f}, y: {dy:.0f}, duration: {2.9 - dl * .4:.2f}, ease: "sine.out" }}, {3.0 + dl * .4:.2f});')
    js += ['    tl.fromTo("#s6-halo", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.1, duration: 1.2, ease: "power2.out" }, 3.0);',
           '    tl.fromTo("#s6-logo", { opacity: 0, scale: 0.6, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1.0, ease: "expo.out" }, 3.05);',
           '    tl.to("#s6-logo", { scale: 1.05, duration: 1.95, ease: "none" }, 4.05);',
           '    tl.fromTo("#s6-balai", { x: 0 }, { x: 1100, duration: 1.0, ease: "power2.inOut" }, 3.7);',
           '    tl.fromTo("#s6-bd", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, 3.45);',
           '    tl.fromTo("#s6-bd .ch", { opacity: 0, y: 40, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "expo.out", stagger: 0.03 }, 3.45);',
           '    tl.fromTo("#s6-sn", { opacity: 0, scale: 0.7, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.7)" }, 3.85);'] + tj
    cue(g0 - 1.0, 'montee', -14); cue(g0, 'impact', -10); cue(g0 + 0.1, 'souffle', -13); cue(g0 + 0.5, 'souffle_doux', -18, .4)
    cue(g0 + 2.0, 'montee', -14); cue(g0 + 2.85, 'souffle', -13); cue(g0 + 3.05, 'impact', -8); cue(g0 + 3.1, 'scintille', -16); cue(g0 + 3.85, 'tic', -14)
    scene(c, L, corps, '\n'.join(js))


def habillage():
    open(os.path.join(R, 'compositions/habillage.html'), 'w').write(f'''<template>
  <style>
    [data-composition-id="habillage"] {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    [data-composition-id="habillage"] .g {{ position: absolute; left: -64px; top: -64px; width: 1208px; height: 2048px; background: url("assets/img/grain.png"); opacity: .5; mix-blend-mode: overlay; }}
    [data-composition-id="habillage"] .v {{ position: absolute; inset: 0; background: radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%); }}
  </style>
  <div id="root" data-composition-id="habillage" data-width="1080" data-height="1920">
    <div class="g clip" id="hb-g" data-start="0" data-duration="{TOTAL}"></div>
    <div class="v clip" id="hb-v" data-start="0" data-duration="{TOTAL}"></div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#hb-g", {{ x: 0, y: 0 }}, {{ x: 48, y: 36, duration: {TOTAL}, ease: "steps(240)" }}, 0);
    window.__timelines["habillage"] = tl;
  </script>
</template>
''')


def voix():
    src = os.path.join(R, 'audio/voix/voix.wav')
    dur = {}
    for k, (a, b, t) in COUPES.items():
        sortie = os.path.join(R, f'audio/voix/{k}.wav')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-af', f'atrim={a}:{b},asetpts=N/SR/TB,afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', sortie], check=True)
        dur[k] = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', sortie]))
    json.dump(dur, open(os.path.join(R, 'audio/voix/durees.json'), 'w'), indent=1)
    json.dump({'voix': {k: v[2] for k, v in COUPES.items()}, 'tempo': TEMPO, 'total': TOTAL}, open(os.path.join(R, 'audio/montage.json'), 'w'), indent=1)


def index():
    dur_audio = TOTAL
    p = os.path.join(R, 'audio/bande-son.wav')
    if os.path.exists(p):
        dur_audio = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p])), 3)
    hosts = '\n'.join(f'      <div id="scene-{k}" class="clip" data-composition-id="scene-{k}" data-composition-src="compositions/scene-{k}.html" data-start="{a}" data-duration="{round(b - a, 2)}" data-track-index="{1 + (k + 1) % 2}" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for k, (a, b) in SC.items())
    open(os.path.join(R, 'index.html'), 'w').write(f'''<!doctype html>
<html lang="fr" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="lib/gsap.min.js"></script>
    <style>
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #030202; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-fps="60" data-width="1080" data-height="1920">
{hosts}
      <div id="habillage" class="clip" data-composition-id="habillage" data-composition-src="compositions/habillage.html" data-start="0" data-duration="{TOTAL}" data-track-index="3" data-width="1080" data-height="1920"></div>
      <audio id="bande-son" src="audio/bande-son.wav" data-start="0" data-duration="{dur_audio}" data-track-index="4" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
''')


os.makedirs(os.path.join(R, 'compositions'), exist_ok=True)
s1(); s2(); s3(); s4(); s5(); s6(); habillage(); voix(); index()
json.dump(sorted(CUES, key=lambda x: x['t']), open(os.path.join(R, 'audio/cues.json'), 'w'), indent=0)
print('ok')
