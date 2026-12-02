(function(root){'use strict';
const entries=LOCALIZATION_EN_TSV.trim().split(/\r?\n/).map(line=>{const i=line.indexOf('\t');return [line.slice(0,i),line.slice(i+1).replace(/\\u0020/g,' ')];}).filter(([a,b])=>a&&b);
const exact=new Map(entries),ordered=entries.slice().sort((a,b)=>b[0].length-a[0].length);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const matcher=new RegExp(ordered.map(([a])=>escape(a)).join('|'),'g');
let language='ja';
function translate(text,lang=language){
 if(lang!=='en'||typeof text!=='string')return text;
 if(exact.has(text))return exact.get(text);
 let value=text.replace(matcher,word=>exact.get(word));
 // Numeric counters and punctuation in interpolated status messages.
 value=value.replace(/(\d[\d,.]*)倍/g,'$1×').replace(/(\d[\d,.]*)色/g,'$1 colors').replace(/(\d[\d,.]*)件/g,'$1').replace(/(\d[\d,.]*)手/g,'$1 steps').replace(/(\d[\d,.]*)筆/g,'$1 strokes');
 return value.replace(/。/g,'. ').replace(/、/g,', ').replace(/：/g,': ').replace(/（/g,' (').replace(/）/g,')').replace(/「|」/g,'').replace(/／|・/g,' / ').replace(/\b(Accepted|Rejected|Reverted|Changed|Protected|Reserved|Candidates)(?=\d)/g,'$1 ');
}
function init(){
 const nodes=new WeakMap(),attributes=new WeakMap();let applying=false;
 function visit(node){
  if(node.nodeType===3){
   if(node.parentElement?.closest('script,style,textarea,[data-no-localize]'))return;
   let item=nodes.get(node);if(!item||node.nodeValue!==item.rendered){item={source:node.nodeValue,rendered:node.nodeValue};nodes.set(node,item);}
   const text=translate(item.source);if(node.nodeValue!==text)node.nodeValue=text;item.rendered=text;
  }else if(node.nodeType===1){
   if(node.matches('script,style,textarea,[data-no-localize]'))return;
   let cache=attributes.get(node);if(!cache){cache={};attributes.set(node,cache);}
   for(const key of ['title','aria-label','placeholder','alt'])if(node.hasAttribute(key)){
    const current=node.getAttribute(key);let item=cache[key];if(!item||current!==item.rendered)item=cache[key]={source:current,rendered:current};
    const text=translate(item.source);if(current!==text)node.setAttribute(key,text);item.rendered=text;
   }
   for(const child of node.childNodes)visit(child);
  }
 }
 const observer=new MutationObserver(records=>{
  if(applying)return;applying=true;
  for(const r of records){if(r.type==='childList')for(const n of r.addedNodes)visit(n);else if(r.type==='characterData')visit(r.target);else if(r.type==='attributes')visit(r.target);}
  applying=false;
 });
 function refresh(){visit(document.documentElement);document.documentElement.lang=language;}
 function setLanguage(value){language=value==='en'?'en':'ja';try{localStorage.setItem('pixel-art-lab.language',language);}catch{}
  const control=document.getElementById('appLanguage');if(control)control.value=language;refresh();
  // Canvas strings are translated at drawing time; redraw existing images without reprocessing.
  if(typeof source!=='undefined'&&source)for(const name of ['generalDrawRegions','characterDraw','hairDraw','galgameDraw','replaySceneFrame'])if(typeof root[name]==='function')root[name]();
  if(typeof root.showcaseRefreshLanguage==='function')root.showcaseRefreshLanguage();
  refresh();
 }
 const label=document.createElement('label');label.className='language-control';label.dataset.noLocalize='';label.innerHTML='<span>Language</span><select id="appLanguage" aria-label="Interface language"><option value="ja">日本語</option><option value="en">English</option></select>';
 (document.querySelector('.header-actions')||document.querySelector('header')).appendChild(label);
 document.getElementById('appLanguage').onchange=e=>setLanguage(e.target.value);
 let saved;try{saved=localStorage.getItem('pixel-art-lab.language');}catch{}
 const requested=new URLSearchParams(location.search).get('lang');
 setLanguage(requested==='ja'||requested==='en'?requested:saved||(/^ja\b/i.test(navigator.language)?'ja':'en'));
 observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder','alt']});
 root.PixelI18n.setLanguage=setLanguage;root.PixelI18n.refresh=refresh;
 root.PixelI18n.sourceText=node=>node.nodeType===3?(nodes.get(node)?.source??node.nodeValue):[...node.childNodes].map(root.PixelI18n.sourceText).join('');
}
root.PixelI18n={translate,get language(){return language;},init};
if(typeof module!=='undefined')module.exports=root.PixelI18n;
if(typeof document!=='undefined'){
 // Retain the Japanese source labels used by processing and camera logic.
 const proto=CanvasRenderingContext2D.prototype;
 for(const name of ['fillText','strokeText','measureText']){const original=proto[name];proto[name]=function(text,...args){return original.call(this,translate(String(text)),...args);};}
 init();
}
})(typeof globalThis!=='undefined'?globalThis:this);
