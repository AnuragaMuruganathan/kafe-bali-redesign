// Converts the original KAFE photographs to local WebP files in public/img.
import sharp from 'sharp';
const A='assets-original/',O='public/img/';
// Small sources that fill large panels: resampled once with Lanczos and lightly sharpened, which looks cleaner than the browser's own enlargement.
const grow={sharing:1.4,table:1.4,terraces:1.25,burger:1.6,indonesian:1.6};
const j=[
 ['home-header.jpg','porch',1600],['KAFE-Web-Slide-07.jpg','couple',2000],['kafe-web-slide-02-optimized-fixed.jpg','sharing',1280],['kafe-web-slide-04-optimized-fixed.jpg','table',1280],
 ['homepage-kafe-bali-pic1.jpg','family',1200],['outside-look.jpg','outside',1200],['delivery-catering-kafe-bali.jpg','catering',1200],
 ['KAFE-Web-About-Environmental.jpg','terraces',1200],['KAFE-Web-About-Our-Team.jpg','team',1600,{left:436,top:0,width:2100,height:802}],
 ['KAFE-Web-Square-Breakfast.jpg','breakfast',750],['KAFE-Web-Square-Main.jpg','bowls',750],['KAFE-Web-Square-Dessert.jpg','dessert',750],['Kafe-Menu-Ubud-Kids-Food-Healthy-Chicken.jpg','kids',1600],['Kafe-Menu-Drinks-Coffee-Art-Cappuccino.jpg','coffee',1600],
 ['KAFE-Find-Us-Map.jpg','map',1200],['Kamau-ASE-Dec-1080.jpg','all-soul',580,{left:85,top:104,width:580,height:318}],
 ['KAFE-Web-Menu-Slide-Mains-03.jpg','burger',636,{left:636,top:0,width:631,height:395}],['KAFE-Web-Menu-Slide-Mains-03.jpg','indonesian',636,{left:0,top:0,width:630,height:395}],
];
for(const [f,n,w,x] of j){let s=sharp(A+f);if(n==='map')s=sharp(await s.trim({threshold:12}).extend({top:8,bottom:8,left:8,right:8,background:'#fff'}).toBuffer());if(x)s=s.extract(x);if(grow[n]){const b=x?.width??(await sharp(A+f).metadata()).width;s=s.resize({width:Math.round(b*grow[n]),kernel:'lanczos3'}).sharpen({sigma:1.1,m1:0.4,m2:1.6})}else s=s.resize({width:w,withoutEnlargement:true});const i=await s.webp({quality:80}).toFile(O+n+'.webp');
 if(w>1000)await (x?sharp(A+f).extract(x):sharp(A+f)).resize({width:800}).webp({quality:76}).toFile(O+n+'-sm.webp');console.log(n,i.width+'x'+i.height,(i.size/1024|0)+'k')}
await sharp(A+'bg-footer.jpg').resize({width:1600}).webp({quality:62}).toFile('public/brand/leaf-cloth.webp');
await sharp(A+'logo.png').png({compressionLevel:9}).toFile('public/brand/logo.png');
await sharp(A+'dog-footer.png').extract({left:46,top:0,width:210,height:148}).webp({quality:88}).toFile('public/brand/dog.webp');
await sharp(A+'Tripadvisor-Travelers-Choice-Awards-badge-for-2024.png').webp({quality:90}).toFile('public/brand/travellers-choice.webp');
await sharp(A+'home-header.jpg').resize(1200,630,{fit:'cover'}).jpeg({quality:80}).toFile('public/og.jpg');

// Phone crops of the hero photos (two by two tiles): the part of each picture that the phone layout shows.
for(const [f,n,fx,trim] of [['home-header.jpg','porch',.505,.22],['kafe-web-slide-04-optimized-fixed.jpg','table',.62,0],['KAFE-Web-Slide-07.jpg','couple',.8,.1],['kafe-web-slide-02-optimized-fixed.jpg','sharing',.34,0]]){
 const m=await sharp(A+f).metadata(),top=Math.round(m.height*trim),height=m.height-top,width=Math.min(m.width,Math.round(height*.98)),left=Math.round((m.width-width)*fx);
 const i=await sharp(A+f).extract({left,top,width,height}).resize({width:820}).sharpen({sigma:.8,m1:.3,m2:1.2}).webp({quality:76}).toFile(O+n+'-tall.webp');console.log(n+'-tall',i.width+'x'+i.height,(i.size/1024|0)+'k')}
