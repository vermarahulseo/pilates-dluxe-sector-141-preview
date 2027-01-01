(function(){
"use strict";
const w=window,d=document,l=w.location,ADS=/^AW-\d+\/[\w-]+$/;
const mp=()=>Object.create(null),fn=f=>typeof f==="function";
const at=(e,k)=>e.getAttribute(k)||"",ads=mp(),seen=mp(),sf=mp();
const op={capture:true,passive:true};
// currentScript clears after run.
try{const s=d.currentScript,r=s&&at(s,"data-ads"),o=r&&JSON.parse(r);if(o&&typeof o==="object"&&!Array.isArray(o))for(const k of Object.keys(o))if(typeof o[k]==="string"&&ADS.test(o[k]))ads[k]=o[k];}catch(e){}
// Queue Arguments like gtag.js.
function gt(){try{if(fn(w.gtag))w.gtag.apply(w,arguments);else if(Array.isArray(w.dataLayer))w.dataLayer.push(arguments);}catch(e){}}
function dbg(n,p){try{if(/(^|[?&])enq=debug(&|$)/.test(l.search)&&fn((w.console||0).log))w.console.log(n,p);}catch(e){}}
const g=(n,p)=>{dbg(n,p);gt("event",n,p);};
function em(ga,fm,fb,pl,nm){
const p={place:pl,page_path:l.pathname||"/"};
if(nm)p.form_name=nm;
g(ga,p);
try{if(fn(w.fbq))w.fbq(fm,fb,p);}catch(e){}
if(ads[ga])g("conversion",{send_to:ads[ga]});
}
function gp(el){
for(;el&&el.closest;){
const b=el.closest("[data-place],section,header,footer");
if(!b)break;
// Skip unnamed landmarks.
const v=at(b,"data-place").trim()||(b.id||"").trim()||(/^(header|footer)$/i.test(b.tagName)?b.tagName.toLowerCase():"");
if(v)return v.slice(0,40);
el=b.parentElement;
}
return "page";
}
function kd(raw){
const t=raw.trim(),h=t.toLowerCase();
if(!t||t[0]==="#")return;
if(/^(https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\/|whatsapp:)/.test(h))return["whatsapp_click","WhatsAppClick"];
if(/^tel:/.test(h))return["call_click","CallClick"];
if(/^mailto:/.test(h))return["email_click","EmailClick"];
let u;try{u=new URL(t,l.href);}catch(e){return;}
if(!/^https?:$/.test(u.protocol))return;
const s=u.hostname,p=u.pathname.toLowerCase();
if(/^maps\.(google\.com|app\.goo\.gl)$/.test(s)||(/^((www\.)?google\.com|goo\.gl)$/.test(s)&&/^\/maps(\/|$)/.test(p)))return["directions_click","DirectionsClick"];
}
function clk(e){
try{
// auxclick 1 = middle; drop right.
if(e.type==="auxclick"?e.button!==1:e.button>1)return;
let el=e.target;if(el&&!el.closest)el=el.parentElement;
const a=el&&el.closest&&el.closest("a[href]"),m=a&&kd(at(a,"href"));
if(!m)return;
const pl=gp(a),k=m[0]+"\0"+pl,t=Date.now();
// Dedupe repeats & click+auxclick.
if(t-seen[k]<1000)return;
seen[k]=t;em(m[0],"trackCustom",m[1],pl);
}catch(x){}
}
function sn(n){
try{
n=typeof n==="string"?n.trim():"";
if(!n||sf[n])return;
const k="enq:"+n;
// sessionStorage throws if blocked.
try{const ss=w.sessionStorage;if(ss.getItem(k))return sf[n]=1;sf[n]=1;ss.setItem(k,"1");}catch(e){sf[n]=1;}
em("generate_lead","track","Lead","page",n);
}catch(e){}
}
function mc(){try{const ms=d.querySelectorAll('meta[name="enquiry-sent"]');for(let i=0;i<ms.length;i++)sn(at(ms[i],"content"));}catch(e){}}
try{const on=(t,f,o)=>d.addEventListener(t,f,o);on("click",clk,op);on("auxclick",clk,op);w.enquirySent=sn;if(d.readyState==="loading")on("DOMContentLoaded",mc,{once:true});else mc();}catch(e){}
})();
