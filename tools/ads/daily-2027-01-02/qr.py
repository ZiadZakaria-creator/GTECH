import segno
q=segno.make('https://gtechmasr.com',error='h',micro=False);q.save('GTECH-QR.png',scale=40,border=4);q.save('GTECH-QR.svg',scale=10,border=4)
open('qr-m.js','w').write('window.QRM='+str([[int(x) for x in r] for r in q.matrix]));print(q.designator)
