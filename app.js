var W=[{n:"ICU",p:"I",rooms:2,beds:3,rate:1200},{n:"General Ward A",p:"A",rooms:4,beds:4,rate:250},{n:"Maternity",p:"M",rooms:3,beds:3,rate:400},{n:"Paediatrics",p:"P",rooms:3,beds:3,rate:300}];
var KEY="wardboard-v1",H=36e5,D=864e5,S;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function seed(){
 var s={beds:{},hist:[]},n=0,now=Date.now();
 var names=["Ahmad Faizal","Siti Nurhaliza","Tan Wei Ming","Lakshmi Devi","Muthu Raj","Aisyah Rahman","Chong Mei Ling","Hafiz Ismail","Nor Azlina","Daniel Lee","Farah Zain","Kumar Selvam","Zulkifli Omar","Priya Nair"];
 var dx=["Pneumonia","Post-surgery","Cardiac monitoring","Dengue","Fracture","Observation","Sepsis"];
 W.forEach(function(w){for(var r=1;r<=w.rooms;r++)for(var b=1;b<=w.beds;b++){
  var id=w.p+r+String.fromCharCode(64+b);
  s.beds[id]={id:id,ward:w.n,room:w.p+r,status:"available"};
  n++;
  if(n%3===0||n%7===0){s.beds[id].status="occupied";s.beds[id].patient=names[n%names.length];s.beds[id].dx=dx[n%dx.length];s.beds[id].admit=now-((n*17)%110+3)*H;s.beds[id].exp=(n%4)+2}
  else if(n%11===0){s.beds[id].status="reserved";s.beds[id].patient=names[(n+3)%names.length];s.beds[id].exp=3}
  else if(n===9){s.beds[id].status="cleaning"}
 }});
 return s}
function load(){try{var v=localStorage.getItem(KEY);if(v)return JSON.parse(v)}catch(e){}return null}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=load()||seed();
function rate(wn){return W.filter(function(w){return w.n===wn})[0].rate}
function los(ms){var h=Math.max(0,Math.floor(ms/H));return Math.floor(h/24)+"d "+h%24+"h"}
function nights(ms){return Math.max(1,Math.ceil(ms/D))}
function late(b){return b.status==="occupied"&&Date.now()>b.admit+b.exp*D}
function rm(n){return "RM "+Math.round(n).toLocaleString("en-MY")}
function fdt(t){return new Date(t).toLocaleString("en-MY",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}
function all(){return Object.keys(S.beds).map(function(k){return S.beds[k]})}
function cnt(st,list){return (list||all()).filter(function(b){return b.status===st}).length}

function renderStats(){
 var a=all(),t=a.length,o=cnt("occupied");
 var items=[["Total beds",t],["Available",cnt("available")],["Reserved",cnt("reserved")],["Occupied",o],["Cleaning",cnt("cleaning")],["Occupancy",Math.round(o/t*100)+"%"]];
 document.getElementById("stats").innerHTML=items.map(function(i){return '<div class="st"><b>'+i[1]+'</b><span>'+i[0]+'</span></div>'}).join("")}
function renderPlan(){
 var h="";
 W.forEach(function(w){
  var list=all().filter(function(b){return b.ward===w.n});
  h+='<div class="ward"><h2>'+w.n+'<small>'+cnt("occupied",list)+' of '+list.length+' occupied · '+cnt("available",list)+' free · '+rm(w.rate)+'/night</small></h2><div class="rooms">';
  for(var r=1;r<=w.rooms;r++){
   h+='<div class="room"><em>Room '+w.p+r+'</em><div class="beds">';
   list.filter(function(b){return b.room===w.p+r}).forEach(function(b){
    var sub={available:"Free",reserved:"Reserved",cleaning:"Cleaning",occupied:""}[b.status];
    var tx=b.status==="occupied"?esc(b.patient.split(" ")[0])+"<br>"+los(Date.now()-b.admit):b.status==="reserved"?esc(b.patient.split(" ")[0])+"<br>"+sub:sub;
    h+='<button class="bed '+b.status+(late(b)?" late":"")+'" data-id="'+b.id+'" aria-label="Bed '+b.id+', '+b.status+'"><b>'+b.id+'</b>'+tx+'</button>'});
   h+='</div></div>'}
  h+='</div></div>'});
 document.getElementById("wards").innerHTML=h}
function csv(){
 var rows=[["Type","Bed","Ward","Patient","Diagnosis","Admitted","Discharged","Length of stay (nights)","Charge (RM)"]];
 all().filter(function(b){return b.status==="occupied"}).forEach(function(b){var ms=Date.now()-b.admit;rows.push(["Current",b.id,b.ward,b.patient,b.dx,new Date(b.admit).toISOString(),"",nights(ms),nights(ms)*rate(b.ward)])});
 S.hist.forEach(function(x){rows.push(["Discharged",x.id,x.ward,x.patient,x.dx,new Date(x.admit).toISOString(),new Date(x.out).toISOString(),x.n,x.cost])});
 return rows.map(function(r){return r.map(function(c){return '"'+String(c==null?"":c).replace(/"/g,'""')+'"'}).join(",")}).join("\n")}
function renderRep(){
 var a=all(),occ=a.filter(function(b){return b.status==="occupied"});
 var h='<div class="bar"><button class="pri" data-act="print">Print report</button><button data-act="csv">Copy as CSV</button><button class="dng" data-act="reset">Reset demo data</button></div>';
 h+='<p style="color:var(--mut)">Generated '+fdt(Date.now())+'. Charges are estimated per night (part nights count as a full night).</p>';
 h+='<h3 style="margin:14px 0 8px">By ward</h3><div class="tbl"><table><tr><th>Ward</th><th>Beds</th><th>Occupied</th><th>Reserved</th><th>Occupancy</th><th>Avg stay now</th><th>Billed so far</th></tr>';
 W.forEach(function(w){
  var l=a.filter(function(b){return b.ward===w.n}),o=l.filter(function(b){return b.status==="occupied"});
  var avg=o.length?o.reduce(function(s,b){return s+Date.now()-b.admit},0)/o.length:0;
  var bill=o.reduce(function(s,b){return s+nights(Date.now()-b.admit)*w.rate},0);
  h+='<tr><td>'+w.n+'</td><td>'+l.length+'</td><td>'+o.length+'</td><td>'+cnt("reserved",l)+'</td><td>'+Math.round(o.length/l.length*100)+'%</td><td>'+(o.length?los(avg):"–")+'</td><td>'+rm(bill)+'</td></tr>'});
 h+='</table></div><h3 style="margin:14px 0 8px">Current patients</h3><div class="tbl"><table><tr><th>Bed</th><th>Patient</th><th>Diagnosis</th><th>Admitted</th><th>Stay</th><th>Expected out</th><th>Charge</th></tr>';
 if(!occ.length)h+='<tr><td colspan="7">No occupied beds. Open the floor plan and admit a patient.</td></tr>';
 occ.sort(function(x,y){return x.admit-y.admit}).forEach(function(b){var ms=Date.now()-b.admit;
  h+='<tr><td>'+b.id+'</td><td>'+esc(b.patient)+'</td><td>'+esc(b.dx)+'</td><td>'+fdt(b.admit)+'</td><td>'+los(ms)+'</td><td'+(late(b)?' class="over"':'')+'>'+fdt(b.admit+b.exp*D)+(late(b)?" (overdue)":"")+'</td><td>'+rm(nights(ms)*rate(b.ward))+'</td></tr>'});
 h+='</table></div><h3 style="margin:14px 0 8px">Discharge history</h3><div class="tbl"><table><tr><th>Bed</th><th>Patient</th><th>Admitted</th><th>Discharged</th><th>Nights</th><th>Charge</th></tr>';
 if(!S.hist.length)h+='<tr><td colspan="6">No discharges yet.</td></tr>';
 S.hist.slice().reverse().forEach(function(x){h+='<tr><td>'+x.id+'</td><td>'+esc(x.patient)+'</td><td>'+fdt(x.admit)+'</td><td>'+fdt(x.out)+'</td><td>'+x.n+'</td><td>'+rm(x.cost)+'</td></tr>'});
 h+='</table></div>';
 document.getElementById("rep").innerHTML=h}
function renderAll(){renderStats();renderPlan();renderRep();save()}

function openM(html){document.getElementById("md").innerHTML=html;document.getElementById("ov").classList.remove("hide")}
function closeM(){document.getElementById("ov").classList.add("hide")}
function bedModal(id){
 var b=S.beds[id],h='<h3>Bed '+id+'</h3><p style="margin:2px 0;color:var(--mut)">'+b.ward+' · '+b.status+'</p>';
 if(b.status==="available"){
  h+='<label for="f-n">Patient name</label><input id="f-n"><label for="f-d">Diagnosis</label><input id="f-d"><label for="f-e">Expected stay (days)</label><input id="f-e" type="number" min="1" value="3">'+
  '<div class="row"><button class="pri" data-act="admit" data-id="'+id+'">Admit now</button><button data-act="reserve" data-id="'+id+'">Reserve bed</button><button data-act="close">Cancel</button></div>'}
 else if(b.status==="reserved"){
  h+='<div class="kv"><span>Patient</span><div>'+esc(b.patient)+'</div><span>Expected stay</span><div>'+b.exp+' days</div></div>'+
  '<label for="f-d">Diagnosis</label><input id="f-d"><div class="row"><button class="pri" data-act="arrive" data-id="'+id+'">Patient arrived – admit</button><button class="dng" data-act="free" data-id="'+id+'">Cancel reservation</button><button data-act="close">Close</button></div>'}
 else if(b.status==="occupied"){
  var ms=Date.now()-b.admit;
  h+='<div class="kv"><span>Patient</span><div>'+esc(b.patient)+'</div><span>Diagnosis</span><div>'+esc(b.dx)+'</div><span>Admitted</span><div>'+fdt(b.admit)+'</div><span>Stay so far</span><div>'+los(ms)+' ('+nights(ms)+' nights billed)</div><span>Expected out</span><div'+(late(b)?' class="over"':'')+'>'+fdt(b.admit+b.exp*D)+(late(b)?" – overdue":"")+'</div><span>Charge so far</span><div>'+rm(nights(ms)*rate(b.ward))+'</div></div>'+
  '<div class="row"><button class="pri" data-act="discharge" data-id="'+id+'">Discharge</button><button data-act="close">Close</button></div>'}
 else{h+='<p>Bed is being cleaned and cannot be assigned yet.</p><div class="row"><button class="pri" data-act="ready" data-id="'+id+'">Mark ready</button><button data-act="close">Close</button></div>'}
 openM(h)}
function val(i){var e=document.getElementById(i);return e?e.value.trim():""}
function act(a,id){
 var b=id&&S.beds[id];
 if(a==="close")return closeM();
 if(a==="admit"||a==="reserve"){
  var n=val("f-n");if(!n){document.getElementById("f-n").focus();return}
  b.patient=n;b.dx=val("f-d")||"Not stated";b.exp=Math.max(1,+val("f-e")||3);
  if(a==="admit"){b.status="occupied";b.admit=Date.now()}else b.status="reserved"}
 else if(a==="arrive"){b.status="occupied";b.admit=Date.now();b.dx=val("f-d")||"Not stated"}
 else if(a==="free"){b.status="available";delete b.patient}
 else if(a==="discharge"){var ms=Date.now()-b.admit,k=nights(ms);S.hist.push({id:b.id,ward:b.ward,patient:b.patient,dx:b.dx,admit:b.admit,out:Date.now(),n:k,cost:k*rate(b.ward)});b.status="cleaning";["patient","dx","admit","exp"].forEach(function(f){delete b[f]})}
 else if(a==="ready")b.status="available";
 else if(a==="print"){try{window.print()}catch(e){}return}
 else if(a==="reset"){if(!confirm("Replace all data with demo data?"))return;S=seed()}
 else if(a==="csv"){var t=csv();try{navigator.clipboard.writeText(t).then(function(){alert("CSV copied. Paste it into Excel or Sheets.")},function(){showCsv(t)})}catch(e){showCsv(t)}return}
 closeM();renderAll()}
function showCsv(t){openM('<h3>CSV export</h3><p style="color:var(--mut)">Select all and copy.</p><textarea rows="10" readonly>'+esc(t)+'</textarea><div class="row"><button data-act="close">Close</button></div>')}
document.addEventListener("click",function(e){
 var t=e.target.closest("[data-act],.bed");if(e.target.id==="ov")return closeM();if(!t)return;
 if(t.classList.contains("bed"))return bedModal(t.dataset.id);
 act(t.dataset.act,t.dataset.id)});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeM()});
function tab(w){var r=w==="rep";document.getElementById("plan").classList.toggle("hide",r);document.getElementById("rep").classList.toggle("hide",!r);document.getElementById("t-plan").classList.toggle("on",!r);document.getElementById("t-rep").classList.toggle("on",r);renderRep()}
document.getElementById("t-plan").onclick=function(){tab("plan")};
document.getElementById("t-rep").onclick=function(){tab("rep")};
renderAll();setInterval(function(){renderStats();renderPlan()},60000);
