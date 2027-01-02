const {chromium}=require('playwright'),fs=require('fs'),{ART,C}=require('./art.js');
const FONT='<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">';
const page=([eb,ti,su,art,kind],k)=>`<!DOCTYPE html><meta charset=utf-8><base href="file://${__dirname}/">${FONT}<style>
@page{size:612pt 792pt;margin:0}*{box-sizing:border-box;margin:0;-webkit-print-color-adjust:exact}body{width:612pt;height:792pt;background:#fbf7f1;position:relative;overflow:hidden;font-family:Jost;color:#3b302a}
.top{position:absolute;left:0;right:0;top:0;height:112pt;background:#f9ebe8;display:flex;align-items:center;justify-content:center}
.logo{width:236pt;display:block}
.ph{position:absolute;left:0;top:112pt;width:612pt;height:334pt;object-fit:cover;border-top:2pt solid #c49a5e;border-bottom:2pt solid #c49a5e}
.tx{position:absolute;left:54pt;right:54pt;top:474pt;text-align:center}
.eb{font-size:10pt;letter-spacing:.32em;text-transform:uppercase;color:#8a5a31;font-weight:500;padding-left:.32em}
h1{font:500 46pt/1.02 'Cormorant Garamond';color:#2a211b;margin:12pt 0 12pt;text-wrap:balance}
.su{font:italic 400 17pt/1.28 'Cormorant Garamond';color:#8a5a31;text-wrap:balance;max-width:420pt;margin:auto}.su i{font-style:normal;white-space:nowrap}
.bt{position:absolute;left:54pt;right:54pt;bottom:42pt;font-size:8.5pt}
.by{text-align:center;font-size:11pt;letter-spacing:.06em;color:#3b302a;margin-bottom:8pt}.df{text-align:center;font:400 10.5pt 'Cormorant Garamond';color:#3b302a;margin-bottom:20pt}.df b{font-weight:600}.df em{color:#8a5a31}
.ln{display:flex;gap:20pt}.ln div{flex:1;border-top:.8pt solid #b9a48c;padding-top:5pt;letter-spacing:.12em;text-transform:uppercase;font-size:7pt;white-space:nowrap;color:#6b5d52}
.ft{position:absolute;left:30pt;right:30pt;bottom:25pt;text-align:center;font-size:5.6pt;color:#6b5d52;letter-spacing:.02em}
</style><div class=top><img class=logo src="logo-3d.png"></div><img class=ph src="photos/${k}.jpg">
<div class=tx><div class=eb>${eb}</div><h1${ti.length<20?' style="font-size:58pt;margin:22pt 0 16pt"':''}>${ti}</h1><p class=su>${su}</p></div>
<div class=bt><p class=by>Dr. Karen Hamilton, DSL</p>${kind=='wb'||art=='checklist'?'<p class=df>&nbsp;</p>':'<p class=df><b>crap</b> <em>\\&#712;krap\\ noun</em> &nbsp;nonsense, rubbish; <em>also:</em> stuff &nbsp;&mdash;&nbsp; Merriam-Webster Dictionary</p>'}<div class=ln>${kind=='wb'?'<div>Name</div><div>Organization or team</div><div>Date started</div><div>Date completed</div>':'<div>Name</div><div>Date</div>'}</div></div>
<p class=ft>&copy; 2027 Dr. Karen Hamilton. Cut the CRAP Leadership&trade; is a trademark of Dr. Karen Hamilton.${kind=='wb'?'':' For use by registered participants and clients. Not for resale or redistribution.'}</p>`;
(async()=>{fs.mkdirSync('out',{recursive:true});const b=await chromium.launch();const p=await b.newPage({viewport:{width:816,height:1056},deviceScaleFactor:1.5});
C['30-day-participant-workbook']=['Participant Workbook','The 30-Day Challenge',C['30-day-leadership-challenge'][2],'thirty','tool'];fs.copyFileSync('photos/30-day-leadership-challenge.jpg','photos/30-day-participant-workbook.jpg');
for(const[k,v]of Object.entries(C)){fs.writeFileSync('c.html',page(v,k));await p.goto('file://'+__dirname+'/c.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const o=await p.evaluate(()=>{const a=document.querySelector('.tx').getBoundingClientRect(),b=document.querySelector('.by').getBoundingClientRect();return [Math.round(b.top-a.bottom),document.fonts.check('20px "Cormorant Garamond"')]});console.log(k,o);
await p.screenshot({path:`out/${k}.png`});await p.pdf({path:`out/${k}.pdf`,width:'8.5in',height:'11in',printBackground:true,pageRanges:'1'})}await b.close()})()
