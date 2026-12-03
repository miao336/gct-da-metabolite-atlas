"use strict";
const $=id=>document.getElementById(id), sizes={d:atlas.d.length,m:atlas.m.length};
const known=new Set(atlas.known);
const bytes=Uint8Array.from(atob(encodedScores),c=>c.charCodeAt(0));
const scores=new DataView(bytes.buffer);
const score=(d,m)=>scores.getFloat64(8*(m*sizes.d+d),true);
let zh=(navigator.language||"").toLowerCase().startsWith("zh");
const t=(en,cn)=>zh?cn:en;
const norm=s=>s.trim().normalize("NFKC").toLowerCase().replace(/[’']/g,"'");
const label=(k,i)=>atlas[k][i][0]+" ["+atlas[k][i][1]+"]";
const names=k=>atlas[k].map((_,i)=>i).sort((a,b)=>atlas[k][a][0].localeCompare(atlas[k][b][0],"en"));
const order={d:names("d"),m:names("m")};
const num=n=>n.toLocaleString("en-US"),fmt=v=>v!==0&&v<.0001?v.toExponential(3):v>.99995&&v<1?v.toPrecision(9):v.toFixed(5);
let datasetRows=[],filtered=[],current=null,view="table",page=0;
const size=10;
function el(tag,txt){const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;return node}
function searchTerm(k){
 const v=norm($(k).value);if(!v)return null;
 const exact=order[k].filter(i=>atlas[k][i].slice(0,2).some(n=>norm(n)===v)||norm(label(k,i))===v);
 const hits=exact.length?exact:order[k].filter(i=>norm(label(k,i)).includes(v));
 if(hits.length===1)return hits[0];
 throw {k,hits,text:hits.length?t("Multiple matches. Select the intended entry.","匹配到多个条目，请选择具体名称。"):t("No matching entry. Try an English name or an ID.","未找到条目，可尝试英文名或数据库编号。")};
}
function populate(k){
 const sel=$("b"+k);sel.replaceChildren(new Option(t("Select an entry","选择条目"),""));
 for(const i of order[k])sel.add(new Option(label(k,i),i));
}
function choices(k){
 const q=norm($(k).value);$(k+"s").replaceChildren();
 if(q)for(const i of order[k].filter(i=>norm(label(k,i)).includes(q)).slice(0,36))$(k+"s").append(new Option(label(k,i),label(k,i)));
}
function submit(){
 $("message").textContent="";$("matches").replaceChildren();
 try{
  const d=searchTerm("d"),m=searchTerm("m");
  if(d===null&&m===null)throw {text:t("Enter a disease, a metabolite, or both.","请输入一种疾病、一种代谢物，或同时填写两项。")};
  current={d,m};datasetRows=[];
  for(let i=d??0;i<(d===null?sizes.d:d+1);i++)for(let j=m??0;j<(m===null?sizes.m:m+1);j++)
   datasetRows.push({d:i,m:j,s:score(i,j),known:known.has(i*sizes.m+j)});
  datasetRows.sort((a,b)=>b.s-a.s||a.d-b.d||a.m-b.m);
  $("record").value="all";$("minimum").value="0";view="table";$("results").hidden=false;apply();
 }catch(e){
  current=null;datasetRows=[];filtered=[];$("results").hidden=true;$("message").textContent=e.text||e.message;
  for(const i of (e.hits||[]).slice(0,20)){const b=el("button",label(e.k,i));b.onclick=()=>{$(e.k).value=label(e.k,i);submit()};$("matches").append(b)}
 }
}
function apply(){
 const val=$("minimum").value,min=Number(val);page=0;
 filtered=$("minimum").validity.valid?datasetRows.filter(r=>r.s>=min&&($("record").value==="all"||r.known===($("record").value==="yes"))):[];
 render();
}
function title(){return ["d","m"].filter(k=>current[k]!==null).map(k=>atlas[k][current[k]][0]).join(" × ")}
function state(k){return k?t("Recorded","已收录"):t("Unrecorded","未收录")}
function table(list){
 const table=el("table"),head=table.createTHead().insertRow();
 for(const s of [t("Disease","疾病"),t("Metabolite","代谢物"),t("Model score","预测分数"),t("Record","收录状态")])head.append(el("th",s));
 const body=table.createTBody();
 for(const r of list){
  const tr=body.insertRow();
  for(const k of ["d","m"]){
   const item=atlas[k][r[k]],td=tr.insertCell(),details=el("details"),sum=el("summary",item[0]);details.append(sum);
   const txt=k==="m"?"SMILES · "+item[2]:"MeSH DAG · "+(atlas.tree[r.d].join(", ")||"—");
   details.append(el("small",txt));td.append(details,el("small",item[1]));
  }
  tr.insertCell().textContent=fmt(r.s);
  const badge=el("span",state(r.known));badge.className="state"+(r.known?" y":"");tr.insertCell().append(badge);
 }
 $("content").append(table);
}
function save(blob,name){
 const url=URL.createObjectURL(blob),link=el("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function network(list){
 const xml="http://www.w3.org/2000/svg",svg=document.createElementNS(xml,"svg");
 const h=Math.max(145,list.length*46+44);svg.setAttribute("viewBox","0 0 750 "+h);svg.setAttribute("xmlns",xml);svg.setAttribute("class","graph");svg.setAttribute("role","img");svg.setAttribute("aria-label",title());
 const add=(tag,attrs,txt,parent=svg)=>{const n=document.createElementNS(xml,tag);for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);if(txt!==undefined)n.textContent=txt;parent.append(n);return n};
 const text=(x,y,s,a="start",fill="#203b50",font=15,p=svg)=>add("text",{x,y,"text-anchor":a,fill,"font-size":font,"font-family":"Arial,sans-serif"},s,p);
 const trim=(s,n)=>s.length>n?s.slice(0,n-1)+"…":s;
 add("rect",{width:"100%",height:"100%",fill:"#f6fafb"});
 const k=current.d!==null?"d":"m",other=k==="d"?"m":"d",hub=atlas[k][current[k]][0],cy=h/2,hy=cy-10;
 for(const [j,r] of list.entries()){
  const y=list.length===1?hy:26+j*46;
  add("path",{d:"M 190 "+hy+" C 285 "+hy+" 285 "+y+" 384 "+y,fill:"none",stroke:r.known?"#247d70":"#8392a5","stroke-width":2,"stroke-dasharray":r.known?"none":"5 4"});
 }
 add("circle",{cx:190,cy:hy,r:23,fill:"#173f54",stroke:"#b6d8d8","stroke-width":5});
 text(190,hy+5,k==="d"?"D":"M","middle","#fff");text(190,hy+48,trim(hub,39),"middle");
 for(const [j,r] of list.entries()){
  const y=list.length===1?hy:26+j*46,g=add("g",{}),name=atlas[other][r[other]][0];
  add("title",{},name+" · "+fmt(r.s)+" · "+state(r.known),g);
  add("circle",{cx:384,cy:y,r:7,fill:r.known?"#247d70":"#8392a5"},undefined,g);
  text(401,y-1,trim(name,43),"start","#193b49",15,g);
  text(401,y+16,fmt(r.s)+" · "+state(r.known),"start","#526777",13,g);
 }
 const box=el("div");box.className="graphbox";box.append(svg);
 const foot=el("div");foot.className="graphFoot";foot.append(el("span",t("Current page · Solid: recorded · Dashed: unrecorded","当前页 · 实线为已收录，虚线为未收录")));
 const exportBtn=el("button",t("Save SVG","保存 SVG"));exportBtn.onclick=()=>save(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml"}),"DBGC-gat-network.svg");foot.append(exportBtn);$("content").append(box,foot);
}
function stats(){
 const box=el("div");box.className="statBox";const n=filtered.filter(r=>r.known).length;
 box.append(el("h3",t("Score distribution","预测分数分布")),el("p",num(n)+" "+state(true)+" · "+num(filtered.length-n)+" "+state(false)));
 const bins=[0,0,0,0,0];for(const r of filtered)bins[Math.min(4,Math.floor(r.s*5))]++;
 for(const [i,v] of bins.entries()){const line=el("div");line.className="statLine";const bar=el("i");bar.style.width=100*v/Math.max(...bins,1)+"%";line.append(el("span","["+(i/5).toFixed(1)+", "+((i+1)/5).toFixed(1)+(i===4?"]":")")),bar,el("b",num(v)));box.append(line)}
 $("content").append(box);
}
function render(){
 if(!current)return;
 $("content").replaceChildren();$("query").textContent=title();$("counts").textContent=num(filtered.length)+" / "+num(datasetRows.length)+" "+t("associations","个组合");
 for(const b of document.querySelectorAll("[data-view]"))b.setAttribute("aria-pressed",String(b.dataset.view===view));
 const list=filtered.slice(page*size,(page+1)*size);
 if(!list.length){const p=el("p",t("No results for these filters.","当前筛选条件下没有结果。"));p.className="empty";$("content").append(p)}
 else if(view==="table")table(list);else if(view==="graph")network(list);else stats();
 $("pager").hidden=view==="stats"||filtered.length<=size;$("prev").disabled=page===0;$("next").disabled=(page+1)*size>=filtered.length;$("pages").textContent=(page+1)+" / "+Math.ceil(filtered.length/size);$("csv").disabled=!filtered.length;
}
$("csv").onclick=()=>{
 const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
 const rows=[["Disease Name","MeSH ID","Metabolite Name","HMDB ID","Prediction score","Recorded in supplied data"],...filtered.map(r=>[...atlas.d[r.d],...atlas.m[r.m].slice(0,2),r.s,r.known?"Yes":"No"])];
 save(new Blob(["\uFEFF"+rows.map(row=>row.map(quote).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),"DBGC-gat-associations.csv");
};
for(const k of ["d","m"]){$(k).oninput=()=>choices(k);$("b"+k).onchange=e=>{if(e.target.value!==""){$(k).value=label(k,Number(e.target.value));$(k==="d"?"m":"d").value="";submit()}}}
$("form").onsubmit=e=>{e.preventDefault();submit()};
document.querySelectorAll(".examples button").forEach(b=>b.onclick=()=>{$("d").value=b.dataset.d||"";$("m").value=b.dataset.m||"";submit()});
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
$("record").onchange=apply;$("minimum").oninput=apply;$("prev").onclick=()=>{if(page>0){page--;render()}};$("next").onclick=()=>{if((page+1)*size<filtered.length){page++;render()}};
function language(){
 document.documentElement.lang=zh?"zh-CN":"en";
 document.querySelectorAll("[data-t]").forEach(node=>node.textContent=node.dataset.t.split("|")[Number(zh)]);
 $("language").textContent=zh?"English":"中文";$("d").placeholder=t("Disease name / MeSH ID","疾病英文名 / MeSH 编号");$("m").placeholder=t("Metabolite name / HMDB ID","代谢物英文名 / HMDB 编号");
 populate("d");populate("m");render();
}
$("language").onclick=()=>{zh=!zh;language()};language();
$("d").value="Alzheimer's disease";submit();