"use strict";
const sharedData=window.DBGCDatasets.smdd.data;
const sharedBytes=Uint8Array.from(atob(window.DBGCDatasets.smdd.encoded),c=>c.charCodeAt(0));
const sharedScores=new DataView(sharedBytes.buffer);
const sharedScore=(m,d)=>sharedScores.getFloat64(8*(m*sharedData.d.length+d),true);
const sharedKnown=new Set(sharedData.known);
const diseaseIDs=['D010510','D010300','D000544','D002446','D043183','D003424','D003093','D014511'];
const sharedDiseases=diseaseIDs.map(id=>sharedData.d.findIndex(d=>d[1]===id)).filter(i=>i>=0);
const $=id=>document.getElementById(id);
let sharedRows=[];
function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
for(const d of sharedDiseases){
 const label=node('label'),check=node('input');check.type='checkbox';check.value=d;check.checked=true;
 label.append(check,node('span',sharedData.d[d][0]));$('disease-picks').append(label);check.onchange=analyze;
}
function analyze(){
 const selected=Array.from(document.querySelectorAll('#disease-picks input:checked'),n=>Number(n.value));
 const members=new Map();
 for(const d of selected){
  const top=sharedData.m.map((_,m)=>m).sort((a,b)=>sharedScore(b,d)-sharedScore(a,d)||a-b).slice(0,15);
  for(const [i,m] of top.entries()){
   if(!members.has(m))members.set(m,[]);
   members.get(m).push({d,rank:i+1,score:sharedScore(m,d)});
  }
 }
 sharedRows=Array.from(members,([m,hits])=>({m,hits,mean:hits.reduce((s,h)=>s+h.score,0)/hits.length})).filter(r=>r.hits.length>=2).sort((a,b)=>b.hits.length-a.hits.length||b.mean-a.mean||a.m-b.m);
 $('shared-count').textContent=sharedRows.length+' shared metabolites across '+selected.length+' selected diseases';
 $('shared-results').replaceChildren();$('shared-network').replaceChildren();$('shared-csv').disabled=!sharedRows.length;
 if(!sharedRows.length){$('shared-results').append(node('p',selected.length<2?'Select at least two diseases.':'No metabolites occur in two or more top-15 lists.'));return}
 const table=node('table'),head=table.createTHead().insertRow();
 for(const title of ['Metabolite','Shared diseases','Disease / rank / score / record'])head.append(node('th',title));
 const body=table.createTBody();
 for(const r of sharedRows){
  const tr=body.insertRow(),td=tr.insertCell();td.append(node('span',sharedData.m[r.m][0]),node('small',sharedData.m[r.m][1]));
  tr.insertCell().textContent=r.hits.length+' / '+selected.length;
  const hits=tr.insertCell();for(const h of r.hits)hits.append(node('div',sharedData.d[h.d][0]+' · #'+h.rank+' · '+h.score.toFixed(5)+' · '+(sharedKnown.has(h.d*876+r.m)?'Recorded':'Unrecorded')));
 }
 $('shared-results').append(table);drawNetwork(selected);
}
function drawNetwork(selected){
 const xml='http://www.w3.org/2000/svg',svg=document.createElementNS(xml,'svg');
 const height=Math.max(250,sharedRows.length*42+50,selected.length*65+50);
 svg.setAttribute('viewBox','0 0 1000 '+height);svg.setAttribute('class','shared-svg');svg.setAttribute('role','img');svg.setAttribute('aria-label','Shared top-15 metabolites and their diseases');
 const add=(tag,attrs,text)=>{const n=document.createElementNS(xml,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;svg.append(n);return n};
 const ys=new Map(selected.map((d,i)=>[d,35+i*(height-70)/Math.max(1,selected.length-1)]));
 sharedRows.forEach((r,i)=>{const y=30+i*42;for(const h of r.hits)add('path',{d:`M 425 ${y} C 525 ${y},575 ${ys.get(h.d)},675 ${ys.get(h.d)}`,stroke:'#8bbdb6','stroke-width':1.5,fill:'none'});});
 sharedRows.forEach((r,i)=>{const y=30+i*42;add('circle',{cx:425,cy:y,r:6,fill:'#167b70'});const name=sharedData.m[r.m][0];const text=add('text',{x:410,y:y+5,'text-anchor':'end',fill:'#1d394b','font-size':14},name.length>51?name.slice(0,50)+'…':name);const title=document.createElementNS(xml,'title');title.textContent=name;text.append(title)});
 for(const d of selected){add('circle',{cx:675,cy:ys.get(d),r:9,fill:'#173f54'});add('text',{x:695,y:ys.get(d)+5,fill:'#1d394b','font-size':15},sharedData.d[d][0]);}
 $('shared-network').append(svg);
}
$('shared-csv').onclick=()=>{
 const q=v=>'"'+String(v).replaceAll('"','""')+'"';
 const rows=[['Metabolite','HMDB ID','Shared disease count','Disease','MeSH ID','Rank within top 15','Score','Recorded in SMDD association matrix']];
 for(const r of sharedRows)for(const h of r.hits)rows.push([sharedData.m[r.m][0],sharedData.m[r.m][1],r.hits.length,sharedData.d[h.d][0],sharedData.d[h.d][1],h.rank,h.score,sharedKnown.has(h.d*876+r.m)?'Yes':'No']);
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download='DBGC-gat-SMDD-shared-metabolites.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
};
analyze();
