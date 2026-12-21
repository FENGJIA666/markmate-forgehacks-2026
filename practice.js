"use strict";
const stories=[
 ["Market day","#ffe5ac","Share 12 oranges equally among 3 baskets. How many go in each?",12,3,3,"The total is 12. Split it into 3 equal groups to find the size of each group.","Each basket gets 4 oranges."],
 ["Bloom room","#d6efdb","A florist splits 20 flowers evenly between 5 vases. How many go in each?",20,5,3,"You know the total and the number of vases. Find the size of a single share.","Each vase gets 4 flowers."],
 ["Jam session","#f7d4e3","There are 3 shelves with 6 jars on each. How many jars are there in all?",3,6,2,"Each group has 6 jars. Put 3 groups of 6 together.","Three groups of 6 make 18 jars."],
 ["Bread break","#ffdda8","A baker brings 9 loaves, then brings 7 more. How many are here now?",9,7,0,"You have two batches. Count them together.","The batches make 16 loaves in all."],
 ["Berry good","#f9d0cd","There are 18 berries in the bowl. Take 6 out. How many are left?",18,6,1,"The starting amount gets smaller. Find what remains after taking 6 away.","There are 12 berries left."],
 ["Bag check","#cde8ff","Each of 4 shoppers takes 3 bags. How many bags do they take in all?",4,3,2,"Each shopper takes the same amount. Count 4 groups of 3.","Four lots of 3 make 12 bags."],
 ["New leaves","#e7dec5","A stall sells 5 of its 17 plants. How many are still for sale?",17,5,1,"Start with all 17 plants. Take away the ones already sold.","There are 12 unsold plants."],
 ["Pair of pears","#e1e9bb","There are 8 pears in a bag and 2 on the table. How many altogether?",8,2,0,"Count the pears in both places together.","All 10 pears are accounted for."]
];
const $=id=>document.getElementById(id);
const {Notebook,signs,names}=MarkModel;
const book=new Notebook(), pad=$("ink"), originalHint=$("empty").innerHTML;
let page=0, ink=[], current=null, pen=null, phase="", result=null, misses=0, tries=0;
const mark=(tag,inner)=>'<div class="tag '+tag+'">'+inner+'</div>';
function numberSentence(k=-1,reply=false) {
  const [, , ,a,b]=stories[page],op=signs[k]||'',v=reply?[a+b,a-b,a*b,a/b][k]:"?";
  $("equation").innerHTML='<span>'+a+'</span><b class="'+(reply?'correct':'')+'">'+op+'</b><span>'+b+'</span><i>=</i><span>'+v+'</span>';
  $("equation").setAttribute("aria-label",a+" "+(names[k]||"blank")+" "+b+" equals "+v);
}
function fresh(){
  if(current) return;
  const [title,bg,body]=stories[page];
  $("title").textContent=title;$("story").textContent=body;
  $("card").style.setProperty("--paper",bg);$("drawing").innerHTML=marketArt(page);
  $("chapter").textContent="Story "+String(page+1).padStart(2,"0");
  $("count").textContent=(page+1)+" / "+stories.length;
  progress(false); resetInk(); draw(); update();
}
function progress(solved){
  $("steps").innerHTML=stories.map((_,i)=>'<i class="'+(i<page||i===page&&solved?'done':i===page?'here':'')+'"></i>').join('');
}
function update(){
  const n=book.custom.length;
  $("badge").hidden=!n;$("badge").textContent="+"+n;
  $("stats").textContent=(24+n)+" examples · On-device model";
}
function paint(node,strokes,thumb=false){
  if(!node.clientWidth||!node.clientHeight)return;
  const w=node.clientWidth,h=node.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
  node.width=Math.round(w*dpr);node.height=Math.round(h*dpr);
  const g=node.getContext('2d');g.scale(dpr,dpr);
  g.strokeStyle=g.fillStyle="#4e35ba";g.lineJoin=g.lineCap="round";
  const scale=Math.min(w,h)/200;g.lineWidth=Math.max(thumb?2:5,7*scale);
  function dot(x,y){return [w/2+x*scale,h/2+y*scale];}
  for(const s of strokes){
    g.beginPath();g.moveTo(...dot(...s[0]));let distance=0;
    for(const p of s){g.lineTo(...dot(...p));distance+=Math.hypot(p[0]-s[0][0],p[1]-s[0][1]);}
    g.stroke();
    if(distance<1){g.beginPath();g.arc(...dot(...s[0]),g.lineWidth*.75,0,Math.PI*2);g.fill();}
  }
}
function paintPad(){
  paint(pad,ink); $("empty").hidden=ink.length>0;
  if(!ink.length) $("empty").innerHTML=originalHint;
  $("undo").disabled=$("erase").disabled=ink.length===0||current!==null;
  $("read").disabled=ink.length===0||current!==null;
}
function point(e){
  const a=pad.getBoundingClientRect(),s=200/Math.min(a.width,a.height);
  return [(Math.min(a.width,Math.max(0,e.clientX-a.left))-a.width/2)*s,(Math.min(a.height,Math.max(0,e.clientY-a.top))-a.height/2)*s];
}
function stop(){current=null;pen=null;paintPad();}
function resetInk(){ink=[];stop();}
function abort(e) {if(e&&e.pointerId!==pen)return;if(current){ink.pop();stop();}}
pad.onpointerdown=e=>{
  if(current || !e.isPrimary || e.button!==0 || phase!=="draw") return;
  if(ink.length>=12) { $("empty").hidden=false; $("empty").textContent="12 strokes used. Read or clear your sign.";return; }
  pen=e.pointerId;pad.setPointerCapture(pen);current=[point(e)];ink.push(current);paintPad();
};
pad.onpointermove=e=>{
  if(pen!==e.pointerId||!current||current.length>=800)return;
  const p=point(e),last=current.at(-1);
  if(Math.hypot(p[0]-last[0],p[1]-last[1])>.85){current.push(p);paintPad();}
};
pad.onpointerup=e=>{if(e.pointerId===pen&&current){pad.onpointermove(e);stop();}};
pad.onpointercancel=pad.onlostpointercapture=abort;
$("undo").onclick=()=>{ink.pop();paintPad();};
$("erase").onclick=resetInk;
function draw(){
  abort();phase="draw";result=null;numberSentence();
  $("inkpanel").hidden=false;$("result").hidden=true;$("result").replaceChildren();
  $("empty").innerHTML="<span>+ &nbsp; − &nbsp; × &nbsp; ÷</span>Draw one sign here";
  paintPad();
}
function view(state,html,showInk=false){
  phase=state;$("inkpanel").hidden=true;$("result").hidden=false;
  $("result").innerHTML=(showInk?'<canvas class="snapshot" aria-label="Your mark"></canvas>':'')+html;
  if(showInk)paint($("result").querySelector('canvas'),ink,true);
  $("result").querySelector("button")?.focus({preventScroll:true});
}
function btn(id,name,skin="primary"){return '<button class="'+skin+'" id="'+id+'">'+name+'</button>';}
function chips(label=""){
  return '<div class="chips">'+signs.map((s,i)=>'<button aria-label="'+label+names[i]+'" data-k="'+i+'"><b>'+s+'</b>'+names[i]+'</button>').join('')+'</div>';
}
function linkChoices(f){ document.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>f(Number(b.dataset.k))); }
function type(){
  abort();numberSentence();view("type",'<h3>Choose the missing sign</h3><p>Use the buttons or press +, −, * or /.</p>'+chips()+btn("back","Back to drawing","subtle"));
  linkChoices(k=>grade(k));$("back").onclick=draw;
}
$("keys").onclick=type;$("drawmode").onclick=draw;
$("slash").onclick=()=>{resetInk();ink=[[[-42,64],[-24,36],[-7,8],[15,-25],[38,-62]]];paintPad();};
$("read").onclick=()=>{
  if(current||!ink.length)return;
  result=book.predict(ink);
  if(result.why==="short"){
    view("short","<h3>Try a larger mark</h3><p>A dot alone is too small to read.</p>"+btn("again","Draw again"),true);
    $("again").onclick=()=>{resetInk();draw();};
  }else if(result.k===null) choose();
  else {
    numberSentence(result.k);
    const i=result.k;
    view("read","<h3>Did you mean "+signs[i]+"?</h3><p class='why'>Closest example · "+names[i]+" · "+result.scores[0].sim.toFixed(2)+" similarity</p>"+btn("accept","Yes, check my math")+btn("correct","I meant another sign","subtle")+btn("again","Back to drawing","subtle"),true);
    $("accept").onclick=()=>grade(i);$("correct").onclick=choose;$("again").onclick=draw;
  }
};
function choose(){
  numberSentence();
  const why={tie:"Two signs look too close to call.",distant:"This mark is new to me.",match:"Thanks for correcting the reading."};
  view("choose","<h3>Which sign did you draw?</h3><p>"+why[result.why]+" Your math is still unchecked.</p>"+chips("I drew ")+btn("again","Back to drawing","subtle"),true);
  linkChoices(confirmLabel);$("again").onclick=draw;
}
function confirmLabel(k){
  numberSentence(k);const full=book.custom.length>=32;
  view("label","<h3>Remember this as "+signs[k]+"?</h3><p>"+(full?"Your notebook is full. Remove an example in Model lab to teach another.":"Teach this handwriting style for this session. You can remove it in Model lab.")+"</p>"+(full?"":btn("teach","Teach "+signs[k]+" and check"))+btn("once","Just check this answer","secondary")+btn("back","Choose again","subtle"),true);
  if(!full)$("teach").onclick=()=>{const added=book.teach(ink,k);update();grade(k,added);};
  $("once").onclick=()=>grade(k);$("back").onclick=choose;
}
function grade(k,taught=false){
  const [, , , , ,solution,hint,reason]=stories[page];
  const ok=k===solution,last=page===stories.length-1;numberSentence(k,ok);tries++;
  const learned=taught?'<p class="why">You added an example of '+signs[k]+' for this session.</p>':'';
  if(ok) {
    progress(true);const final=last?'<p>You solved all 8 stories in '+tries+' checks. Reading a mark never counts as a math check.</p>':'';
    view("right",mark("green",last?"Notebook complete":"That works!")+"<h3>"+reason+"</h3><p>"+hint+"</p>"+learned+final+btn("next",last?"Practice again":"Next story  →"));
    $("next").onclick=()=>{page=last?0:page+1;misses=0;if(last)tries=0;fresh();};
  } else {
    misses++;view("wrong",mark("","You chose "+signs[k])+"<h3>Try another operation</h3><p>"+hint+"</p>"+learned+(misses>=2?'<p>Look for the '+names[solution].toLowerCase()+' sign ('+signs[solution]+').</p>':'')+btn("again","Try again")+btn("choose","Use the keyboard","subtle"));
    $("again").onclick=()=>{resetInk();draw();};$("choose").onclick=type;
  }
}
const modal=$("modal");
$("exit").onclick=()=>modal.close();
$("restart").onclick=()=>{
  abort();$("modtitle").textContent="Start over?";
  $("inside").innerHTML='<p>Return to the first story. Your handwriting examples stay here until you remove them or reload.</p>'+btn("restartYes","Restart practice")+btn("cancel","Keep going","subtle");
  modal.showModal();$("cancel").onclick=()=>modal.close();
  $("restartYes").onclick=()=>{page=0;tries=misses=0;modal.close();fresh();};
};
function lab(){
  abort();$("modtitle").textContent="Model lab";
  $("inside").innerHTML='<p>The nearest example wins unless it is too far away or another sign is too close. The model only sees strokes. Confirm the reading to check the math.</p><h3>24 starter examples · '+book.custom.length+' added</h3><div id="list"></div><p class="small">Added marks expire when this page reloads. Remove a mistaken label here.</p><h3>Does teaching one slash help?</h3><p>Test a separate model on 432 simulated drawings before and after adding one slash for division.</p>'+btn("bench","Run synthetic test")+ '<div id="report" role="status"></div>';
  if(!modal.open)modal.showModal();
  book.custom.forEach((e,i)=>{
    const row=document.createElement('div');row.className="example";
    row.innerHTML='<canvas class="snapshot"></canvas><b>'+names[e.k]+' '+signs[e.k]+'</b><button>Remove</button>';
    $("list").append(row);paint(row.firstChild,e.strokes,true);
    row.lastChild.onclick=()=>{book.remove(i);update();if(["read","choose","label"].includes(phase))draw();lab();};
  });
  $("bench").onclick=()=>{
    $("bench").textContent="Running…"; $("bench").disabled=true;
    setTimeout(()=>{
      const q=runBench();
      $("report").innerHTML='<table><thead><tr><th>Sample</th><th>Right</th><th>Wrong</th><th>Asked</th></tr></thead><tbody>'+[
        ["Slash before",q.before.slash],["Slash after",q.after.slash],["After removal",q.removed.slash],["Usual signs¹",q.after.familiar],["Equals signs¹",q.after.unknown]].map(([s,x])=>'<tr><td>'+s+'</td><td>'+x.correct+'</td><td>'+x.wrong+'</td><td>'+x.ask+'</td></tr>').join("")+'</tbody></table><p class="small">¹ After teaching. An equals sign is outside this set, so asking is appropriate. These are generated paths. Real handwriting may differ.</p>';
      $("bench").hidden=true;$("report").scrollIntoView({block:"nearest"});
    },20);
  };
}
$("lab").onclick=$("stats").onclick=lab;
window.onkeydown=e=>{
  if(modal.open||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(phase==="type"){
    const op={"+":0,"-":1,"−":1,"×":2,"*":2,"/":3,"÷":3}[e.key];
    if(Number.isInteger(op)){e.preventDefault();grade(op);}
  }
};
window.addEventListener('resize',()=>{
  abort();paintPad();
  const thumb=$("result").querySelector('canvas');if(thumb)paint(thumb,ink,true);
  document.querySelectorAll(".example canvas").forEach((c,i)=>paint(c,book.custom[i].strokes,true));
});
fresh();
