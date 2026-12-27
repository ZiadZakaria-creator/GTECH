# ريل «دليل لينوفو» (LOQ ولا Legion؟)
- 66.6 ثانية، 1080×1920، 60 فريم. نفس محرك `../shorts/` (`lib.js` و`ren.js` و`shot.js` و`chk.js` و`mus.py` و`master.sh`)، والحلقة رقمها 9.
- `lap.js`: مجسم لابتوب three.js بأبعاد لينوفو الرسمية (عرض × عمق × تخانة)، من غير لوجو. `L3.draw(model,{yaw,pitch,lid,t,dist,ly})`.
- التشغيل: انسخ ملفات `../shorts/` والملفات دي في فولدر واحد، وفك `@fontsource/alexandria` و`@fontsource/outfit`، ومن `three@0.170.0` انسخ `three.module.min.js` و`RoomEnvironment.js` و`RoundedBoxGeometry.js`. بعدها `EP=9 node chk.js` و`python3 mus.py 9 && bash master.sh 9` و`bash all.sh`.
- كل رقم من صفحات PSREF: `LOQ_15IRX10` و`Legion_5_15IRX10` و`Legion_5_15AHP10` و`Legion_Pro_5_16IRX10` و`Legion_Pro_5_16IAX10H` و`Legion_7_16IAX10` و`Legion_7_16AGP11` (رام ملحومة) و`Legion_Pro_7_16IAX10H` و`Legion_9_18IAX10`.
- واط RTX 4050: `LOQ_15IAX9E` 65، و`LOQ_15IAX9` 105، و`Legion_5_16IRX9` 140. الشاحن بيغيّر الواط: ملحوظة `LOQ_15IRX9`.
- Fn+Q: دليل لينوفو الرسمي (`download.lenovo.com/pccbbs/pubs/loq_x90`). ألوان اللمبة ماتذكرتش لأنها مش مؤكدة لكل الموديلات.
