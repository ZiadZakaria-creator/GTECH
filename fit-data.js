// ============ «يركب عندي؟»: مواصفات التخزين لكل جهاز ============
// كل موديل متراجع من مواصفات الشركة نفسها (src = مصدر المعلومة). ماتضيفش موديل من غير مصدر.
//   m2   = [جيل PCIe لكل مدخل M.2 مقاس 2280]. مدخلين = ["4","4"]
//   bay  = مكان هارد 2.5 بوصة: true فيه، false مفيش، "نص" = على حسب النسخة (والنص بيشرح إمتى)
//   s    = مواصفات عامة للسيرش الذكي (cpu/gpu/ram/scr) من نفس مواصفات الشركة، ولو مش متأكدين من سطر مانكتبوش
//   note = ملحوظة بتظهر مع أي SSD من نوع M.2
const FIT_LAPTOPS = [
  { b: "Lenovo", n: "Legion 5 (15ACH6H)", s: { cpu: "Ryzen 5 5600H أو Ryzen 7 5800H", gpu: "RTX 3060 (6GB) أو RTX 3070 (8GB)", ram: "DDR4-3200، مدخلين، لحد 32 جيجا", scr: "15.6 بوصة، FHD أو WQHD، لحد 165Hz" }, k: "legion 5 15ach6h 2021 ryzen", m2: [3, 3], bay: false, src: "Lenovo PSREF" },
  { b: "Lenovo", n: "Legion 5 (15IAH7H / 15ARH7H)", s: { cpu: "نسخة إنتل: Core i5-12500H أو i7-12700H", gpu: "نسخة إنتل: RTX 3060 أو RTX 3070 Ti", ram: "نسخة إنتل: DDR5-4800", scr: "15.6 بوصة، FHD أو WQHD، لحد 165Hz" }, k: "legion 5 15iah7h 15arh7h 2022", m2: [4, 4], bay: false, src: "Lenovo PSREF" },
  { b: "Lenovo", n: "LOQ 15IRH8", k: "loq 15irh8 2023", m2: [4], bay: false, note: "فيه كمان مدخل قصير (2242). اتأكد إن مدخل 2280 فاضي قبل ما تطلب.", src: "Lenovo PSREF" },
  { b: "Lenovo", n: "LOQ (15IAX9 / 15IRX9 / 15ARP9)", s: { cpu: "نسخ إنتل: من i5-12450HX لحد i7-14700HX", gpu: "نسخ إنتل: من RTX 2050 لحد RTX 4060", ram: "نسخ إنتل: DDR5، مدخلين، لحد 32 جيجا", scr: "15IRX9: مقاس 15.6 بوصة، FHD 144Hz أو WQHD 165Hz" }, k: "loq 15iax9 15irx9 15arp9 2024", m2: [4, 4], bay: false, src: "Lenovo PSREF" },
  { b: "Lenovo", n: "IdeaPad Gaming 3 (15IAH7)", k: "ideapad gaming 3 15iah7 2022", m2: [4], bay: false, note: "فيه كمان مدخل قصير (2242). اتأكد إن مدخل 2280 فاضي قبل ما تطلب.", src: "Lenovo PSREF" },
  { b: "Lenovo", n: "IdeaPad Gaming 3 (15ACH6)", k: "ideapad gaming 3 15ach6 2021 ryzen", m2: [3], bay: "النسخ اللي من غير كارت RTX 3060 بس، ولو مدخل M.2 مقاس 2280 فاضي (الاتنين مايشتغلوش مع بعض)", note: "لو فيه هارد 2.5 بوصة متركب، مدخل 2280 مش هيشتغل معاه.", src: "Lenovo PSREF" },
  { b: "Lenovo", n: "IdeaPad 3 (15ITL6)", k: "ideapad 3 15itl6 2021", m2: [3], bay: "نسخة البطارية 38Wh بس", src: "Lenovo PSREF" },
  { b: "Lenovo", n: "IdeaPad 3 (15IAU7)", k: "ideapad 3 15iau7 2022", m2: [4], bay: "نسخة البطارية 38Wh بس", src: "Lenovo PSREF" },
  { b: "Lenovo", n: "V15 G2 (ITL)", k: "v15 g2 itl", m2: [3], bay: "نسخة البطارية 38Wh بس", src: "Lenovo PSREF" },
  { b: "Lenovo", n: "V15 G3 (IAP)", k: "v15 g3 iap", m2: [4], bay: "نسخة البطارية 38Wh بس", src: "Lenovo PSREF" },
  { b: "HP", n: "Victus 15 (fa0xxx / fb0xxx)", k: "victus 15 fa0 fb0 fa0000 fb0000", m2: [4], bay: false, src: "مجتمع دعم HP" },
  { b: "HP", n: "Victus 16 (d0xxx / e0xxx)", k: "victus 16 d0 e0 d0000 e0000", m2: [3, 3], bay: "اسألنا الأول، مش مذكور في دليل HP بوضوح", src: "دليل صيانة HP" },
  { b: "Dell", n: "G15 5511", k: "g15 5511 2021", m2: [4, 3], bay: false, src: "دليل Dell" },
  { b: "Dell", n: "G15 5520", s: { cpu: "Core i5-12500H أو i7-12700H", gpu: "RTX 3050 Ti أو RTX 3060 أو RTX 3070 Ti", ram: "DDR5-4800، مدخلين، لحد 32 جيجا", scr: "15.6 بوصة، FHD أو QHD" }, k: "g15 5520 2022", m2: [4], bay: false, src: "دليل Dell" },
  { b: "Dell", n: "G15 5530", s: { ram: "DDR5-4800، مدخلين، لحد 32 جيجا" }, k: "g15 5530 2023", m2: [4, 4], bay: false, src: "دليل Dell" },
  { b: "Dell", n: "Inspiron 15 3511", k: "inspiron 15 3511", m2: [3], bay: "على حسب حجم البطارية: البطارية الكبيرة بتاخد مكان الهارد", src: "دليل Dell" },
  { b: "Dell", n: "Inspiron 15 3520", k: "inspiron 15 3520", m2: [4], bay: "النسخ اللي بطاريتها 3 خلايا بس (4 خلايا مفيهاش مكان هارد)", src: "دليل Dell" },
  { b: "Dell", n: "Vostro 15 3510", k: "vostro 15 3510", m2: [3], bay: "كل النسخ ماعدا البطارية 54Wh", src: "دليل Dell" },
  { b: "ASUS", n: "TUF Gaming F15 (FX506HC / HM / HE)", k: "tuf f15 fx506hc fx506hm fx506he 2021", m2: [3, 3], bay: "اسألنا الأول، مش مذكور في مواصفات ASUS", src: "مواصفات ASUS" },
  { b: "ASUS", n: "TUF Gaming F15 (FX507ZC)", s: { cpu: "Core i5-12500H أو i7-12700H", gpu: "RTX 3050 (4GB)", ram: "DDR4-3200، مدخلين، لحد 32 جيجا", scr: "15.6 بوصة FHD" }, k: "tuf f15 fx507zc 2022", m2: [3, 3], bay: false, src: "مواصفات ASUS" },
  { b: "ASUS", n: "TUF Gaming A15 (FA507)", k: "tuf a15 fa507 2022 2023 2024 ryzen", m2: [4, 4], bay: false, single: true, src: "مواصفات ASUS" },
  { b: "MSI", n: "GF63 Thin (11UC / 11UCX)", k: "gf63 thin 11uc 11ucx", m2: [3], bay: true, src: "مواصفات MSI" },
  { b: "MSI", n: "Thin GF63 (12UC / 12UCX)", k: "gf63 thin 12uc 12ucx", m2: [4], bay: true, src: "مواصفات MSI" },
  { b: "MSI", n: "Katana 15 (B13V)", s: { ram: "DDR5-5200، مدخلين، لحد 64 جيجا", scr: "15.6 بوصة" }, k: "katana 15 b13v b13vfk b13vek b13vgk", m2: [4, 4], bay: false, src: "مواصفات MSI" },
  { b: "Acer", n: "Nitro 5 (AN515-55)", k: "nitro 5 an515-55 an51555 2020", m2: [3, 3], bay: "اسألنا الأول، بيفرق من نسخة لنسخة", src: "مجتمع دعم Acer" },
  { b: "Acer", n: "Nitro 5 (AN515-57)", s: { ram: "DDR4، مدخلين، لحد 32 جيجا", scr: "15.6 بوصة FHD" }, k: "nitro 5 an515-57 an51557 2021", m2: [3, 3], bay: true, src: "دعم Acer" },
  { b: "Acer", n: "Nitro 5 (AN515-58)", s: { ram: "DDR4 أو DDR5 على حسب النسخة، مدخلين، لحد 32 جيجا", scr: "15.6 بوصة FHD" }, k: "nitro 5 an515-58 an51558 2022", m2: [4, 4], bay: "محتاج كابل وبرواز التركيب بتاع Acer لو مش موجودين", src: "مجتمع دعم Acer" },
  { b: "Acer", n: "Nitro V 15 (ANV15-51)", k: "nitro v 15 anv15-51 anv1551", m2: [4, 3], bay: false, src: "مجتمع دعم Acer" },
];

// البوردات اللي بنبيعها (رقم المنتج ← نوع الرام). كلها LGA 1700 وشيبست H610 (من صفحات المنتجات عندنا)
const FIT_BOARDS = { 115: "DDR4", 116: "DDR5", 117: "DDR4", 118: "DDR5" };

// كلام عربي ← أسماء الموديلات
const FIT_ALIASES = [[/لينوفو|لينوڤو/g, "lenovo"], [/ليجن|ليجون|لجيون/g, "legion"], [/ايدياباد|ايديا باد/g, "ideapad"], [/فيكتوس|فكتوس/g, "victus"], [/اتش بي|إتش بي/g, "hp"], [/ديل/g, "dell"], [/انسبيرون|انسبايرون/g, "inspiron"], [/فوسترو/g, "vostro"], [/اسوس|أسوس/g, "asus"], [/تاف|توف/g, "tuf"], [/ام اس اي|إم إس آي/g, "msi"], [/كاتانا/g, "katana"], [/ايسر|أيسر/g, "acer"], [/نيترو/g, "nitro"], [/جيمنج/g, "gaming"]];
