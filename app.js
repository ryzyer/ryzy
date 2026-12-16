const targets = [18.92, 25.95, 28.32, 36.95, 36.95, 29.3, 9.2, 24.3, 24.3, 30.4, 30.4, 39, 39, 25.4, 25.4, 46.6, 35.9, 22.1, 45.8, 45.2, 39.9, 39.9, 39.9, 26.55, 10.76, 13.44, 13.4, 20.6, 20.4, 40, 40, 40, 46.67, 46.67, 46.66, 31.6, 31.6, 86.67, 86.67, 86.66];
const STORAGE_KEY = "ryzyer-tp-checklist-v1";
const daysEl = document.getElementById("days");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const earnedText = document.getElementById("earnedText");
let state = loadState();

function loadState(){
  try{
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {days: Array.from({length:40}, (_,i) => ({
      done: !!parsed.days?.[i]?.done,
      note1: parsed.days?.[i]?.note1 || "",
      note2: parsed.days?.[i]?.note2 || ""
    }))};
  }catch(e){ return {days:Array.from({length:40},()=>({done:false,note1:"",note2:""}))}; }
}
function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); updateSummary(); }
function money(n){return "$"+Number(n).toFixed(2);}
function render(){
  daysEl.innerHTML = "";
  const orderedIndexes = targets.map((_,i)=>i).sort((a,b)=>
    Number(state.days[a].done) - Number(state.days[b].done) || a-b
  );
  orderedIndexes.forEach(i=>{
    const amount = targets[i];
    const data=state.days[i];
    const card=document.createElement("article");
    card.className="day"+(data.done?" done":"");
    card.innerHTML=`
      <div class="day-main">
        <div class="day-number">${i+1}</div>
        <div class="day-info">
          <div class="day-label">روز ${i+1} · هدف TP</div>
          <div class="amount">${money(amount)}</div>
        </div>
        <label class="check-wrap" aria-label="تکمیل روز ${i+1}">
          <input type="checkbox" ${data.done?"checked":""} aria-label="تکمیل روز ${i+1}">
        </label>
      </div>
      <div class="notes">
        <input type="text" maxlength="180" placeholder="یادداشت اول..." aria-label="یادداشت اول روز ${i+1}">
        <input type="text" maxlength="180" placeholder="یادداشت دوم..." aria-label="یادداشت دوم روز ${i+1}">
      </div>`;
    const checkbox=card.querySelector('input[type="checkbox"]');
    const notes=card.querySelectorAll('.notes input');
    checkbox.addEventListener("change",()=>{
      data.done=checkbox.checked;
      saveState();
      render();
    });
    notes[0].value=data.note1; notes[1].value=data.note2;
    notes[0].addEventListener("input",()=>{data.note1=notes[0].value;saveState();});
    notes[1].addEventListener("input",()=>{data.note2=notes[1].value;saveState();});
    daysEl.appendChild(card);
  });
  updateSummary();
}
function updateSummary(){
  const count=state.days.filter(d=>d.done).length;
  const earned=state.days.reduce((sum,d,i)=>sum+(d.done?targets[i]:0),0);
  progressText.textContent=`${count} از ۴۰ روز`;
  progressBar.style.width=(count/40*100)+"%";
  earnedText.textContent=money(earned);
}
function downloadBackup(){
  const payload={app:"RYZYER TP Checklist",version:1,exportedAt:new Date().toISOString(),state};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");
  a.href=url;a.download="ryzyer-backup.json";a.click();URL.revokeObjectURL(url);
}
document.getElementById("backupBtn").addEventListener("click",downloadBackup);
document.getElementById("restoreBtn").addEventListener("click",()=>document.getElementById("restoreInput").click());
document.getElementById("restoreInput").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    const incoming=data.state?.days;
    if(!Array.isArray(incoming)||incoming.length!==40)throw new Error("invalid");
    state.days=incoming.map(d=>({done:!!d.done,note1:String(d.note1||""),note2:String(d.note2||"")}));
    saveState();render();alert("پشتیبان با موفقیت بازیابی شد.");
  }catch(err){alert("فایل پشتیبان معتبر نیست.");}
  e.target.value="";
});
document.getElementById("resetBtn").addEventListener("click",()=>{
  if(confirm("همه تیک‌ها و یادداشت‌ها پاک شوند؟ قبل از ادامه، در صورت نیاز پشتیبان بگیر.")){
    state={days:Array.from({length:40},()=>({done:false,note1:"",note2:""}))};saveState();render();
  }
});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
render();
