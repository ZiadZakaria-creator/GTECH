# (برومبت الصوت بقى في prompt.py) الترجمة SRT + وصف يوتيوب بالفصول والمصادر
import json
A='https://rog.asus.com/uk/articles/guides/what-are-1-lows-how-to-monitor-and-fix-stutters-in-your-pc-games/'
D={
5:dict(t='رامة واحدة 16 ولا اتنين 8؟ الفرق بالأرقام، وتاخد إيه',
 about='',say=[],dos={},
 intro='سؤال جه من كومنت: لابتوب فيه كارت شاشة و16 جيجا، بس رامة واحدة، والجيم بيقطّع. الرامة التانية هتفرق؟ في أقل من 3 دقايق هتعرف الفرق في الألعاب، وإمتى الرامة التانية تستاهل، وإمتى توفّر فلوسك.',
 src=[('تجربة 16 مقابل 8+8 على نفس اللابتوب (LaptopMedia)','https://laptopmedia.com/fr/analysis/gaming-on-dual-channel-vs-single-channel-ram-what-is-the-fps-difference/'),('الكارت المدمج وتأثير الرامة (Tom\'s Hardware)','https://www.tomshardware.com/reviews/raven-ridge-memory-scaling-benchmarks,5489.html'),('Single وDual Channel (Corsair)','https://www.corsair.com/de/zh/explorer/diy-builder/memory/is-one-stick-of-ram-enough-single-and-dual-channel-memory-explained'),('إزاي تتأكد إنهم Dual (CGDirector)','https://www.cgdirector.com/check-ram-dual-channel'),('أماكن الرامات (Corsair)','https://www.corsair.com/explorer/diy-builder/memory/which-ram-slots-should-i-use/')],
 note='أرقام الألعاب من لابتوب Core i7-8750H وGTX 1660 Ti على رام DDR4-2667، وده متوسط الفريمات. جهازك ممكن يفرق أكتر أو أقل. سرعة 25.6 و51.2 جيجا أقصى رقم نظري لـ DDR4-3200.',q='افتح Task Manager: عندك Slots used كام؟ اكتبها مع نوع الكارت.',tags='#رامات #RAM #جيمنج #لابتوب_جيمنج #كمبيوتر #FPS #DualChannel #شرح #GTECH_MASR',
 yt='رامات, single channel, dual channel, 16 جيجا رام, 8+8, رامة واحدة ولا اتنين, لابتوب جيمنج, fps, ddr4, cpu-z, شرح pc'),
1:dict(t='ليه الجيم بيقطّع والـ FPS عالي؟ 5 أسباب وحلولهم',
 about='شرح تعليمي ليوتيوب: ليه اللعبة بتقطّع مع إن عدّاد الفريمات عالي. بيشرح زمن الصورة، ورقم 1% Low، وبعدها 5 أسباب، وكل سبب معاه علامته وحله.',
 say=['1% Low = «وان بيرسنت لو».','«الشيدرز» = Shaders، و«التكستشرز» = Textures.','FrameView = «فريم ڤيو»، وNVIDIA = «إنفيديا».'],
 dos={6:'سيب الجملة معلّقة، اللي بعدها بيكمّلها',7:'«وبعدين تنط» خفيفة',13:'سؤال، كأنك بتبدأ تحقيق',28:'اضغط على «ستين ثابتين»'},
 intro='عدّاد الفريمات مكتوب عليه 60، والجيم لسه بيقطّع؟ في دقيقتين ونص هتعرف مين السبب من 5، وكل واحد علامته إيه وحله إيه.',
 src=[('1% Low وأسباب التقطيع (ASUS ROG)',A),('طريقة حساب 1% Low (دليل NVIDIA FrameView)','https://images.nvidia.com/content/geforce/technologies/frameview/frameview-1-7-user-guide-web-version.pdf'),('تجهيز الشيدرز (Epic / Unreal Engine)','https://www.unrealengine.com/en-US/tech-blog/game-engines-and-shader-stuttering-unreal-engines-solution-to-the-problem'),('المعالج بيبطّأ نفسه من الحرارة (Intel)','https://www.intel.com/content/www/us/en/support/articles/000088048.html')],
 note='أرقام الرسم (120 و98 و35 و90) للتوضيح، مش قياس على جهاز معين.',q='بيقطّع معاك في أنهي لعبة؟',tags='#جيمنج #FPS #كمبيوتر #PC #شرح #تقطيع_الجيم #كارت_شاشة #GTECH_MASR',
 yt='جيمنج, تقطيع الجيم, fps, 1% low, stutter, vram, حرارة المعالج, شيدرز, كمبيوتر جيمنج, شرح pc'),
2:dict(t='الباور سبلاي: محتاج كام وات؟ احسبها في 3 أرقام',
 about='شرح تعليمي ليوتيوب: إزاي تحسب الباور سبلاي المناسب لجهازك. بيحسب مثال كامل، ويشرح ليه نسيب مساحة، ومعنى 80 Plus، وأخطر غلطتين.',
 say=['«وات» = W، و«ڤولت» = V.','كل الأرقام مكتوبة في الجمل بالكلام، اقراها زي ما هي مكتوبة.','«إنفيديا» = NVIDIA.'],
 dos={2:'سؤال فيه استغراب',9:'أبطأ شوية، ده الرقم المهم',14:'«مظبوط» برضا',22:'جد، دي نصيحة أمان',23:'جد وواضحة'},
 intro='كارت الشاشة بيستهلك 145 وات، وشركته بتطلب باور 550. ليه؟ في دقيقتين هتعرف تحسب الباور بتاعك بنفسك.',
 src=[('أرقام RTX 5060 و5060 Ti (NVIDIA)','https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5060-family/'),('أرقام RTX 5070 و5070 Ti (NVIDIA)','https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/'),('حساب الوات والمساحة (NZXT)','https://nzxt.com/blogs/news/how-much-psu-wattage-do-i-need'),('اختيار الباور (Corsair)','https://www.corsair.com/explorer/diy-builder/power-supply-units/how-to-pick-a-power-supply/'),('مستويات 80 Plus (CLEAResult)','https://www.clearesult.com/80plus/program-details'),('كابلات الباور مش زي بعض (Corsair)','https://www.corsair.com/pt/en/explorer/diy-builder/power-supply-units/are-psu-cables-universal/'),('حمايات الباور (Corsair)','https://www.corsair.com/eu/en/explorer/diy-builder/power-supply-units/psu-protections-explained/')],
 note='الـ 150 وات للمعالج مثال، والـ 100 وات لباقي القطع تقدير. خد رقم معالجك من صفحته. كفاءة الجولد 92% عند نص الحمل على كهربا 230 ڤولت.',q='كارتك إيه؟ والباور عندك كام وات؟',tags='#باور_سبلاي #PSU #كمبيوتر #PC #تجميعة_جيمنج #كارت_شاشة #شرح #GTECH_MASR',
 yt='باور سبلاي, psu, كام وات, 80 plus, rtx 5060, rtx 5070, تجميعة pc, كمبيوتر جيمنج, كفاءة الباور, شرح pc'),
3:dict(t='شاشة سودا؟ من زرار الباور لحد الويندوز، وإزاي تعرف الجهاز واقف فين',
 about='شرح تعليمي ليوتيوب: إيه اللي بيحصل من لحظة ما تدوس زرار الباور لحد ما الويندوز يفتح، في 5 محطات، وإزاي لمبات البوردة بتقولك الجهاز واقف فين.',
 say=['DDR5 = «دي دي آر فايف».','POST = «بوست»، وBIOS = «بايوس».','«ريستارت» = Restart. «اللودر» = Loader.'],
 dos={1:'هادي، جو ليل',3:'فيها وعد إنك هتعرّفه السر',10:'«ماتفصلش الجهاز» تحذير واضح',14:'«وهنا السر» بصوت أوطى',22:'سريعة شوية، معلومة زيادة'},
 intro='دوست الزرار والشاشة لسه سودا؟ الجهاز بيعدّي على 5 محطات قبل الويندوز، ولمبات البوردة بتقولك هو واقف عند أنهي واحدة.',
 src=[('لمبات Q-LED (ASUS)','https://www.asus.com/support/faq/1042678/'),('مراحل الإقلاع (Microsoft)','https://docs.microsoft.com/en-us/windows/client-management/img-boot-sequence'),('الفرق بين الإغلاق وRestart (Microsoft)','https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/distinguishing-fast-startup-from-wake-from-hibernation'),('تدريب ذاكرة DDR5 ولحد 15 دقيقة (Crucial)','https://uk.crucial.com/support/articles-faq-memory/ddr5-memory-training'),('إشارة Power Good (Wikipedia)','https://en.wikipedia.org/wiki/Power_good_signal')],
 note='أسماء اللمبات وألوانها على بوردات ASUS، وغيرها ممكن يختلف. راجع كتاب البوردة. افصل الكهربا قبل ما تفك أي قطعة.',q='جهازك وقف قبل كده عند أنهي محطة؟',tags='#كمبيوتر #PC #شاشة_سودا #بايوس #رامات #ويندوز #صيانة #شرح #GTECH_MASR',
 yt='شاشة سوداء, الكمبيوتر مش بيفتح, bios, post, لمبة dram, لمبة vga, ddr5 memory training, اقلاع الويندوز, صيانة كمبيوتر, شرح pc'),
4:dict(t='تجميعة PC من غير غلطات: 6 حاجات تراجعهم قبل ما تدفع',
 about='شرح تعليمي ليوتيوب: 6 حاجات لازم تراجعهم قبل ما تشتري قطع الكمبيوتر، و4 غلطات بتتكرر وقت التركيب.',
 say=['AM5 = «إيه إم فايف».','DDR4 = «دي دي آر فور»، وDDR5 = «دي دي آر فايف».','M.2 = «إم تو»، وNVMe = «إن ڤي إم إي»، وSATA = «ساتا».'],
 dos={1:'حماس في الأول، و«مش راكب» بإحباط خفيف',5:'«ومش هيركب على حاجة تانية» بحسم',14:'اضغط على «مفيش صورة»',19:'جد، دي نصيحة أمان'},
 intro='القطع وصلت والمعالج مش راكب؟ راجع 6 حاجات قبل ما تدفع، وخد بالك من 4 غلطات وقت التركيب.',
 src=[('تجميع جهاز جيمنج (Intel)','https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html'),('توافق القطع (MSI)','https://www.msi.com/blog/how-do-i-check-if-parts-go-together-pc-compatibility-guide'),('DDR4 وDDR5 (Corsair)','https://www.corsair.com/explorer/diy-builder/memory/is-ddr5-backwards-compatible/'),('سوكت AM5 (Wikipedia)','https://en.wikipedia.org/wiki/Socket_AM5'),('معنى حرف F (Intel)','https://www.intel.com/content/www/us/en/support/articles/000058487.html'),('أماكن الرامات (Corsair)','https://www.corsair.com/explorer/diy-builder/memory/which-ram-slots-should-i-use/'),('أنواع M.2 (Intel)','https://www.intel.com/content/www/us/en/support/articles/000087926/intel-nuc.html')],
 note='مكان فتحة الرامة في الرسم مكبّر للتوضيح. الفتحة 2 و4 هي الأغلب، وكتاب البوردة هو الحكم.',q='بتجمّع جهاز دلوقتي؟ اكتب القطع ونراجعها سوا.',tags='#تجميعة_PC #كمبيوتر #PC #جيمنج #معالج #رامات #كارت_شاشة #شرح #GTECH_MASR',
 yt='تجميعة pc, تجميع كمبيوتر, توافق القطع, am5, lga1700, ddr4 ddr5, m.2 nvme, معالج f, كمبيوتر جيمنج, شرح pc')}
CH={3:{4:'المحطة 4 و5: الكارت والهارد'},4:{4:'4 و5 و6: الباور والهارد وحرف F'}}
mm=lambda s:f'{int(s)//60}:{int(s)%60:02d}'
def srt(s):m=round(s*1000);return f'{m//3600000:02d}:{m//60000%60:02d}:{m//1000%60:02d},{m%1000:03d}'
def tidy(e):
    n=len(D[e])
for e,d in D.items():
    M=json.load(open(f'meta{e}.json'));V=M['vo'];dur=M['dur'];C=[]
    # يوتيوب عايز كل فصل 10 ثواني على الأقل
    for i,(t,n) in enumerate(M['ch']):
        t=0 if not i else round(t)
        nx=round(M['ch'][i+1][0]) if i+1<len(M['ch']) else dur
        n=CH.get(e,{}).get(i,n)
        if e==1 and i==4:n='السبب 1: الشيدرز'
        elif e==1 and 6<=i<=9:n='السبب '+n
        if (e==4 and i in(5,6)) or (C and t-C[-1][0]<10):continue
        C.append([t,n])
    if dur-C[-1][0]<10:C.pop()
    d['ch']=C
    L=[]
    for i,(a,b,t,s) in enumerate(V,1):
        if i==1 or V[i-2][3]!=s:L.append(f"\n--- {M['ch'][s][1]} ---")
        L.append(f"{i}) من {a:.1f} لحد {b:.1f}\n«{t}»"+(f" ({d['dos'][i]})" if i in d['dos'] else ''))
    gaps=[(V[i][1],V[i+1][0]) for i in range(len(V)-1) if V[i+1][0]-V[i][1]>.8]
    _=(f"""محتاج منك تعليق صوتي (فويس أوفر) على الفيديو المرفق. الفيديو جاهز ومتمنتج ومدته {dur:.0f} ثانية ({mm(round(dur))}). المطلوب صوت المعلّق بس.

== الفيديو عن إيه ==
{d['about']} مش إعلان، ومفيش فيه بيع.

== الصوت ==
معلّق واحد من الأول للآخر: شاب مصري هادي وواثق، بيشرح لصاحبه حاجة هو فاهمها كويس. مش مذيع، ومش مدرّس بيملي، ومن غير زعيق. لهجة مصرية طبيعية والجيم مصرية. نفس نبرة الصوت ونفس المسافة من المايك في الفيديو كله.

== تتكلم إمتى ==
قول الجمل دي بالنص، من غير زيادة أو تغيير. الأوقات بالثانية. كل جملة تبدأ في وقتها وتخلص قبل الوقت المكتوب. لو جملة طوّلت، سرّعها سنة وماتأخرش اللي بعدها، عشان الرسمة بتتحرك مع الكلام.
{chr(10).join(L)}

== تسكت إمتى ==
- أي وقت مش مكتوب فوق مافيهوش كلام.
- بين كل جزء والتاني حوالي ثانية سكوت والشاشة بتتقلب، سيبها فاضية.
- بعد {V[-1][1]:.1f} مفيش كلام لحد آخر الفيديو.

== النطق ==
{chr(10).join('- '+x for x in d['say'])}
- ماتقراش الكلام اللي على الشاشة لو مش مكتوب فوق.

== ممنوع ==
- ماتضيفش جمل زي «اشترك في القناة» أو «لايك» أو أي عرض.
- ماتضيفش مزيكا أو مؤثرات أو كتابة أو لوجو، وماتقصش الفيديو وماتغيّرش سرعته.
- ماتعلّيش ولا توطّيش المزيكا اللي في الفيديو. هي واطية عن قصد عشان صوتك يبان.

== تسلّمني إيه ==
1. ملف صوت المعلّق لوحده من غير مزيكا (WAV أو MP3)، طوله {dur:.0f} ثانية وكل جملة في مكانها. ده الأهم.
2. الفيديو كامل بالصوت: 1920×1080، 60 فريم، {dur:.0f} ثانية.
لو مش هتقدر تعمل حاجة من دول، قولّي قبل ما تبدأ.
""")
    open(f'GTECH-yt-{e}.srt','w').write('\n'.join(f"{i}\n{srt(a)} --> {srt(b+.15)}\n{t}\n" for i,(a,b,t,s) in enumerate(V,1)))
    d['cap']=f"""{d['t']}

{d['intro']}

⏱️ الفصول
"""+'\n'.join(f'{mm(t)} {n}' for t,n in C)+f"""

📚 المصادر
"""+'\n'.join(f'• {n}: {u}' for n,u in d['src'])+f"""

{d['note']}

💬 {d['q']}
🌐 gtechmasr.com

{d['tags']}"""
    open(f'GTECH-yt-{e}-youtube.txt','w').write(d['cap']+f"\n\n(الكلمات المفتاحية في خانة Tags)\n{d['yt']}\n")
    w=max(len(t.replace(' ',''))/(b-a) for a,b,t,s in V);print(e,len(d['t']),len(d['cap']),'gaps',len(gaps),'max حرف/ث',round(w,1),C)
json.dump({e:{k:d[k] for k in('t','cap')} for e,d in D.items()},open('txt.json','w'),ensure_ascii=False)
