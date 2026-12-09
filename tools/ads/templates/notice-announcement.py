#!/usr/bin/env python3
# GTECH — service notice v2: glass status panel with indeterminate "fixing" bar, two option cards, balanced flex layout
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.dirname(D)
LOGO = '/home/user/GTECH/icons/icon-512.png'
def page(kind):
    s = kind == 'story'; H = 1920 if s else 1350
    y = (lambda a, b: b) if s else (lambda a, b: a)
    return f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800;900&family=Outfit:wght@600;800&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:{H}px;overflow:hidden}}
body{{position:relative;font-family:'Alexandria',sans-serif;color:#EAF1FF;background:#070B14}}
.bg{{position:absolute;inset:0;background:radial-gradient(55% 28% at 50% {y(26,24)}%,rgba(255,176,32,.22),transparent 70%),radial-gradient(60% 30% at 50% 105%,rgba(10,132,255,.28),transparent 70%),#070B14}}
.grid{{position:absolute;inset:0;background-image:linear-gradient(rgba(148,163,184,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.05) 1px,transparent 1px);background-size:54px 54px;-webkit-mask-image:radial-gradient(70% 60% at 50% 40%,#000,transparent 85%)}}
.wrap{{position:relative;height:100%;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:{y(46,80)}px;padding:{y(120,200)}px 64px {y(110,220)}px}}
.logo{{position:absolute;top:{y(46,110)}px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;direction:ltr;font-weight:800;font-size:24px;letter-spacing:3px}}
.logo img{{width:46px;height:46px;border-radius:12px}}
.panel{{position:relative;border-radius:34px;padding:{y(40,56)}px {y(40,48)}px {y(36,48)}px;text-align:center;background:linear-gradient(180deg,rgba(26,36,60,.85),rgba(12,18,34,.9));border:1px solid rgba(255,176,32,.35);box-shadow:0 30px 70px rgba(0,0,0,.55),0 0 0 6px rgba(255,176,32,.05)}}
.ic{{position:relative;width:{y(150,180)}px;height:{y(150,180)}px;margin:-{y(115,140)}px auto 0;border-radius:50%;background:linear-gradient(160deg,#22355C,#0E1628);border:3px solid #FFB020;box-shadow:0 0 50px rgba(255,176,32,.45);display:grid;place-items:center}}
.ic svg{{width:52%;height:52%}}
.ic .w{{position:absolute;left:-6px;bottom:0;width:{y(62,72)}px;height:{y(62,72)}px;border-radius:50%;background:#FFB020;display:grid;place-items:center;font-size:{y(32,38)}px;box-shadow:0 8px 20px rgba(0,0,0,.5)}}
.tag{{display:inline-block;margin-top:{y(20,28)}px;font-weight:800;font-size:{y(19,22)}px;padding:8px 20px;border-radius:999px;background:rgba(255,176,32,.14);border:1px solid rgba(255,176,32,.55);color:#FFC24A}}
.panel h1{{margin-top:{y(16,22)}px;font-weight:900;font-size:{y(58,84)}px;line-height:1.35}}
.panel h1 em{{font-style:normal;color:#FFC24A}}
.panel p{{margin-top:{y(12,18)}px;font-weight:500;font-size:{y(23,30)}px;line-height:1.75;color:rgba(234,241,255,.85)}}
.st{{margin-top:{y(24,34)}px;text-align:right}}
.st div{{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:{y(18,21)}px;margin-bottom:10px}}
.st div span{{color:#FFC24A;display:flex;align-items:center;gap:8px}}
.st div span i{{width:10px;height:10px;border-radius:50%;background:#FFB020;box-shadow:0 0 0 5px rgba(255,176,32,.25)}}
.bar{{height:14px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}}
.bar b{{display:block;height:100%;width:100%;background:repeating-linear-gradient(-45deg,#FFB020 0 16px,#FFD27A 16px 32px);opacity:.9}}
.opts h2{{font-weight:800;font-size:{y(24,28)}px;margin-bottom:{y(14,18)}px;color:rgba(234,241,255,.85)}}
.cards{{display:grid;grid-template-columns:{y('1fr 1fr','1fr')};gap:{y(16,18)}px}}
.c{{display:flex;flex-direction:{y('column','row')};align-items:{y('flex-start','center')};gap:{y(12,20)}px;padding:{y(22,34)}px {y(22,30)}px;border-radius:24px;background:rgba(13,20,36,.92);border:1px solid rgba(59,155,255,.4)}}
.c i{{flex:none;font-style:normal;width:{y(62,72)}px;height:{y(62,72)}px;border-radius:18px;display:grid;place-items:center;font-size:{y(32,38)}px;background:rgba(10,132,255,.16);border:1px solid rgba(59,155,255,.45)}}
.c b{{display:block;font-weight:800;font-size:{y(25,32)}px;line-height:1.35}}
.c span{{display:block;font-weight:500;font-size:{y(18,23)}px;color:rgba(234,241,255,.75);margin-top:4px;line-height:1.6}}
.c span bdi{{font-family:'Outfit';font-weight:800;color:#3B9BFF;unicode-bidi:isolate;direction:ltr}}
.foot{{position:absolute;left:0;right:0;bottom:{y(48,130)}px;text-align:center;font-weight:700;font-size:{y(22,25)}px;color:rgba(234,241,255,.8)}}
</style></head><body>
<div class="bg"></div><div class="grid"></div>
<div class="wrap">
<div class="logo"><img src="{LOGO}">GTECH MASR</div>
<div class="panel">
 <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="#EAF1FF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/></svg><div class="w">🛠️</div></div>
 <span class="tag">⚠️ تنبيه مؤقت</span>
 <h1>رقم الواتساب {y('','<br>')}فيه مشكلة<br><em>وبنصلحها دلوقتي</em></h1>
 <p>لو بعتلنا رسالة ومارديناش، ده مش تجاهل 🙏<br>هنرد على كل الرسايل أول ما يرجع</p>
 <div class="st"><div><b>حالة الرقم</b><span><i></i>جاري الإصلاح</span></div><div class="bar"><b></b></div></div>
</div>
<div class="opts"><h2>ولحد ما يرجع:</h2><div class="cards">
 <div class="c"><i>🛒</i><div><b>الطلب من الموقع شغال عادي</b><span>اطلب على <bdi>gtechmasr.com</bdi><br>والدفع عند الاستلام 💵</span></div></div>
 <div class="c"><i>💬</i><div><b>عندك سؤال؟</b><span>ابعتلنا رسالة على صفحتنا هنا<br>وهنرد عليك 👌</span></div></div>
</div></div>
<div class="foot">آسفين على الإزعاج، وشكراً لصبركم 💙</div>
</div>
</body></html>''', H
os.makedirs(D + '/out', exist_ok=True); jobs = []
for k in ('post', 'story'):
    h, H = page(k); f = f'{D}/{k}.html'; open(f, 'w').write(h); jobs.append([f, f'{D}/out/whatsapp-notice-{k}.png', 1080, H])
json.dump(jobs, open(D + '/jobs.json', 'w'))
subprocess.run(['node', SP + '/ad20/shot.js', D + '/jobs.json'], check=True, capture_output=True)
for _, png, _, _ in jobs:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', png, '-q:v', '2', png[:-4] + '.jpg'], check=True); os.remove(png)
subprocess.run(f'montage {D}/out/whatsapp-notice-post.jpg {D}/out/whatsapp-notice-story.jpg -tile 2x1 -geometry 700x+10+0 -background "#222" {D}/prev.jpg', shell=True, check=True)
