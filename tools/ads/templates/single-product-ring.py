#!/usr/bin/env python3
# GTECH — G309 LIGHTSPEED ad at 2,999: mouse inside a glowing battery ring, 4 feature chips around it
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.dirname(D)
LOGO = '/home/user/GTECH/icons/icon-512.png'; M = SP + '/vs/cut/g309a.png'
def page(kind):
    s = kind == 'story'; H = 1920 if s else 1350
    y = (lambda a, b: b) if s else (lambda a, b: a)
    R = y(250, 280); cx = 540; cy = y(650, 880)
    chips = [('اتصالين', 'LIGHTSPEED + Bluetooth', 'r', -1), ('HERO 25K', 'لحد 25,600 DPI', 'l', -1),
             ('LIGHTFORCE', 'سويتشات ضوئي + ميكانيكي', 'r', 1), ('5 بروفايلات', 'محفوظة جوه الماوس', 'l', 1)]
    ch = ''
    for big, small, side, row in chips:
        top = cy + row * y(150, 190) - 48
        pos = f'right:{y(36,28)}px' if side == 'r' else f'left:{y(36,28)}px'
        ch += f'<div class="chip {side}" style="top:{top}px;{pos}"><b>{big}</b><span>{small}</span></div>'
    return f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800;900&family=Outfit:wght@500;700;800;900&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:{H}px;overflow:hidden}}
body{{position:relative;font-family:'Alexandria',sans-serif;color:#EAF1FF;background:#070B14}}
bdi{{unicode-bidi:isolate;direction:ltr}}
.bg{{position:absolute;inset:0;background:radial-gradient(circle at 50% {cy}px,rgba(10,132,255,.30),transparent {R + 260}px),#070B14}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(148,163,184,.12) 1.4px,transparent 1.5px);background-size:30px 30px;-webkit-mask-image:radial-gradient(circle at 50% {cy}px,#000,transparent {R + 380}px)}}
.top{{position:absolute;left:52px;right:52px;top:{y(44,110)}px;display:flex;justify-content:space-between;align-items:center}}
.logo{{display:flex;align-items:center;gap:12px;direction:ltr;font-weight:800;font-size:22px;letter-spacing:3px}}
.logo img{{width:42px;height:42px;border-radius:11px}}
.tag{{font-weight:700;font-size:{y(18,20)}px;padding:9px 18px;border-radius:999px;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.5);color:#6EE7B7}}
.hd{{position:absolute;left:52px;right:52px;top:{y(118,210)}px;text-align:center}}
.hd small{{display:block;font-family:'Outfit';font-weight:700;font-size:{y(22,26)}px;letter-spacing:6px;color:#3B9BFF;direction:ltr}}
.hd h1{{font-family:'Outfit';font-weight:900;font-size:{y(96,116)}px;line-height:1;letter-spacing:-1px;direction:ltr;margin-top:4px}}
.hd p{{margin-top:{y(12,18)}px;font-weight:700;font-size:{y(30,36)}px}}
.hd p em{{font-style:normal;background:linear-gradient(90deg,#34D399,#00D4FF);-webkit-background-clip:text;color:transparent}}
.ring{{position:absolute;left:{cx - R}px;top:{cy - R}px;width:{2*R}px;height:{2*R}px;border-radius:50%;
 background:conic-gradient(from 200deg,#34D399 0deg,#00D4FF 170deg,#3B9BFF 290deg,rgba(59,155,255,.12) 290deg 360deg);
 -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 14px),#000 calc(100% - 13px));filter:drop-shadow(0 0 18px rgba(0,212,255,.55))}}
.ring2{{position:absolute;left:{cx - R + 34}px;top:{cy - R + 34}px;width:{2*R - 68}px;height:{2*R - 68}px;border-radius:50%;border:1px dashed rgba(148,163,184,.25)}}
.m{{position:absolute;left:{cx}px;top:{cy}px;height:{int(R*1.55)}px;transform:translate(-50%,-50%);filter:drop-shadow(0 30px 40px rgba(0,0,0,.75))}}
.bat{{position:absolute;left:{cx}px;top:{cy + R - 30}px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:10px 20px;border-radius:999px;background:#0D1424;border:1px solid rgba(52,211,153,.6);box-shadow:0 10px 30px rgba(0,0,0,.5);white-space:nowrap}}
.bat b{{font-family:'Outfit';font-weight:900;font-size:{y(30,34)}px;color:#34D399}}
.bat span{{font-weight:600;font-size:{y(17,19)}px}}
.chip{{position:absolute;width:{y(250,232)}px;padding:{y(14,16)}px {y(16,18)}px;border-radius:18px;background:rgba(13,20,36,.85);border:1px solid rgba(59,155,255,.35)}}
.chip.r{{text-align:right}}.chip.l{{text-align:left}}
.chip b{{display:block;font-family:'Outfit';font-weight:800;font-size:{y(22,25)}px;direction:ltr;unicode-bidi:isolate}}
.chip span{{display:block;margin-top:4px;unicode-bidi:plaintext;white-space:nowrap;font-weight:500;font-size:{y(15,15)}px;color:rgba(234,241,255,.72)}}
.buy{{position:absolute;left:52px;right:52px;top:{y(1060,1400)}px;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:{y(22,28)}px {y(28,34)}px;border-radius:26px;background:linear-gradient(180deg,rgba(17,26,46,.95),rgba(10,16,30,.95));border:1px solid rgba(148,163,184,.22)}}
.pr small{{display:block;font-weight:500;font-size:{y(18,21)}px;color:rgba(234,241,255,.7)}}
.pr .n{{display:flex;align-items:baseline;gap:8px;direction:ltr;justify-content:flex-end;margin-top:2px}}
.pr .n b{{font-family:'Outfit';font-weight:900;font-size:{y(84,100)}px;letter-spacing:-2px;line-height:1}}
.pr .n s{{text-decoration:none;font-weight:800;font-size:{y(28,32)}px;color:#3B9BFF}}
.cta{{display:flex;flex-direction:column;align-items:center;gap:6px;padding:{y(18,22)}px {y(30,38)}px;border-radius:999px;background:linear-gradient(180deg,#FFC24A,#F59E0B);color:#1A1200;box-shadow:0 12px 30px rgba(245,158,11,.35)}}
.cta b{{font-weight:900;font-size:{y(27,31)}px}}.cta span{{direction:ltr;font-family:'Outfit';font-weight:800;font-size:{y(19,22)}px}}
.foot{{position:absolute;left:52px;right:52px;top:{y(1246,1610)}px;display:flex;justify-content:center;gap:12px}}
.pill{{font-weight:700;font-size:{y(17,20)}px;padding:9px 16px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(148,163,184,.22);white-space:nowrap}}
</style></head><body>
<div class="bg"></div><div class="dots"></div>
<div class="top"><div class="logo"><img src="{LOGO}">GTECH MASR</div><div class="tag">🔋 ماوس جيمنج لاسلكي</div></div>
<div class="hd"><small>LOGITECH G</small><h1>G309</h1><p>لاسلكي… <em>وبطاريته مش بتخلص</em></p></div>
<div class="ring"></div><div class="ring2"></div><img class="m" src="{M}">
<div class="bat"><b>600</b><span>ساعة بالبلوتوث · 300 بـ LIGHTSPEED</span></div>
{ch}
<div class="buy"><div class="pr"><small>السعر على الموقع</small><div class="n"><b>2,999</b><s>ج.م</s></div></div>
<div class="cta"><b>اطلبه دلوقتي</b><span>gtechmasr.com/p/18</span></div></div>
<div class="foot"><span class="pill">🛡️ ضمان سنتين</span><span class="pill">💵 الدفع عند الاستلام</span><span class="pill">🚚 القاهرة والجيزة</span></div>
</body></html>''', H
os.makedirs(D + '/out', exist_ok=True); jobs = []
for k in ('post', 'story'):
    h, H = page(k); f = f'{D}/{k}.html'; open(f, 'w').write(h); jobs.append([f, f'{D}/out/g309-{k}.png', 1080, H])
json.dump(jobs, open(D + '/jobs.json', 'w'))
subprocess.run(['node', SP + '/ad20/shot.js', D + '/jobs.json'], check=True, capture_output=True)
for _, png, _, _ in jobs:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', png, '-q:v', '2', png[:-4] + '.jpg'], check=True); os.remove(png)
subprocess.run(f'montage {D}/out/g309-post.jpg {D}/out/g309-story.jpg -tile 2x1 -geometry 700x+10+0 -background "#222" {D}/prev.jpg', shell=True, check=True)
