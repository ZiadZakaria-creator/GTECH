#!/usr/bin/env python3
# GTECH — 3 Logitech mice ad (G305 / G502 HERO / G309): "اختار ماوسك" three-column lineup
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.dirname(D)
LOGO = '/home/user/GTECH/icons/icon-512.png'
MICE = [  # right → left (RTL): cheapest first
    dict(c='#00D4FF', tag='خفيف ولاسلكي', name='G305', type='لاسلكي LIGHTSPEED', img=SP + '/vs/cut/g305b.png', h=.80,
         specs=[('HERO', 'حساس لحد <bdi>12,000 DPI</bdi>'), ('250', 'ساعة بطارية'), ('99', 'جرام بس')], price='2,050', war=True, id=27),
    dict(c='#3B9BFF', tag='11 زرار وأوزان', name='G502 HERO', type='سلكي · إضاءة RGB', img=D + '/g502top.png', h=1.0,
         specs=[('25K', 'حساس لحد <bdi>25,600 DPI</bdi>'), ('11', 'زرار بيتبرمجوا'), ('5', 'أوزان تظبط بيها التقل')], price='2,299', war=False, id=68),
    dict(c='#34D399', tag='بطاريته مش بتخلص', name='G309', type='لاسلكي + بلوتوث', img=SP + '/vs/cut/g309a.png', h=.80,
         specs=[('25K', 'حساس لحد <bdi>25,600 DPI</bdi>'), ('600', 'ساعة بطارية'), ('2', 'اتصال: لاسلكي وبلوتوث')], price='2,999', war=True, id=18),
]
def page(kind):
    s = kind == 'story'; H = 1920 if s else 1350
    y = (lambda a, b: b) if s else (lambda a, b: a)
    IH = y(390, 590)
    cards = ''
    for m in MICE:
        sp = ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in m['specs'])
        war = '<i>🛡️ ضمان سنتين</i>' if m['war'] else '<i class="e"></i>'
        cards += f'''<div class="card" style="--c:{m['c']}">
<span class="tg">{m['tag']}</span>
<div class="ph"><img src="{m['img']}" style="height:{int(IH * m['h'])}px"></div>
<h2>{m['name']}</h2><p class="ty">{m['type']}</p>
<ul>{sp}</ul>
<div class="pr"><b>{m['price']}</b><s>ج.م</s></div>{war}
</div>'''
    return f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800;900&family=Outfit:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:{H}px;overflow:hidden}}
bdi{{unicode-bidi:isolate;direction:ltr}}
body{{position:relative;font-family:'Alexandria',sans-serif;color:#EAF1FF;background:#070B14}}
.bg{{position:absolute;inset:0;background:radial-gradient(70% 35% at 50% {y(48,46)}%,rgba(10,132,255,.24),transparent 70%),radial-gradient(60% 25% at 50% 0%,rgba(59,155,255,.14),transparent 70%),#070B14}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(148,163,184,.11) 1.4px,transparent 1.5px);background-size:30px 30px;-webkit-mask-image:linear-gradient(#000,transparent 85%)}}
.wrap{{position:relative;height:100%;display:flex;flex-direction:column;padding:{y(40,100)}px 40px {y(40,110)}px;gap:{y(26,44)}px}}
.top{{display:flex;justify-content:space-between;align-items:center;padding:0 12px}}
.logo{{display:flex;align-items:center;gap:12px;direction:ltr;font-weight:800;font-size:22px;letter-spacing:3px}}
.logo img{{width:42px;height:42px;border-radius:11px}}
.kick{{font-family:'Outfit';font-weight:800;font-size:{y(19,21)}px;letter-spacing:5px;color:#3B9BFF;direction:ltr;padding:9px 18px;border-radius:999px;border:1px solid rgba(59,155,255,.45);background:rgba(10,132,255,.1)}}
.hd{{text-align:center}}
.hd h1{{font-weight:900;font-size:{y(74,92)}px;line-height:1.45;display:inline-block;padding-bottom:6px}}
.hd h1 em{{font-style:normal;background:linear-gradient(90deg,#00D4FF,#3B9BFF 55%,#34D399);-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block;line-height:1.5;padding-bottom:6px}}
.hd p{{font-weight:600;font-size:{y(26,31)}px;color:rgba(234,241,255,.82);margin-top:{y(0,6)}px}}
.cards{{flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:{y(16,18)}px}}
.card{{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:{y(18,26)}px {y(14,16)}px {y(20,28)}px;border-radius:28px;
 background:linear-gradient(180deg,color-mix(in srgb,var(--c) 13%,#0E1628),#0A1120 60%);border:1.5px solid color-mix(in srgb,var(--c) 50%,transparent);box-shadow:0 24px 60px rgba(0,0,0,.5)}}
.tg{{font-weight:800;font-size:{y(17,20)}px;padding:7px 14px;border-radius:999px;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);border:1px solid color-mix(in srgb,var(--c) 50%,transparent);white-space:nowrap}}
.ph{{position:relative;height:{IH}px;width:100%;display:flex;align-items:center;justify-content:center;margin:{y(12,24)}px 0 {y(8,16)}px}}
.ph::before{{content:"";position:absolute;width:{y(250,300)}px;height:{y(250,300)}px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c) 45%,transparent),transparent 68%)}}
.ph::after{{content:"";position:absolute;bottom:{y(-4,0)}px;width:70%;height:22px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.7),transparent 70%)}}
.ph img{{position:relative;z-index:1;filter:drop-shadow(0 22px 26px rgba(0,0,0,.75))}}
h2{{font-family:'Outfit';font-weight:900;font-size:{y(42,50)}px;line-height:1.05;direction:ltr;letter-spacing:-.5px}}
.ty{{margin-top:6px;font-weight:600;font-size:{y(17,20)}px;color:var(--c)}}
ul{{list-style:none;width:100%;margin-top:{y(14,24)}px;display:flex;flex-direction:column;gap:{y(8,12)}px}}
li{{display:flex;align-items:center;gap:10px;padding:{y(8,11)}px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.14);text-align:right}}
li b{{flex:none;min-width:{y(54,62)}px;font-family:'Outfit';font-weight:800;font-size:{y(21,25)}px;color:#fff;direction:ltr;text-align:center}}
li span{{font-weight:500;white-space:nowrap;font-size:{y(15,17)}px;line-height:1.45;color:rgba(234,241,255,.78)}}
.pr{{margin-top:auto;padding-top:{y(16,24)}px;display:flex;align-items:baseline;gap:6px;direction:ltr}}
.pr b{{font-family:'Outfit';font-weight:900;font-size:{y(50,60)}px;letter-spacing:-1.5px;line-height:1}}
.pr s{{text-decoration:none;font-weight:800;font-size:{y(20,23)}px;color:var(--c)}}
.card i{{font-style:normal;margin-top:{y(8,10)}px;font-weight:600;font-size:{y(15,17)}px;color:rgba(234,241,255,.7);min-height:1.5em}}
.buy{{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:{y(18,24)}px {y(22,28)}px;border-radius:26px;background:rgba(13,20,36,.92);border:1px solid rgba(148,163,184,.22)}}
.pills{{display:flex;flex-direction:column;gap:8px}}
.pill{{font-weight:700;font-size:{y(18,21)}px;white-space:nowrap}}
.cta{{display:flex;flex-direction:column;align-items:center;gap:4px;padding:{y(16,20)}px {y(34,40)}px;border-radius:999px;background:linear-gradient(180deg,#FFC24A,#F59E0B);color:#1A1200;box-shadow:0 12px 30px rgba(245,158,11,.35)}}
.cta b{{font-weight:900;font-size:{y(26,30)}px}}.cta span{{direction:ltr;font-family:'Outfit';font-weight:800;font-size:{y(19,22)}px}}
</style></head><body>
<div class="bg"></div><div class="dots"></div>
<div class="wrap">
<div class="top"><div class="logo"><img src="{LOGO}">GTECH MASR</div><span class="kick">LOGITECH G</span></div>
<div class="hd"><h1>اختار <em>ماوسك</em> 🎯</h1><p>3 ماوسات لوجيتك… كل واحد لستايل لعب</p></div>
<div class="cards">{cards}</div>
<div class="buy"><div class="pills"><span class="pill">💵 الدفع عند الاستلام</span><span class="pill">🚚 توصيل القاهرة والجيزة</span></div>
<div class="cta"><b>اطلب دلوقتي</b><span>gtechmasr.com</span></div></div>
</div>
</body></html>''', H
os.makedirs(D + '/out', exist_ok=True); jobs = []
for k in ('post', 'story'):
    h, H = page(k); f = f'{D}/{k}.html'; open(f, 'w').write(h); jobs.append([f, f'{D}/out/logitech-3-{k}.png', 1080, H])
json.dump(jobs, open(D + '/jobs.json', 'w'))
subprocess.run(['node', SP + '/ad20/shot.js', D + '/jobs.json'], check=True, capture_output=True)
for _, png, _, _ in jobs:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', png, '-q:v', '2', png[:-4] + '.jpg'], check=True); os.remove(png)
subprocess.run(f'montage {D}/out/logitech-3-post.jpg {D}/out/logitech-3-story.jpg -tile 2x1 -geometry 700x+10+0 -background "#222" {D}/prev.jpg', shell=True, check=True)
