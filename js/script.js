(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const STORAGE_ENTRIES = "bmi:entries", STORAGE_UNITS = "bmi:units";
  let units = localStorage.getItem(STORAGE_UNITS) || "metric";
  let lastResult = null;
  let entries = loadEntries();

  function loadEntries(){ try { const v=JSON.parse(localStorage.getItem(STORAGE_ENTRIES)||"[]"); return Array.isArray(v)?v:[]; } catch { return []; } }
  function persist(){ localStorage.setItem(STORAGE_ENTRIES,JSON.stringify(entries)); }
  function round(n,d=1){return Number(n.toFixed(d));}
  function calcBMI(heightCm,weightKg){if(!(heightCm>0))return null;return +(weightKg/Math.pow(heightCm/100,2)).toFixed(1);}
  function categoryFor(bmi){
    if(bmi<18.5)return {label:"Underweight",colour:"#3b82f6",min:0,max:18.5};
    if(bmi<25)return {label:"Normal",colour:"#22c55e",min:18.5,max:25};
    if(bmi<30)return {label:"Overweight",colour:"#f59e0b",min:25,max:30};
    if(bmi<35)return {label:"Obesity Class I",colour:"#ef4444",min:30,max:35};
    if(bmi<40)return {label:"Obesity Class II",colour:"#ef4444",min:35,max:40};
    return {label:"Obesity Class III",colour:"#ef4444",min:40,max:42};
  }
  function healthyRange(h){return {min:round(18.5*(h/100)**2),max:round(24.9*(h/100)**2)};}
  function devine(h,sex){const inches=h/2.54;return sex==="female"?45.5+2.3*(inches-60):50+2.3*(inches-60);}
  function navyBodyFat({waistCm,neckCm,hipCm,heightCm,sex}){
    if(sex==="male")return 495/(1.0324-0.19077*Math.log10(waistCm-neckCm)+0.15456*Math.log10(heightCm))-450;
    return 495/(1.29579-0.35004*Math.log10(waistCm+hipCm-neckCm)+0.22100*Math.log10(heightCm))-450;
  }
  function setUnits(next){
    if(next===units)return;
    const h=readHeightCm(),w=readWeightKg();
    units=next;localStorage.setItem(STORAGE_UNITS,units);
    document.querySelectorAll(".unit-btn").forEach(b=>b.classList.toggle("active",b.dataset.unit===units));
    $("height-label").innerHTML=units==="metric"?'Height <span>cm</span>':'Height <span>feet + inches</span>';
    $("weight-label").innerHTML=units==="metric"?'Weight <span>kg</span>':'Weight <span>lb</span>';
    $("height").parentElement.classList.toggle("hidden",units!=="metric");
    document.querySelector(".height-imperial").classList.toggle("hidden",units!=="imperial");
    if(h){$("height").value=round(h,1);const totalIn=h/2.54;$("feet").value=Math.floor(totalIn/12);$("inches").value=round(totalIn%12,1);}
    if(w)$("weight").value=round(units==="metric"?w:w/0.45359237,1);
  }
  function readHeightCm(){
    if(units==="metric")return Number($("height").value)||0;
    const ft=Number($("feet").value)||0,inch=Number($("inches").value)||0;
    return (ft*12+inch)*2.54;
  }
  function readWeightKg(){const v=Number($("weight").value)||0;return units==="metric"?v:v*0.45359237;}
  function error(msg){$("form-error").textContent=msg;}
  function gauge(bmi,colour){
    const min=12,max=42,clamped=Math.max(min,Math.min(max,bmi)),angle=-180+(clamped-min)/(max-min)*180;
    const rad=angle*Math.PI/180, x=180+135*Math.cos(rad),y=170+135*Math.sin(rad);
    $("gauge-marker").setAttribute("x2",x);$("gauge-marker").setAttribute("y2",y);
    const circumference=Math.PI*145, fraction=(clamped-min)/(max-min);
    $("gauge-progress").style.stroke=colour;
    $("gauge-progress").style.strokeDasharray=`${circumference*fraction} ${circumference}`;
  }
  function calculate(e){
    e.preventDefault();error("");
    const h=readHeightCm(),w=readWeightKg(),age=Number($("age").value)||null,sex=$("sex").value;
    if(units==="metric"&&(!Number.isFinite(h)||h<50||h>250)){error("Enter a height between 50 and 250 cm.");return;}
    if(units==="imperial"&&(!h||h<50||h>250)){error("Enter a valid height between approximately 1 ft 8 in and 8 ft 2 in.");return;}
    if(!Number.isFinite(w)||w<10||w>300){error(units==="metric"?"Enter a weight between 10 and 300 kg.":"Enter a weight between 22 and 661 lb.");return;}
    if(age&& (age<1||age>120)){error("Enter an age between 1 and 120, or leave it blank.");return;}
    const bmi=calcBMI(h,w),adult=age===null||age>=18,cat=categoryFor(bmi);
    const waist=Number($("waist").value)||null,neck=Number($("neck").value)||null,hip=Number($("hip").value)||null;
    let bf=null,bfHint="Add waist and neck measurements";
    if(adult&&sex&&waist&&neck&&h>0&&waist>neck&&(sex==="male"||(hip&&waist+hip>neck))){
      const v=navyBodyFat({waistCm:waist,neckCm:neck,hipCm:hip,heightCm:h,sex});
      if(Number.isFinite(v)&&v>=0&&v<=75){bf=round(v);bfHint="Navy method estimate";}
    } else if(sex==="female") bfHint="Add waist, neck and hip measurements";
    const result={heightCm:round(h,2),weightKg:round(w,2),bmi,category:adult?cat.label:"Not classified",bodyFat:bf,note:"",adult,age,sex};
    lastResult=result;renderResult(result,bfHint);
  }
  function renderResult(r,bfHint){
    $("empty-state").classList.add("hidden");$("result-content").classList.remove("hidden");$("result-status").textContent="CALCULATED";
    $("bmi-value").textContent=r.bmi.toFixed(1);
    const pill=$("category-pill");
    if(r.adult){const c=categoryFor(r.bmi);pill.textContent=c.label;pill.style.color=c.colour;pill.style.background=c.colour+"18";gauge(r.bmi,c.colour);$("result-explanation").textContent=explanation(r.bmi,c.label);}
    else {pill.textContent="Under 18";pill.style.color="#6658e8";pill.style.background="#f0efff";gauge(r.bmi,"#8175ff");$("result-explanation").textContent="Adult BMI categories should not be used for people under 18. BMI for children and teenagers is interpreted using age- and sex-specific growth charts. This app does not provide that assessment.";}
    if(r.adult){
      const range=healthyRange(r.heightCm);
      $("healthy-range").textContent=`${range.min}–${range.max} kg`;
      $("devine-value").textContent=r.sex?`${round(devine(r.heightCm,r.sex))} kg`:"Add sex";
      $("bodyfat-value").textContent=r.bodyFat===null?"—":`${r.bodyFat}%`;
      $("bodyfat-note").textContent=r.bodyFat===null?bfHint:"Navy method estimate";
    }else{
      $("healthy-range").textContent="Not shown";$("devine-value").textContent="Not shown";$("bodyfat-value").textContent="Not shown";$("bodyfat-note").textContent="Adult estimates only";
    }
    $("save-entry").disabled=false;
  }
  function explanation(bmi,label){
    if(label==="Underweight")return "This value falls below the adult reference range. BMI alone cannot explain why; it is not a diagnosis.";
    if(label==="Normal")return "This value falls within the commonly used adult reference range. BMI is only one screening measure and cannot describe overall health.";
    if(label==="Overweight")return "This value falls in the adult overweight screening category. BMI is not a diagnosis and should be interpreted with other health information.";
    return "This value falls in an adult obesity screening category. BMI alone cannot determine an individual's health or body composition.";
  }
  function save(){
    if(!lastResult)return;
    const r={...lastResult,id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),date:new Date().toISOString().slice(0,10)};
    entries.push(r);persist();$("save-entry").disabled=true;$("save-entry").textContent="✓ Saved to history";renderHistory();
  }
  function renderHistory(){
    const list=$("history-list");$("entry-count").textContent=`${entries.length} ${entries.length===1?"ENTRY":"ENTRIES"}`;
    if(!entries.length){list.innerHTML='<p class="empty-chart">No saved entries yet.</p>';$("chart-empty").classList.remove("hidden");$("history-chart").classList.add("hidden");$("trend-delta").textContent="No data yet";return;}
    list.innerHTML=[...entries].reverse().map(r=>`<div class="history-item"><div><strong>${r.bmi.toFixed(1)}</strong><small>${r.category}</small></div><div>${escapeHtml(r.date)}<small>${r.heightCm} cm</small></div><div>${r.weightKg} kg<small>${r.adult?"Adult reference":"Not classified"}</small></div><button class="delete-btn" data-delete="${r.id}" aria-label="Delete entry">×</button></div>`).join("");
    list.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{entries=entries.filter(x=>x.id!==b.dataset.delete);persist();renderHistory();}));
    const sorted=[...entries].sort((a,b)=>a.date.localeCompare(b.date));
    if(sorted.length>=2){const delta=round(sorted.at(-1).bmi-sorted.at(-2).bmi);$("trend-delta").textContent=`${delta>0?"+":""}${delta.toFixed(1)} since previous`;drawChart(sorted);}
    else {$("trend-delta").textContent="One entry saved";$("chart-empty").classList.remove("hidden");$("history-chart").classList.add("hidden");}
  }
  function drawChart(data){
    $("chart-empty").classList.add("hidden");const svg=$("history-chart");svg.classList.remove("hidden");
    const vals=data.map(x=>x.bmi),lo=Math.min(...vals)-1,hi=Math.max(...vals)+1;
    const x=i=>45+i*(610/Math.max(1,data.length-1)),y=v=>190-(v-lo)/(hi-lo)*150;
    const pts=data.map((d,i)=>`${x(i)},${y(d.bmi)}`).join(" ");
    svg.innerHTML=`<line x1="40" y1="190" x2="665" y2="190" stroke="#e8ebf1"/><line x1="40" y1="40" x2="40" y2="190" stroke="#e8ebf1"/><polyline points="${pts}" fill="none" stroke="#7669ed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${data.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.bmi)}" r="5" fill="#7669ed"/><text x="${x(i)}" y="${y(d.bmi)-12}" text-anchor="middle" font-size="10" fill="#4d5870">${d.bmi.toFixed(1)}</text>`).join("")}<text x="45" y="215" font-size="9" fill="#929bad">${data[0].date}</text><text x="655" y="215" text-anchor="end" font-size="9" fill="#929bad">${data.at(-1).date}</text>`;
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function showPage(name){
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));
    $(name+"-page").classList.add("active-page");
    document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
    $("page-title").textContent=name==="calculator"?"BMI Calculator":name==="history"?"Measurement History":"About BMI";
    if(name==="history")renderHistory();
  }
  document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
  document.querySelectorAll(".unit-btn").forEach(b=>b.addEventListener("click",()=>setUnits(b.dataset.unit)));
  $("bmi-form").addEventListener("submit",calculate);$("save-entry").addEventListener("click",save);
  $("clear-history").addEventListener("click",()=>{if(entries.length&&confirm("Delete all saved entries from this browser?")){entries=[];persist();renderHistory();}});
  setUnits(units);renderHistory();
  // Keep conversion accurate: canonical values are converted from the current visible fields each time.
})();
