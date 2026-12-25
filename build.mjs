/* Crea il sito finito in dist/ partendo da index.html (array news e apexNews).
   Uso: node build.mjs. Nessun pacchetto da installare.
   - /news/<id>/ e /it/news/<id>/: una pagina vera per articolo, testo già nell'HTML
   - /news/ e /it/news/: archivio completo
   - home con le notizie già dentro, sitemap.xml aggiornata */
import fs from "node:fs";
import path from "node:path";
const SITE="https://zone14global.it",OUT="dist";
const raw=fs.readFileSync("index.html","utf8");

/* 1. Esegue lo script della home con un finto documento: stessa logica, nessuna copia da mantenere. */
const start=raw.indexOf("<script>\n{"),end=raw.indexOf("</script>",start);
if(start<0||end<0)throw new Error("Script delle notizie non trovato in index.html");
const els={};
const el=id=>els[id]??={innerHTML:"",textContent:"",style:{},dataset:{},scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains:()=>false},setAttribute(){},querySelector:()=>null,scrollIntoView(){}};
const doc={documentElement:{dataset:{built:"1"}},body:el("_body"),title:"",getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
let S;globalThis.__BUILD=x=>{S=x};
new Function("document","window","location","localStorage","navigator",raw.slice(start+8,end))(
 doc,{addEventListener(){},scrollTo(){}},{hash:"",pathname:"/"},{getItem:()=>null,setItem(){}},{});
if(!S||!S.all.length)throw new Error("Nessuna notizia letta da index.html");
const {all,FOOT,MOTO,C,esc,chip,thumb,url,src,hasEn,byDate,T,P,B,fmt,setLang}=S;
setLang("en");
const home=Object.fromEntries(["front","hot","blocks","secs","tick","apexgrid"].map(k=>[k,els[k].innerHTML]));

/* 2. Copia i file statici. */
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT);
const SKIP=new Set([OUT,".git",".github",".gitignore","build.mjs","README.md","redirects.json","netlify.toml","index.html","sitemap.xml","node_modules"]);
for(const f of fs.readdirSync("."))if(!SKIP.has(f))fs.cpSync(f,path.join(OUT,f),{recursive:true});
const write=(p,s)=>{const f=path.join(OUT,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};

/* 3. Home con le notizie già scritte nell'HTML. */
const fill=(h,id,html)=>{const re=new RegExp(`(<(\\w+)[^>]*\\bid="${id}"[^>]*>)(</\\2>)`);if(!re.test(h))throw new Error("Manca #"+id);return h.replace(re,(_,a,b,c)=>a+html+c)};
let h=raw.replace('<html lang="en">','<html lang="en" data-built="1">');
for(const k in home)h=fill(h,k,home[k]);
write("index.html",h);

/* 4. Pezzi condivisi dalle altre pagine, presi dalla home. */
const css=[...raw.slice(0,start).matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join("\n").replaceAll("url(fonts/","url(/fonts/")+`
.page .art{padding-top:30px}.page .art .bd{font-size:18px}
.crumb{font-size:14px;color:var(--soft);margin-bottom:16px}.crumb a{color:var(--blue);font-weight:700;text-decoration:none}
.lang a{display:flex;align-items:center;color:#c9d2ff;padding:0 14px;min-height:40px;font-weight:700;font-size:14px;text-decoration:none}
.lang a[aria-current=true]{background:var(--blue);color:#fff}
body.apx .lang a{color:#444}body.apx .lang a[aria-current=true]{background:#e10600;color:#fff}body.apx .crumb a{color:#c00500}body.apx .more{border-top-color:#e10600}
.arch{max-width:900px;padding-block:30px 60px}.arch h1{font-size:clamp(36px,5vw,54px);margin-bottom:8px}.arch h2{font-size:26px;margin:30px 0 4px}
.arch ul{list-style:none;margin:0;padding:0}.arch li{border-bottom:1px solid var(--line);padding:12px 0}.arch li a{display:block;font-weight:700;text-decoration:none;margin-top:5px}.arch li a:hover{text-decoration:underline}
`;
write("site.css",css);
const pick=(a,b)=>{const i=raw.indexOf(a),j=raw.indexOf(b,i);if(i<0||j<0)throw new Error("Manca "+a);return raw.slice(i,j+b.length)};
const footer=pick("<footer>","</footer>").replace(/href="(about|contact|privacy)\.html"/g,'href="/$1.html"');
const loc=(s,l)=>s.replace(/(<(\w+)[^>]*?) data-it="([^"]*)" data-en="([^"]*)"([^>]*>)[^<]*(<\/\2>)/g,(_,a,t,it,en,b,c)=>a+b+(l==="it"?it:en)+c);
const ads=raw.match(/<script async src="https:\/\/pagead2[^>]*><\/script>/)[0];
const tail=raw.slice(end+9,raw.indexOf("</body>",end)).trim();
const secs=(l,cur,moto)=>(moto
 ?[`<a href="/" class="back">← ${l==="it"?"Calcio":"Football"}</a>`,...MOTO.map(c=>`<a href="/#s-${c.k}" aria-current="${cur===c.k}">${esc(c[l])}</a>`)]
 :[...FOOT.map(c=>`<a href="/${c.k==="all"?"":"#s-"+c.k}" aria-current="${cur===c.k}">${esc(c[l])}</a>`),`<a href="/#s-apex" class="f1">APEX Motorsport</a>`]).join("");

function page({l,title,desc,canon,alt,body,moto,cur,image,type="website",ld="",cls="page"}){
 const other=l==="it"?"en":"it";
 const pair=alt?`<link rel="alternate" hreflang="${l}" href="${SITE+canon}"><link rel="alternate" hreflang="${other}" href="${SITE+alt}"><link rel="alternate" hreflang="x-default" href="${SITE+(l==="en"?canon:alt)}">`:"";
 const lk=(k)=>k===l?`<a href="${canon}" aria-current="true" lang="${k}">${k.toUpperCase()}</a>`:alt?`<a href="${alt}" lang="${k}" hreflang="${k}" onclick="try{localStorage.setItem('z14lang2','${k}')}catch(e){}">${k.toUpperCase()}</a>`:"";
 return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE+canon}">
${pair}
<meta property="og:site_name" content="THE 11"><meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE+canon}"><meta property="og:image" content="${SITE+image}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#070b1a">
<link rel="icon" type="image/png" href="/img/the11-favicon.png"><link rel="apple-touch-icon" href="/img/the11-apple-touch-icon.png">
<link rel="stylesheet" href="/site.css">
${ld}
${ads}
</head>
<body class="${cls}${moto?" apx":""}">
<div class="top">
<header class="mast"><div class="wrap"><a class="logo" href="/" aria-label="THE 11 home">${raw.match(/<img src="img\/the11-wordmark[^>]*>/)[0].replace('src="','src="/')}</a><a class="axlogo" href="/#s-apex" aria-label="APEX Motorsport"><img src="/img/apex-icon.webp" alt="" width="42" height="42">APEX<small>MOTORSPORT</small></a><div class="sp"><div class="lang" role="group" aria-label="Language">${lk("en")}${lk("it")}</div></div></div></header>
<nav class="secs" aria-label="${l==="it"?"Sezioni":"Sections"}"><div class="wrap">${secs(l,cur,moto)}</div></nav>
</div>
${body}
${loc(footer,l).replace(' id="allnews" href="/news/"',` href="${l==="it"?"/it":""}/news/"`)}
${tail}
</body>
</html>
`}

/* 5. Una pagina per articolo e per lingua. */
const seen=new Set(),urls=[];
const list=all.filter(n=>{if(seen.has(n.id)){console.warn("Doppione saltato:",n.id);return false}seen.add(n.id);return true}).sort(byDate);
for(const l of ["en","it"]){
 setLang(l);
 const mine=l==="en"?list.filter(hasEn):list;
 for(const n of mine){
  const canon=url(n),id=n.id.slice(2),alt=l==="it"?(hasEn(n)?`/news/${id}/`:""):`/it/news/${id}/`;
  const image=n.img||(n.gal&&n.gal[0]);
  const same=mine.filter(x=>x!==n&&!!x._apex===!!n._apex);
  const more=[...same.filter(x=>x.cat===n.cat),...same.filter(x=>x.cat!==n.cat)].slice(0,5);
  const gal=n.gal?`<div class="gal" tabindex="0">${n.gal.map((g,k)=>`<img src="${esc(src(g))}" alt="${esc((n.galAlt||T(n))+" "+(k+1)+"/"+n.gal.length)}" width="1080" height="1350" loading="${k<2?"eager":"lazy"}">`).join("")}</div>`:thumb(n);
  const ld={"@context":"https://schema.org","@type":"NewsArticle",headline:T(n).slice(0,110),description:P(n),datePublished:n.d,inLanguage:l,mainEntityOfPage:SITE+canon,image:[SITE+(image?src(image):"/og.png")],articleSection:C(n.cat)[l],author:{"@type":"Organization",name:"THE 11",url:SITE+"/about.html"},publisher:{"@type":"Organization",name:"THE 11",logo:{"@type":"ImageObject",url:SITE+"/img/the11-logo.png"}}};
  const c=C(n.cat);
  const body=`<main class="art" id="art"><div class="crumb"><a href="/">Home</a> › <a href="/#s-${n.cat}">${esc(c[l])}</a></div>
<article><div class="meta">${chip(n)}<span>${esc(n.tag||"")}</span><time datetime="${n.d}">· ${esc(fmt(n.d))} ${n.d.slice(0,4)}</time></div>
<h1>${esc(T(n))}</h1>
<p class="dek">${esc(P(n))}</p>
${gal}
<div class="bd">${B(n).map(p=>`<p>${esc(p)}</p>`).join("\n")}</div></article>
<div class="more"><h2>${l==="it"?"Leggi anche":"Read next"}</h2>${more.map(m=>`<a href="${url(m)}">${esc(T(m))}</a>`).join("")}</div></main>`;
  write(canon.slice(1)+"index.html",page({l,title:T(n)+(n._apex?" · APEX":" · THE 11"),desc:P(n),canon,alt,body,moto:!!n._apex,cur:n.cat,image:image?src(image):"/og.png",type:"article",ld:`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>`}));
  urls.push([canon,n.d]);
 }
 const canon=(l==="it"?"/it":"")+"/news/",days=[...new Set(mine.map(n=>n.d))];
 const arch=`<main class="wrap arch"><h1>${l==="it"?"Tutte le notizie":"All news"}</h1>${days.map(d=>`<h2>${esc(fmt(d))} ${d.slice(0,4)}</h2><ul>${mine.filter(n=>n.d===d).map(n=>`<li>${chip(n)}<a href="${url(n)}">${esc(T(n))}</a></li>`).join("")}</ul>`).join("")}</main>`;
 write(canon.slice(1)+"index.html",page({l,title:l==="it"?"Tutte le notizie · THE 11":"All news · THE 11",desc:l==="it"?"Archivio di THE 11: tutte le notizie di calcio e motorsport, dalla più recente.":"THE 11 archive: every football and motorsport story, newest first.",canon,alt:(l==="it"?"":"/it")+"/news/",body:arch,cur:"",image:"/og.png"}));
 urls.push([canon,list[0].d]);
}

/* Articoli uniti ad altri: il vecchio indirizzo porta a quello rimasto (redirects.json: vecchio id -> nuovo id). */
for(const [from,to] of Object.entries(JSON.parse(fs.readFileSync("redirects.json","utf8")))){
 const n=list.find(x=>x.id==="a-"+to);if(!n){console.warn("Redirect senza articolo:",to);continue}
 for(const l of ["en","it"]){setLang(l);const u=url(n);
  write((l==="it"?"it/":"")+"news/"+from+"/index.html",`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><title>${esc(T(n))}</title><link rel="canonical" href="${SITE+u}"><meta http-equiv="refresh" content="0;url=${u}"></head><body><a href="${u}">${esc(T(n))}</a></body></html>\n`)}}

/* 6. Sitemap. */
urls.unshift(["/",list[0].d]);for(const p of ["about","contact","privacy"])urls.push([`/${p}.html`]);
write("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u,d])=>`<url><loc>${SITE+u}</loc>${d?`<lastmod>${d}</lastmod>`:""}</url>`).join("\n")}\n</urlset>\n`);
console.log(`OK: ${list.length} articoli, ${urls.length} indirizzi nella sitemap`);
