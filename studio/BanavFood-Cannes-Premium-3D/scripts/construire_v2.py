#!/usr/bin/env python3
"""Refonte publicitaire BANAV FOOD (motion design 2D/2.5D, HyperFrames + GSAP).
Calcule le montage à partir des durées réelles de la voix, puis écrit :
  audio/montage.json, audio/cues.json, compositions/scene-1..7.html, index.html
Usage : python3 scripts/construire_v2.py"""
import json
import os

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TEMPO = 1.05  # débit naturel, très léger resserrement (sans effet audible)
D = json.load(open(os.path.join(R, 'audio/voix/durees.json')))
M = json.load(open(os.path.join(R, 'audio/voix/mots.json')))
ids = ['s1', 's2', 's3', 's4', 's5', 's6', 's7']
V, t = {}, 0.35
for i, k in enumerate(ids):
    if i:
        t += 0.35 if k == 's7' else 0.15
    V[k] = round(t, 3)
    t += D[k] / TEMPO
TOTAL = round(t + 0.85, 2)
START = {k: (0.0 if i == 0 else round(V[k] - 0.5, 3)) for i, k in enumerate(ids)}
DUR = {}
for i, k in enumerate(ids):
    DUR[k] = round((START[ids[i + 1]] + 0.35 if i < 6 else TOTAL) - START[k], 3)
OFF = {k: round(V[k] - START[k], 3) for k in ids}


def w(k, mot, n=0):
    """instant local (dans la scène) du n-ième mot commençant par `mot`"""
    c = [x for x in M[k] if x[0].lower().strip(',.!?-').startswith(mot.lower())]
    return round(c[n][1] / TEMPO + OFF[k], 2)


json.dump({'tempo': TEMPO, 'voix': V, 'total': TOTAL, 'scenes': {k: [START[k], DUR[k]] for k in ids}},
          open(os.path.join(R, 'audio/montage.json'), 'w'), indent=1)

FONTS = '''    @font-face { font-family: "Anton"; src: url("assets/fonts/Anton-400-normal.woff2") format("woff2"); font-weight: 400; }
    @font-face { font-family: "Inter"; src: url("assets/fonts/Inter-800-normal.woff2") format("woff2"); font-weight: 800; }
    @font-face { font-family: "Playfair Display"; src: url("assets/fonts/PlayfairDisplay-800-italic.woff2") format("woff2"); font-weight: 800; font-style: italic; }'''


def css(c):
    P = f'[data-composition-id="{c}"]'
    return f'''    {P} {{ position: absolute; inset: 0; overflow: hidden; }}
    {P} .abs {{ position: absolute; }}
    {P} .plein {{ position: absolute; inset: 0; }}
    {P} .bloc {{ position: absolute; left: 195px; width: 690px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    {P} .l {{ display: block; overflow: hidden; padding: 0.14em 0.12em 0.06em; line-height: 1; white-space: nowrap; }}
    {P} .in, {P} .ch {{ display: inline-block; }}
    {P} .an {{ font-family: "Anton", sans-serif; font-weight: 400; color: #fff4e6; text-transform: uppercase; }}
    {P} .pf {{ font-family: "Playfair Display", serif; font-style: italic; font-weight: 800; color: #f7c21a; }}
    {P} .ui {{ font-family: "Inter", sans-serif; font-weight: 800; color: #fff4e6; letter-spacing: 0.34em; text-transform: uppercase; }}
    {P} .ombre {{ text-shadow: 0 8px 40px rgba(0, 0, 0, 0.7), 0 2px 6px rgba(0, 0, 0, 0.5); }}
    {P} .jaune {{ color: #f7c21a; }}
    {P} .rouge {{ color: #e3262b; }}
    {P} .fond {{ background: radial-gradient(120% 80% at 50% 40%, #24130a 0%, #0c0705 55%, #040202 100%); }}
    {P} .bokeh {{ position: absolute; left: -160px; top: -240px; width: 1400px; height: 2400px; }}
    {P} .filet {{ width: 420px; height: 3px; background: linear-gradient(90deg, rgba(247,194,26,0), #f7c21a 25%, #ffe08a 50%, #f7c21a 75%, rgba(247,194,26,0)); box-shadow: 0 0 16px rgba(247,194,26,0.6); }}
    {P} .vign {{ background: radial-gradient(110% 75% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%); }}
    {P} .balai {{ position: absolute; top: -20%; width: 34%; height: 140%; background: linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,240,210,0.55) 50%, rgba(255,255,255,0) 100%); }}'''


def split(t, cls='ch'):
    return ''.join('<span class="ch">&nbsp;</span>' if c == ' ' else f'<span class="{cls}">{c}</span>' for c in t)


def scene(c, k, corps, js, extra=''):
    import re
    L = DUR[k]
    auto = []
    def strip(m):
        tag = m.group(0)
        i = re.search(r'id="([^"]+)"', tag).group(1)
        a = float(re.search(r'data-start="([^"]+)"', tag).group(1)); d = float(re.search(r'data-duration="([^"]+)"', tag).group(1))
        if a > 0.01 and not re.search(r'fromTo\(\[?[^{]*"#' + re.escape(i) + r'"[^{]*\{[^}]*opacity: 0', js):
            auto.append(f'    tl.fromTo("#{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.1, ease: "none" }}, {round(a, 2)});')
        e = a + d
        if e < L - 0.05 and not re.search(r'to\("#' + re.escape(i) + r'", \{[^}]*opacity: 0', js) and f'"#{i}", {{ opacity: 1' not in js:
            auto.append(f'    tl.to("#{i}", {{ opacity: 0, duration: 0.12, ease: "none" }}, {round(e - 0.12, 2)});')
        tag = re.sub(r'\s*data-start="[^"]*"', '', tag); tag = re.sub(r'\s*data-duration="[^"]*"', '', tag)
        return tag.replace(' clip"', '"').replace('"clip ', '"')
    corps = re.sub(r'<(?:div|img|svg)\b[^>]*data-start="[^"]*"[^>]*>', strip, corps)
    corps = f'    <div class="plein clip" id="{c}-cadre" data-start="0" data-duration="{L}">\n' + corps + '\n    </div>'
    js = js + '\n' + '\n'.join(auto)
    js = js.replace('"#root"', "'[data-composition-id=\"" + c + "\"]'")
    s = f'''<template>
  <style>
{FONTS}
{css(c)}
{extra}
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
'''
    open(os.path.join(R, f'compositions/{c}.html'), 'w').write(s)


def masque(src):
    return f'-webkit-mask-image: url({src}); mask-image: url({src}); -webkit-mask-size: 100% 100%; mask-size: 100% 100%;'


CUES = []
cue = lambda typ, k, tl, g=0.0, pan=0.0: CUES.append({'type': typ, 't': round(START[k] + tl, 3), 'gain': g, 'pan': pan})
for k in ids[1:]:
    cue('souffle', k, -0.25, -15)

# ---------------- S1 · accroche CANNES → logo ----------------
k = 's1'; c = 'scene-1'; L = DUR[k]
tb = w(k, 'banafood'); tg = w(k, 'gourmandise')
scene(c, k, f'''    <div class="plein fond clip" id="s1-fond" data-start="0" data-duration="{L}"></div>
    <img class="bokeh clip" id="s1-bk1" data-start="0" data-duration="{L}" src="assets/v2/bokeh-1.png" alt="" />
    <img class="bokeh clip" id="s1-bk0" data-start="0" data-duration="{L}" src="assets/v2/bokeh-0.png" alt="" />
    <div class="abs clip" id="s1-rai" data-start="0" data-duration="1.6" style="left: -300px; top: 905px; width: 1700px; height: 8px; border-radius: 4px; background: linear-gradient(90deg, rgba(247,194,26,0), #ffe7a8 50%, rgba(247,194,26,0)); box-shadow: 0 0 40px 10px rgba(247,160,40,0.55);"></div>
    <div class="bloc clip" id="s1-t1" data-start="0" data-duration="{tb - 0.15}" style="top: 700px">
      <div class="l an ombre" style="font-size: 210px"><span class="in">{split('Cannes')}</span></div>
      <div class="l ui ombre" style="font-size: 38px; margin-top: 10px"><span class="in" id="s1-prep">Préparez-vous</span></div>
    </div>
    <div class="abs clip" id="s1-halo" data-start="{tb - 0.3}" data-duration="{L - tb + 0.3}" style="left: 90px; top: 380px; width: 900px; height: 900px; border-radius: 50%; background: radial-gradient(circle, rgba(247,194,26,0.45) 0%, rgba(227,38,43,0.25) 35%, rgba(0,0,0,0) 70%);"></div>
    <div class="abs clip" id="s1-b1" data-start="{tb - 0.2}" data-duration="{L - tb + 0.2}" style="left: -200px; top: 760px; width: 1480px; height: 86px; background: #e3262b; transform: rotate(-16deg);"></div>
    <div class="abs clip" id="s1-b2" data-start="{tb - 0.2}" data-duration="{L - tb + 0.2}" style="left: -200px; top: 870px; width: 1480px; height: 26px; background: #f7c21a; transform: rotate(-16deg);"></div>
    <img class="abs clip" id="s1-logo" data-start="{tb - 0.1}" data-duration="{L - tb + 0.1}" src="assets/logo/logo-banav-food.png" alt="Banav' Food" style="left: 252px; top: 470px; width: 576px; height: 598px; filter: drop-shadow(0 24px 50px rgba(0,0,0,0.7));" />
    <div class="abs clip" id="s1-lumi" data-start="{tb + 0.3}" data-duration="1.2" style="left: 252px; top: 470px; width: 576px; height: 598px; overflow: hidden; {masque('assets/logo/logo-banav-food.png')}"><div class="balai" id="s1-balai"></div></div>
    <div class="bloc clip" id="s1-t2" data-start="{tg - 0.95}" data-duration="{L - tg + 0.95}" style="top: 1110px">
      <div class="l pf ombre" style="font-size: 66px"><span class="in" id="s1-vague">une vague de gourmandise</span></div>
    </div>''', f'''    tl.fromTo(["#s1-bk0", "#s1-bk1"], {{ opacity: 0, y: 0 }}, {{ opacity: 1, y: -120, duration: {L}, ease: "none", stagger: 0 }}, 0);
    tl.fromTo("#s1-bk1", {{ scale: 1.1 }}, {{ scale: 1.0, duration: {L}, ease: "none" }}, 0);
    tl.fromTo("#s1-rai", {{ x: -1500, opacity: 1 }}, {{ x: 1500, duration: 1.1, ease: "power2.inOut" }}, 0);
    tl.fromTo("#s1-t1 .ch", {{ yPercent: 55 }}, {{ yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 }}, 0);
    tl.fromTo("#s1-t1", {{ scale: 1 }}, {{ scale: 1.08, duration: {tb}, ease: "none" }}, 0);
    tl.fromTo("#s1-prep", {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {w(k, 'préparez') - 0.05});
    tl.fromTo("#s1-t1", {{ opacity: 1, filter: "blur(0px)" }}, {{ opacity: 0, filter: "blur(12px)", duration: 0.3, ease: "power2.in", immediateRender: false }}, {tb - 0.45});
    tl.fromTo("#s1-halo", {{ scale: 0.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" }}, {tb - 0.3});
    tl.fromTo("#s1-b1", {{ xPercent: -110 }}, {{ xPercent: 0, duration: 0.6, ease: "expo.out" }}, {tb - 0.2});
    tl.fromTo("#s1-b2", {{ xPercent: 110 }}, {{ xPercent: 0, duration: 0.6, ease: "expo.out" }}, {tb - 0.12});
    tl.fromTo(["#s1-b1", "#s1-b2"], {{ x: 0 }}, {{ x: -60, duration: {L - tb}, ease: "none", immediateRender: false }}, {tb + 0.4});
    tl.fromTo("#s1-logo", {{ opacity: 0, scale: 0.78, y: 40 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "back.out(1.6)" }}, {tb - 0.1});
    tl.to("#s1-logo", {{ scale: 1.05, duration: {L - tb - 0.7}, ease: "none" }}, {tb + 0.7});
    tl.fromTo("#s1-balai", {{ xPercent: -120 }}, {{ xPercent: 320, duration: 0.9, ease: "power2.inOut" }}, {tb + 0.3});
    tl.fromTo("#s1-vague", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }}, {tg - 0.95});''')
cue('montee', k, 0.0, -14); cue('souffle', k, 0.05, -17, -0.3); cue('impact', k, tb - 0.05, -11); cue('scintille', k, tb + 0.3, -20)

# ---------------- S2 · saveurs lyonnaises : tacos puis gratiné ----------------
k = 's2'; c = 'scene-2'; L = DUR[k]
tly = w(k, 'lyonnaise'); tta = w(k, 'tacos'); tge = w(k, 'généreux'); tcr = w(k, 'croustillant'); tgr = w(k, 'gratinée'); tir = w(k, 'irrésistible')
tdr = tgr - 0.55
scene(c, k, f'''    <div class="plein fond clip" id="s2-fond" data-start="0" data-duration="{L}"></div>
    <img class="bokeh clip" id="s2-bk" data-start="0" data-duration="{L}" src="assets/v2/bokeh-0.png" alt="" style="opacity: 0.6" />
    <div class="abs an clip" id="s2-lyon" data-start="0" data-duration="{tdr + 0.5}" data-layout-allow-overflow data-layout-allow-safe-zone style="left: 40px; top: 1160px; font-size: 470px; line-height: 1; color: rgba(0,0,0,0); -webkit-text-stroke: 2px rgba(247,194,26,0.32);">LYON</div>
    <div class="bloc clip" id="s2-titre" data-start="0.3" data-duration="{tdr + 0.2}" style="top: 300px">
      <div class="l ui ombre" style="font-size: 38px"><span class="in" id="s2-les">Les saveurs</span></div>
      <div class="l an ombre" style="font-size: 138px"><span class="in">{split('Lyonnaises')}</span></div>
      <div class="l pf ombre" style="font-size: 72px"><span class="in" id="s2-nom">le tacos</span></div>
    </div>
    <div class="abs clip" id="s2-ombre" data-start="{tta - 0.2}" data-duration="{tdr - tta + 0.7}" style="left: 190px; top: 1150px; width: 700px; height: 110px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.75), rgba(0,0,0,0));"></div>
    <img class="abs clip" id="s2-tacos" data-start="{tta - 0.2}" data-duration="{tdr - tta + 0.7}" src="assets/v2/tacos.png" alt="Tacos" style="left: 170px; top: 680px; width: 740px; height: auto; filter: drop-shadow(0 30px 40px rgba(0,0,0,0.6));" />
    <div class="abs clip" id="s2-lumi" data-start="{tta + 0.5}" data-duration="1.1" style="left: 170px; top: 680px; width: 740px; height: 691px; overflow: hidden; {masque('assets/v2/tacos.png')}"><div class="balai" id="s2-balai"></div></div>
    <div class="abs clip" id="s2-p1" data-start="{tge - 0.1}" data-duration="{tdr - tge + 0.6}" style="left: 150px; top: 700px;"><div class="ui" style="font-size: 30px; padding: 16px 26px; border: 2px solid #f7c21a; border-radius: 999px; background: rgba(10,6,4,0.55);">Généreux</div></div>
    <div class="abs clip" id="s2-p2" data-start="{tcr - 0.1}" data-duration="{tdr - tcr + 0.6}" style="left: 450px; top: 1150px;"><div class="ui" style="font-size: 30px; padding: 16px 26px; border: 2px solid #f7c21a; border-radius: 999px; background: rgba(10,6,4,0.55);">Croustillant</div></div>
    <img class="plein clip" id="s2-gflou" data-start="{tdr + 0.3}" data-duration="{L - tdr - 0.3}" src="assets/v2/gratin-flou.jpg" alt="" style="width: 1080px; height: 1920px;" />
    <div class="plein vign clip" id="s2-gv" data-start="{tdr + 0.3}" data-duration="{L - tdr - 0.3}"></div>
    <img class="abs clip" id="s2-gratin" data-start="{tdr + 0.3}" data-duration="{L - tdr - 0.3}" src="assets/v2/gratin.jpg" alt="Tacos gratiné" style="left: -260px; top: 700px; width: 1600px; height: 436px; -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 18%, #000 82%, rgba(0,0,0,0) 100%); mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 18%, #000 82%, rgba(0,0,0,0) 100%);" />
    <div class="bloc clip" id="s2-g" data-start="{tdr + 0.4}" data-duration="{L - tdr - 0.4}" style="top: 330px">
      <div class="l ui ombre" style="font-size: 40px"><span class="in" id="s2-gt">Le tacos</span></div>
      <div class="l an ombre" style="font-size: 200px"><span class="in">{split('Gratiné')}</span></div>
    </div>
    <div class="bloc clip" id="s2-irr" data-start="{tir - 0.1}" data-duration="{L - tir + 0.1}" style="top: 1150px">
      <div class="l pf ombre" style="font-size: 72px"><span class="in" id="s2-irr-in">irrésistible</span></div>
    </div>
    <svg class="abs clip" id="s2-drip" data-start="{tdr}" data-duration="1.3" data-layout-allow-overflow viewBox="0 0 1080 2300" width="1080" height="2300" style="left: 0; top: 0;"><path fill="#f7c21a" d="M0 0H1080V2000C1060 2000 1050 2100 1030 2100C1010 2100 1005 2000 980 2000C940 2000 930 2230 890 2230C850 2230 850 2000 810 2000C770 2000 760 2080 730 2080C700 2080 690 2000 650 2000C600 2000 590 2260 540 2260C490 2260 480 2000 440 2000C400 2000 395 2120 360 2120C325 2120 320 2000 280 2000C240 2000 230 2200 190 2200C150 2200 150 2000 110 2000C80 2000 70 2060 50 2060C30 2060 25 2000 0 2000Z"/></svg>
    <div class="abs clip" id="s2-barre" data-start="0" data-duration="0.6" style="left: 0; top: 0; width: 1080px; height: 30px; background: #e3262b; box-shadow: 0 0 40px rgba(227,38,43,0.8);"></div>''', f'''    tl.fromTo("#root", {{ clipPath: "inset(100% 0% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power3.inOut" }}, 0);
    tl.fromTo("#s2-barre", {{ y: 1920 }}, {{ y: -40, duration: 0.45, ease: "power3.inOut" }}, 0);
    tl.fromTo("#s2-bk", {{ y: 0 }}, {{ y: -160, duration: {L}, ease: "none" }}, 0);
    tl.fromTo("#s2-lyon", {{ x: 0 }}, {{ x: -120, duration: {tdr + 0.5}, ease: "none" }}, 0);
    tl.fromTo("#s2-les", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, 0.35);
    tl.fromTo("#s2-titre .ch", {{ yPercent: 130 }}, {{ yPercent: 0, duration: 0.6, ease: "expo.out", stagger: 0.035 }}, {tly - 0.3});
    tl.fromTo("#s2-nom", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }}, {tta - 0.05});
    tl.fromTo("#s2-tacos", {{ x: 700, rotation: 22, scale: 0.8, opacity: 0 }}, {{ x: 0, rotation: -4, scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" }}, {tta - 0.2});
    tl.to("#s2-tacos", {{ y: -18, rotation: -2, scale: 1.04, duration: {tdr - tta - 0.6}, ease: "sine.inOut" }}, {tta + 0.7});
    tl.fromTo("#s2-ombre", {{ opacity: 0, scaleX: 0.5 }}, {{ opacity: 1, scaleX: 1, duration: 0.8, ease: "power3.out" }}, {tta});
    tl.fromTo("#s2-balai", {{ xPercent: -120 }}, {{ xPercent: 320, duration: 1.0, ease: "power2.inOut" }}, {tta + 0.5});
    tl.fromTo("#s2-p1", {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: "back.out(2)" }}, {tge - 0.1});
    tl.fromTo("#s2-p2", {{ opacity: 0, x: 40 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: "back.out(2)" }}, {tcr - 0.1});
    tl.fromTo("#s2-drip", {{ y: -2320 }}, {{ y: 0, duration: 0.45, ease: "power2.in" }}, {tdr});
    tl.to("#s2-drip", {{ y: 2350, duration: 0.7, ease: "power2.in" }}, {tdr + 0.5});
    tl.fromTo("#s2-gflou", {{ scale: 1.15 }}, {{ scale: 1.0, duration: {L - tdr}, ease: "none" }}, {tdr + 0.3});
    tl.fromTo("#s2-gratin", {{ x: 60, scale: 1.0 }}, {{ x: -60, scale: 1.12, duration: {L - tdr}, ease: "none" }}, {tdr + 0.3});
    tl.fromTo("#s2-gt", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {tdr + 0.75});
    tl.fromTo("#s2-g .ch", {{ yPercent: 130, rotation: 6 }}, {{ yPercent: 0, rotation: 0, duration: 0.6, ease: "expo.out", stagger: 0.045 }}, {tgr - 0.1});
    tl.fromTo("#s2-irr-in", {{ opacity: 0, scale: 0.85 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)" }}, {tir - 0.1});''')
cue('ping', k, tly - 0.25, -22); cue('souffle_court', k, tta - 0.2, -18, 0.5); cue('pop', k, tge - 0.1, -24, -0.4); cue('pop', k, tcr - 0.1, -24, 0.4)
cue('souffle', k, tdr - 0.1, -16); cue('impact', k, tgr, -15); cue('scintille', k, tir, -24)

# ---------------- S3 · smash burgers ----------------
k = 's3'; c = 'scene-3'; L = DUR[k]
tsm = w(k, 'smash'); ti = [w(k, 'pimp'), w(k, 'steak'), w(k, 'cheddar'), w(k, 'sauce')]
noms = ['Pain brioché', 'Steak boucher', 'Cheddar fondant', 'Sauce maison']
burgers = [('double', 'Smash Double'), ('classic', 'Smash Classic'), ('americain', "Smash L'Américain"), ('honey', 'Smash Honey')]
niveaux = [640, 800, 830, 900]
imgs = ''
for i, (b, n) in enumerate(burgers):
    a = 0.55 if i == 0 else ti[i] - 0.1
    e = (ti[i + 1] - 0.1 if i < 3 else L) - a + 0.15
    imgs += f'    <img class="abs clip" id="s3-b{i}" data-start="{round(a, 2)}" data-duration="{round(min(e, L - a), 2)}" src="assets/v2/smash-{b}.png" alt="{n}" style="left: 50px; top: 500px; width: 980px; height: 453px;" />\n'
mots = ''.join(f'''    <div class="bloc clip" id="s3-m{i}" data-start="{round(t0 - 0.1, 2)}" data-duration="{round((ti[i + 1] - 0.1 if i < 3 else L) - t0 + 0.1, 2)}" style="top: 1060px">
      <div class="l an jaune ombre" style="font-size: 82px"><span class="in" id="s3-m{i}-in">{n}</span></div>
    </div>
''' for i, (t0, n) in enumerate(zip(ti, noms)))
js_b = ''
for i in range(4):
    a = 0.55 if i == 0 else ti[i] - 0.1
    js_b += f'    tl.fromTo("#s3-b{i}", {{ opacity: 0, scale: {0.7 if i == 0 else 0.92}, y: {260 if i == 0 else 0} }}, {{ opacity: 1, scale: 1, y: 0, duration: {0.8 if i == 0 else 0.35}, ease: "power3.out" }}, {round(a, 2)});\n'
    js_b += f'    tl.to("#s3-b{i}", {{ scale: 1.06, duration: 0.9, ease: "none" }}, {round(a + (0.82 if i == 0 else 0.37), 2)});\n'
for i, t0 in enumerate(ti):
    js_b += f'    tl.fromTo("#s3-m{i}-in", {{ opacity: 0, scale: 0.8 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }}, {round(t0 - 0.1, 2)});\n'
    dy, sy = niveaux[i] - 640, round((1070 - niveaux[i]) / 430, 3)
    if i == 0:
        js_b += f'    tl.fromTo("#s3-fl", {{ y: 0, scaleY: 0 }}, {{ y: 0, scaleY: {sy}, duration: 0.4, ease: "power3.out" }}, {round(t0 - 0.05, 2)});\n'
    else:
        js_b += f'    tl.to("#s3-fl", {{ y: {dy}, scaleY: {sy}, duration: 0.3, ease: "power2.inOut" }}, {round(t0 - 0.1, 2)});\n'
        js_b += f'    tl.to("#s3-pt", {{ y: {dy}, duration: 0.3, ease: "power2.inOut" }}, {round(t0 - 0.1, 2)});\n'
    cue('clic', k, t0 - 0.1, -22, 0.3 if i % 2 else -0.3)
scene(c, k, f'''    <div class="plein clip" id="s3-fond" data-start="0" data-duration="{L}" style="background: radial-gradient(90% 55% at 50% 62%, #3a120c 0%, #120807 55%, #050303 100%);"></div>
    <img class="bokeh clip" id="s3-bk" data-start="0" data-duration="{L}" src="assets/v2/bokeh-1.png" alt="" style="opacity: 0.45" />
    <div class="bloc clip" id="s3-t" data-start="0.3" data-duration="{L - 0.3}" style="top: 300px">
      <div class="l ui ombre" style="font-size: 38px"><span class="in" id="s3-cote">Côté burgers</span></div>
      <div class="l an ombre" style="font-size: 102px"><span class="in" id="s3-smash">Smash <span class="jaune">burgers</span></span></div>
    </div>
{imgs}    <div class="abs clip" id="s3-fl" data-start="{ti[0] - 0.1}" data-duration="{L - ti[0] + 0.1}" style="left: 539px; top: 640px; width: 2px; height: 430px; background: linear-gradient(180deg, #f7c21a, rgba(247,194,26,0.2)); transform-origin: 50% 0%;"></div>
    <div class="abs clip" id="s3-pt" data-start="{ti[0] - 0.1}" data-duration="{L - ti[0] + 0.1}" style="left: 531px; top: 631px; width: 18px; height: 18px; border-radius: 50%; background: #f7c21a; box-shadow: 0 0 18px #f7c21a;"></div>
{mots}''', f'''    tl.fromTo("#root", {{ x: 1080, skewX: -8 }}, {{ x: 0, skewX: 0, duration: 0.5, ease: "power3.out" }}, 0);
    tl.fromTo("#s3-bk", {{ x: 0 }}, {{ x: -140, duration: {L}, ease: "none" }}, 0);
    tl.fromTo("#s3-cote", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, 0.35);
    tl.fromTo("#s3-smash", {{ opacity: 0, scale: 1.6 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "power4.in" }}, {tsm - 0.25});
{js_b}''')
cue('impact', k, tsm + 0.15, -14)

# ---------------- S4 · la pizza boisée (produit vedette) ----------------
k = 's4'; c = 'scene-4'; L = DUR[k]
tst = w(k, 'star'); tpz = w(k, 'pizza'); tpo = w(k, 'poulet'); tpv = w(k, 'poivrons'); tfr = w(k, 'fromage'); tpa = w(k, 'pâte'); tin = w(k, 'incontournable')
m0, m1 = tpo - 0.45, tin - 0.6  # séquence macro
S_ = 1.08
W_, H_ = 2880 * S_, 2188 * S_
def pos(fx, fy):
    x = min(0, max(1080 - W_, 540 - fx * S_)); y = min(0, max(1920 - H_, 960 - fy * S_))
    return round(x), round(y)
plans = [(tpo, 1320, 1480, 'Poulet'), (tpv, 1960, 960, 'Poivrons'), (tfr, 900, 1250, 'Fromage fondant'), (tpa, 2600, 1900, 'Pâte dorée')]
mac_js = ''
x0, y0 = pos(plans[0][1] - 120, plans[0][2] - 80)
mac_js += f'    tl.fromTo("#s4-mi", {{ x: {x0}, y: {y0}, scale: 1 }}, {{ x: {x0}, y: {y0}, scale: 1, duration: 0.01 }}, {m0});\n'
for i, (t0, fx, fy, n) in enumerate(plans):
    x, y = pos(fx, fy)
    mac_js += f'    tl.to("#s4-mi", {{ x: {x}, y: {y}, duration: {0.55 if i == 0 else 0.5}, ease: "power2.inOut" }}, {round(t0 - (0.41 if i == 0 else 0.33), 2)});\n'
    x2, y2 = pos(fx + 60, fy - 40)
    nxt = plans[i + 1][0] - 0.35 if i < 3 else m1
    mac_js += f'    tl.to("#s4-mi", {{ x: {x2}, y: {y2}, duration: {round(nxt - t0 - 0.25, 2)}, ease: "none" }}, {round(t0 + 0.2, 2)});\n'
    cue('souffle_doux', k, t0 - 0.4, -24, 0.3 if i % 2 else -0.3)
labels = ''.join(f'''    <div class="bloc clip" id="s4-l{i}" data-start="{round(t0 - 0.15, 2)}" data-duration="{round((plans[i + 1][0] - 0.2 if i < 3 else m1 + 0.3) - t0 + 0.15, 2)}" style="top: 1000px">
      <div class="l ui jaune ombre" style="font-size: 30px"><span class="in" id="s4-n{i}">0{i + 1}</span></div>
      <div class="l an ombre" style="font-size: {112 if len(n) < 11 else 92}px"><span class="in" id="s4-w{i}">{n}</span></div>
    </div>
''' for i, (t0, fx, fy, n) in enumerate(plans))
lab_js = ''.join(f'''    tl.fromTo("#s4-n{i}", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }}, {round(t0 - 0.15, 2)});
    tl.fromTo("#s4-w{i}", {{ yPercent: 120 }}, {{ yPercent: 0, duration: 0.5, ease: "expo.out" }}, {round(t0 - 0.1, 2)});
''' for i, (t0, fx, fy, n) in enumerate(plans))
vap = ''.join(f'    <img class="abs clip" id="s4-v{i}" data-start="{0.3 + i * 0.05}" data-duration="{L - 0.3 - i * 0.05}" src="assets/v2/vapeur-{i}.png" alt="" style="left: {200 + i * 230}px; top: 420px; width: 420px; height: 700px; opacity: 0;" />\n' for i in range(3))
vap_js = ''.join(f'    tl.fromTo("#s4-v{i}", {{ y: 260, opacity: 0, scale: 0.8 }}, {{ y: -220, opacity: 0.55, scale: 1.25, duration: 3.2, ease: "sine.out", repeat: {int(L / 3.2) + 1}, delay: 0 }}, {0.6 + i * 1.0});\n' for i in range(3))
scene(c, k, f'''    <div class="plein clip" id="s4-fond" data-start="0" data-duration="{L}" style="background: radial-gradient(70% 45% at 50% 46%, #3b2312 0%, #120a06 55%, #030202 100%);"></div>
    <div class="abs clip" id="s4-ombre" data-start="0" data-duration="{L}" style="left: 40px; top: 470px; width: 1000px; height: 1000px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.85) 70%, rgba(0,0,0,0)); transform: translateY(40px) scale(1.06);"></div>
    <img class="abs clip" id="s4-pz" data-start="0" data-duration="{L}" src="assets/v2/pizza-dessus.jpg" alt="Pizza boisée" style="left: 60px; top: 480px; width: 960px; height: 960px; border-radius: 50%;" />
    <div class="abs clip" id="s4-spot" data-start="0" data-duration="{L}" style="left: 60px; top: 480px; width: 960px; height: 960px; border-radius: 50%; background: radial-gradient(60% 60% at 40% 35%, rgba(255,230,190,0.28), rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%);"></div>
{vap}    <div class="plein clip" id="s4-mac" data-start="{m0}" data-duration="{m1 - m0 + 0.6}" style="overflow: hidden;"><img id="s4-mi" class="abs" src="assets/v2/pizza-macro.jpg" alt="Pizza boisée, gros plan" style="left: 0; top: 0; width: {round(W_)}px; height: {round(H_)}px; transform-origin: 0 0;" /><div class="plein vign"></div><div class="plein" style="background: linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 80%);"></div></div>
    <div class="bloc clip" id="s4-t1" data-start="{tst - 0.15}" data-duration="{m0 - tst + 0.2}" style="top: 300px">
      <div class="l ui ombre" style="font-size: 36px"><span class="in" id="s4-star">La vraie star</span></div>
      <div class="l an ombre" style="font-size: 230px; margin-top: -10px"><span class="in">{split('Boisée')}</span></div>
      <div id="s4-trait" style="width: 300px; height: 10px; background: #e3262b; margin-top: 4px;"></div>
    </div>
{labels}    <div class="bloc clip" id="s4-t2" data-start="{tin - 0.2}" data-duration="{L - tin + 0.2}" style="top: 300px">
      <div class="l ui ombre" style="font-size: 36px"><span class="in" id="s4-notre">La pizza boisée</span></div>
      <div class="l an jaune ombre" style="font-size: 100px"><span class="in" id="s4-inc">Incontournable</span></div>
    </div>''', f'''    tl.fromTo("#root", {{ clipPath: "circle(0% at 50% 50%)" }}, {{ clipPath: "circle(75% at 50% 50%)", duration: 0.6, ease: "power2.inOut" }}, 0);
    tl.fromTo("#s4-pz", {{ rotation: -10, scale: 0.86 }}, {{ rotation: 14, scale: 1.0, duration: {L}, ease: "none" }}, 0);
    tl.fromTo(["#s4-spot", "#s4-ombre"], {{ opacity: 0 }}, {{ opacity: 1, duration: 0.9, ease: "power2.out" }}, 0.15);
{vap_js}    tl.fromTo("#s4-star", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {tst - 0.15});
    tl.fromTo("#s4-t1 .ch", {{ yPercent: 130, scale: 1.3 }}, {{ yPercent: 0, scale: 1, duration: 0.5, ease: "expo.out", stagger: 0.04 }}, {tpz + 0.2});
    tl.fromTo("#s4-trait", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.6, ease: "expo.out" }}, {tpz + 0.5});
    tl.fromTo("#s4-mac", {{ opacity: 0, scale: 0.55 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: "power3.inOut" }}, {m0});
{mac_js}    tl.to("#s4-mac", {{ opacity: 0, scale: 0.6, duration: 0.55, ease: "power3.inOut" }}, {m1});
{lab_js}    tl.fromTo("#s4-notre", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {tin - 0.2});
    tl.fromTo("#s4-inc", {{ yPercent: 120 }}, {{ yPercent: 0, duration: 0.55, ease: "expo.out" }}, {tin - 0.05});''')
cue('clunk', k, 0.05, -15); cue('gresille', k, 0.4, -34); cue('impact', k, tpz + 0.35, -11); cue('scintille', k, tin, -22)

# ---------------- S5 · diversité de la carte ----------------
k = 's5'; c = 'scene-5'; L = DUR[k]
items = [('tenders', 'Tenders', w(k, 'tenders')), ('nuggets', 'Nuggets', w(k, 'nuggets')), ('cordon-bleu', 'Cordon bleu', w(k, 'cordon')),
         ('smash-classic', 'Burgers', w(k, 'burgers')), ('tacos', 'Tacos', w(k, 'tacos'))]
tno = w(k, 'nombreuses'); ten = w(k, 'toutes')
corps, js = '', ''
for i, (img, n, t0) in enumerate(items):
    fin = (items[i + 1][2] - 0.12 if i < 4 else tno - 0.15) + 0.05
    a = round(t0 - 0.12, 2)
    corps += f'''    <img class="abs clip" id="s5-i{i}" data-start="{a}" data-duration="{round(fin - a, 2)}" src="assets/v2/{img}.png" alt="{n}" style="left: 190px; top: 560px; width: 700px; height: 420px; object-fit: contain; filter: drop-shadow(0 26px 34px rgba(0,0,0,0.6));" />
    <div class="bloc clip" id="s5-w{i}" data-start="{a}" data-duration="{round(fin - a, 2)}" style="top: 1000px">
      <div class="l an ombre" style="font-size: 128px"><span class="in">{split(n)}</span></div>
    </div>
'''
    js += f'''    tl.fromTo("#s5-i{i}", {{ opacity: 0, scale: 0.55, rotation: {-14 if i % 2 else 14} }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.45, ease: "back.out(1.7)" }}, {a});
    tl.fromTo("#s5-w{i} .ch", {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)", stagger: 0.025 }}, {a});
    tl.to("#s5-i{i}", {{ opacity: 0, scale: 1.25, y: -80, duration: 0.25, ease: "power2.in" }}, {round(fin - 0.25, 2)});
    tl.to("#s5-w{i}", {{ opacity: 0, y: -50, duration: 0.25, ease: "power2.in" }}, {round(fin - 0.25, 2)});
'''
    cue('tic', k, a, -21, 0.25 if i % 2 else -0.25)
rang = ['smash-americain', 'chicken-pane', 'smash-honey', 'escalope', 'smash-double', 'viande-hachee']
row = lambda ls: ''.join(f'<img src="assets/v2/{x}.png" alt="" style="height: 300px; width: 420px; object-fit: contain; margin: 0 18px; filter: drop-shadow(0 18px 24px rgba(0,0,0,0.55));" />' for x in ls)
corps += f'''    <div class="abs clip" id="s5-r1" data-start="{tno - 0.2}" data-duration="{L - tno + 0.2}" data-layout-allow-overflow style="left: 0; top: 760px; display: flex; white-space: nowrap; transform: rotate(-5deg);">{row(rang[:3])}</div>
    <div class="abs clip" id="s5-r2" data-start="{tno - 0.1}" data-duration="{L - tno + 0.1}" data-layout-allow-overflow style="left: 0; top: 1060px; display: flex; white-space: nowrap; transform: rotate(-5deg);">{row(rang[3:])}</div>
    <div class="bloc clip" id="s5-n" data-start="{tno - 0.2}" data-duration="{L - tno + 0.2}" style="top: 330px">
      <div class="l ui ombre" style="font-size: 36px"><span class="in" id="s5-de">Et de nombreuses</span></div>
      <div class="l an jaune ombre" style="font-size: 140px"><span class="in">{split('Nouveautés')}</span></div>
    </div>
    <div class="bloc clip" id="s5-e" data-start="{tno + 0.5}" data-duration="{L - tno - 0.5}" style="top: 1150px">
      <div class="l pf ombre" style="font-size: 66px"><span class="in" id="s5-env" style="display:inline-block; background: rgba(12,7,5,.82); padding: 6px 34px 14px; border-radius: 60px; box-shadow: 0 10px 40px rgba(0,0,0,.6)">pour toutes les envies</span></div>
    </div>
'''
js += f'''    tl.fromTo("#s5-r1", {{ x: 0, opacity: 0 }}, {{ x: -420, opacity: 1, duration: {L - tno + 0.2}, ease: "none" }}, {tno - 0.2});
    tl.fromTo("#s5-r2", {{ x: -280, opacity: 0 }}, {{ x: 120, opacity: 1, duration: {L - tno + 0.1}, ease: "none" }}, {tno - 0.1});
    tl.fromTo("#s5-de", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }}, {tno - 0.2});
    tl.fromTo("#s5-n .ch", {{ yPercent: 130 }}, {{ yPercent: 0, duration: 0.5, ease: "expo.out", stagger: 0.035 }}, {tno + 0.15});
    tl.fromTo("#s5-env", {{ opacity: 0, y: 26 }}, {{ opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }}, {tno + 0.5});
'''
scene(c, k, f'''    <div class="plein fond clip" id="s5-fond" data-start="0" data-duration="{L}"></div>
    <img class="bokeh clip" id="s5-bk" data-start="0" data-duration="{L}" src="assets/v2/bokeh-1.png" alt="" style="opacity: 0.55" />
    <div class="abs clip" id="s5-halo" data-start="0" data-duration="{L}" style="left: 40px; top: 360px; width: 1000px; height: 1000px; border-radius: 50%; background: radial-gradient(circle, rgba(227,38,43,0.30), rgba(0,0,0,0) 65%);"></div>
{corps}''', f'''    tl.fromTo("#root", {{ scale: 1.3, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" }}, 0);
    tl.fromTo("#s5-bk", {{ y: 0 }}, {{ y: -200, duration: {L}, ease: "none" }}, 0);
{js}''')
cue('souffle', k, tno - 0.3, -18); cue('impact', k, tno + 0.2, -17)

# ---------------- S6 · commande sur Snapchat ----------------
k = 's6'; c = 'scene-6'; L = DUR[k]
tco = w(k, 'commander'); tsn = w(k, 'snapchat'); tha = w(k, 'banafood')
pseudo = 'banavfood06'
scene(c, k, f'''    <div class="plein clip" id="s6-fond" data-start="0" data-duration="{L}" style="background: radial-gradient(90% 60% at 50% 45%, #fffc00 0%, #ffe600 70%, #f5cf00 100%);"></div>
    <div class="abs clip" id="s6-raies" data-start="0" data-duration="{L}" data-layout-allow-overflow style="left: -540px; top: -200px; width: 2160px; height: 2400px; background: repeating-linear-gradient(-16deg, rgba(0,0,0,0.045) 0 40px, rgba(0,0,0,0) 40px 120px);"></div>
    <div class="bloc clip" id="s6-t" data-start="0.3" data-duration="{L - 0.3}" style="top: 420px">
      <div class="l ui" style="font-size: 40px; color: #0b0806"><span class="in" id="s6-pour">Pour commander</span></div>
      <div class="l ui" style="font-size: 32px; color: #0b0806; margin-top: 30px"><span class="in" id="s6-ret">Retrouvez-nous sur</span></div>
      <div class="l an" style="font-size: 140px; color: #0b0806"><span class="in">{split('Snapchat')}</span></div>
    </div>
    <div class="abs clip" id="s6-pill" data-start="{tha - 0.3}" data-duration="{L - tha + 0.3}" style="left: 180px; top: 900px; width: 720px; height: 140px; border-radius: 999px; background: #0b0806; box-shadow: 0 24px 60px rgba(0,0,0,0.35); display: flex; align-items: center;">
      <img src="assets/logo/logo-banav-food-carre.png" alt="" style="width: 104px; height: 104px; margin-left: 18px; border-radius: 50%; background: #1a1210;" />
      <div style="font-family: 'Inter', sans-serif; font-weight: 800; font-size: 62px; color: #fff4e6; margin-left: 30px; white-space: nowrap;">{split(pseudo, 'ch k')}</div>
    </div>''', f'''    tl.fromTo("#root", {{ clipPath: "circle(0% at 50% 55%)" }}, {{ clipPath: "circle(80% at 50% 55%)", duration: 0.5, ease: "power2.inOut" }}, 0);
    tl.fromTo("#s6-raies", {{ x: 0 }}, {{ x: 240, duration: {L}, ease: "none" }}, 0);
    tl.fromTo("#s6-pour", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }}, {tco - 0.1});
    tl.fromTo("#s6-ret", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }}, {tco + 0.6});
    tl.fromTo("#s6-t .ch", {{ opacity: 0, scale: 0.7 }}, {{ opacity: 1, scale: 1, duration: 0.45, ease: "expo.out", stagger: 0.03 }}, {tsn - 0.12});
    tl.fromTo("#s6-pill", {{ opacity: 0, scale: 0.7, y: 40 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }}, {tha - 0.3});
    tl.fromTo("#s6-pill .k", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.05, ease: "none", stagger: 0.05 }}, {tha});
    tl.to("#s6-pill", {{ scale: 1.04, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }}, {tha + 0.9});''')
cue('impact', k, tsn, -15)
for i in range(len(pseudo)):
    cue('clic', k, tha + i * 0.05, -26)
cue('pop', k, tha - 0.3, -20)

# ---------------- S7 · signature ----------------
k = 's7'; c = 'scene-7'; L = DUR[k]
tsa = w(k, 'saveurs')
scene(c, k, f'''    <div class="plein fond clip" id="s7-fond" data-start="0" data-duration="{L}"></div>
    <img class="bokeh clip" id="s7-bk" data-start="0" data-duration="{L}" src="assets/v2/bokeh-0.png" alt="" style="opacity: 0.7" />
    <div class="abs clip" id="s7-halo" data-start="0.2" data-duration="{L - 0.2}" style="left: 90px; top: 150px; width: 900px; height: 900px; border-radius: 50%; background: radial-gradient(circle, rgba(247,194,26,0.38) 0%, rgba(227,38,43,0.22) 35%, rgba(0,0,0,0) 70%);"></div>
    <img class="abs clip" id="s7-logo" data-start="0.25" data-duration="{L - 0.25}" src="assets/logo/logo-banav-food.png" alt="Banav' Food" style="left: 280px; top: 300px; width: 520px; height: 540px; filter: drop-shadow(0 24px 50px rgba(0,0,0,0.7));" />
    <div class="abs clip" id="s7-lumi" data-start="0.9" data-duration="1.1" style="left: 280px; top: 300px; width: 520px; height: 540px; overflow: hidden; {masque('assets/logo/logo-banav-food.png')}"><div class="balai" id="s7-balai"></div></div>
    <div class="bloc clip" id="s7-t" data-layout-allow-safe-zone data-start="{tsa - 0.3}" data-duration="{L - tsa + 0.3}" style="top: 860px">
      <div class="filet" id="s7-filet"></div>
      <div class="l pf ombre" style="font-size: 50px; color: #fff4e6; margin-top: 10px"><span class="in" id="s7-sa">Les saveurs lyonnaises</span></div>
      <div class="l pf ombre" style="font-size: 50px"><span class="in" id="s7-ca">à Cannes</span></div>
      <div id="s7-snap" style="margin-top: 26px; padding: 18px 40px; border-radius: 999px; background: #fffc00; box-shadow: 0 16px 50px rgba(0,0,0,0.55); font-family: 'Inter', sans-serif; font-weight: 800; font-size: 40px; color: #0b0806; white-space: nowrap;">SNAPCHAT : banavfood06</div>
    </div>''', f'''    tl.fromTo("#root", {{ clipPath: "circle(0% at 50% 45%)" }}, {{ clipPath: "circle(80% at 50% 45%)", duration: 0.5, ease: "power2.inOut" }}, 0);
    tl.fromTo("#s7-bk", {{ y: 0, scale: 1.08 }}, {{ y: -110, scale: 1, duration: {L}, ease: "none" }}, 0);
    tl.fromTo("#s7-halo", {{ scale: 0.5, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 1.0, ease: "power3.out" }}, 0.2);
    tl.fromTo("#s7-logo", {{ opacity: 0, scale: 0.7 }}, {{ opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.6)" }}, 0.25);
    tl.to("#s7-logo", {{ scale: 1.04, duration: {L - 1.05}, ease: "none" }}, 1.05);
    tl.fromTo("#s7-balai", {{ xPercent: -120 }}, {{ xPercent: 320, duration: 0.9, ease: "power2.inOut" }}, 0.9);
    tl.fromTo("#s7-filet", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.7, ease: "expo.out" }}, {tsa - 0.3});
    tl.fromTo(["#s7-sa", "#s7-ca"], {{ opacity: 0, y: 26 }}, {{ opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.3 }}, {tsa - 0.15});
    tl.fromTo("#s7-snap", {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.8)" }}, {tsa + 0.75});''')
cue('impact', k, 0.25, -13); cue('scintille', k, 0.9, -21); cue('pop', k, tsa + 0.75, -22); cue('scintille', k, L - 1.2, -26)

json.dump(sorted(CUES, key=lambda x: x['t']), open(os.path.join(R, 'audio/cues.json'), 'w'), indent=0)

# ---------------- habillage (grain + vignette, tout le film) ----------------
open(os.path.join(R, 'compositions/habillage.html'), 'w').write(f'''<template>
  <style>
    [data-composition-id="habillage"] {{ position: absolute; inset: 0; pointer-events: none; overflow: hidden; }}
    #hab-grain {{ position: absolute; left: -64px; top: -64px; width: 1208px; height: 2048px; background: url("assets/v2/grain.png"); opacity: 0.55; mix-blend-mode: overlay; }}
    #hab-vign {{ position: absolute; inset: 0; background: radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%); }}
  </style>
  <div id="root" data-composition-id="habillage" data-width="1080" data-height="1920">
    <div id="hab-cadre" class="clip" data-start="0" data-duration="{TOTAL}" data-layout-allow-overflow style="position: absolute; inset: 0;"><div id="hab-grain"></div><div id="hab-vign"></div></div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#hab-grain", {{ x: 0, y: 0 }}, {{ x: 60, y: 40, duration: {TOTAL}, ease: "steps({int(TOTAL * 24)})" }}, 0);
    window.__timelines["habillage"] = tl;
  </script>
</template>
''')

import subprocess  # noqa: E402
try:
    DUREE_AUDIO = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(R, 'audio/bande-son.wav')])), 2)
except Exception:
    DUREE_AUDIO = TOTAL
# ---------------- index.html ----------------
hotes = ''.join(f'''      <div id="scene-{i + 1}" class="clip" data-composition-id="scene-{i + 1}" data-composition-src="compositions/scene-{i + 1}.html" data-start="{START[k]}" data-duration="{DUR[k]}" data-track-index="{1 + i % 2}" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
''' for i, k in enumerate(ids))
open(os.path.join(R, 'index.html'), 'w').write(f'''<!doctype html>
<html lang="fr" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="lib/gsap.min.js"></script>
    <style>
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #050303; }}
      #habillage {{ position: absolute; inset: 0; pointer-events: none; }}
      #grain {{ position: absolute; left: -64px; top: -64px; width: 1208px; height: 2048px; background: url("assets/v2/grain.png"); opacity: 0.55; mix-blend-mode: overlay; }}
      #vignette {{ position: absolute; inset: 0; background: radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-fps="60" data-width="1080" data-height="1920">
{hotes}      <div id="habillage" class="clip" data-composition-id="habillage" data-composition-src="compositions/habillage.html" data-start="0" data-duration="{TOTAL}" data-track-index="3" data-width="1080" data-height="1920"></div>
      <audio id="bande-son" src="audio/bande-son.wav" data-start="0" data-duration="{DUREE_AUDIO}" data-track-index="4" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
''')
print('total', TOTAL, {k: (START[k], DUR[k]) for k in ids})
