const $ = (id) => document.getElementById(id);
const palette = [
  ["#7664d8","#f0edff","⌘"],["#df9565","#fff0e8","◈"],["#54a789","#e8f7f1","⌁"],["#6591d8","#eaf2ff","✧"]
];
const starterCourses = [
  {id:1,name:"Software Engineering",description:"Building reliable software, from idea to delivery.",color:0},
  {id:2,name:"Programming",description:"Practice problem-solving and write better code.",color:1},
  {id:3,name:"Data Structures",description:"Understand how data is organized and used.",color:2}
];
const starterTasks = [
  {id:1,title:"Review this week's lecture notes",course:"Software Engineering",due:dateOffset(2),done:false},
  {id:2,title:"Practice Java programming exercises",course:"Programming",due:dateOffset(4),done:false},
  {id:3,title:"Read the data structures chapter",course:"Data Structures",due:dateOffset(6),done:true}
];
function dateOffset(days){const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
let courses=load("studenthub-courses",starterCourses),tasks=load("studenthub-tasks",starterTasks),filter="all",dialogMode="assignment";
const save=()=>{localStorage.setItem("studenthub-courses",JSON.stringify(courses));localStorage.setItem("studenthub-tasks",JSON.stringify(tasks))};
const escapeHTML=(s)=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function prettyDate(value){if(!value)return "No due date";const d=new Date(value+"T00:00:00");return d.toLocaleDateString(undefined,{month:"short",day:"numeric"})}
function remainingLabel(date){if(!date)return "";const today=new Date();today.setHours(0,0,0,0);const due=new Date(date+"T00:00:00");const diff=Math.round((due-today)/86400000);if(diff<0)return `${Math.abs(diff)} day${diff===-1?"":"s"} overdue`;if(diff===0)return "Due today";if(diff===1)return "Due tomorrow";return `Due in ${diff} days`}
function taskHTML(t){return `<div class="task-row"><input class="task-check" type="checkbox" aria-label="Mark ${escapeHTML(t.title)} complete" data-task="${t.id}" ${t.done?"checked":""}><div class="task-info"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.course)}</small></div><span class="due ${!t.done&&t.due<dateOffset(0)?"overdue":""}">${t.done?"Completed":prettyDate(t.due)}</span></div>`}
function courseHTML(c){const p=palette[c.color%palette.length];return `<article class="course-card" style="--course-color:${p[0]};--course-soft:${p[1]}"><div class="course-symbol">${p[2]}</div><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(c.description||"Keep your learning organized.")}</p><div class="course-meta">${tasks.filter(t=>t.course===c.name).length} assignments</div></article>`}
function render(){
 const pending=tasks.filter(t=>!t.done).length,done=tasks.length-pending,rate=tasks.length?Math.round(done/tasks.length*100):0;
 $("courseStat").textContent=courses.length;$("pendingStat").textContent=pending;$("completedStat").textContent=done;$("rateStat").textContent=rate+"%";$("assignmentCount").textContent=pending;
 $("focusPercent").textContent=rate+"%";$("focusRing").style.background=`conic-gradient(var(--purple) ${rate*3.6}deg,#efedf7 0deg)`;$("focusCaption").textContent=tasks.length?`${done} of ${tasks.length} tasks completed. Keep going!`:"Add your first task to get started.";
 const upcoming=tasks.filter(t=>!t.done).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4);
 $("upcomingList").innerHTML=upcoming.length?upcoming.map(taskHTML).join(""):'<div class="empty-state">You’re all caught up. Add a task when you’re ready.</div>';
 $("coursePreview").innerHTML=courses.slice(0,3).map(courseHTML).join("")||'<div class="empty-state">No courses yet. Add your first course.</div>';
 $("allCourses").innerHTML=courses.map(courseHTML).join("")||'<div class="empty-state">No courses yet. Add your first course.</div>';
 const visible=tasks.filter(t=>filter==="all"||(filter==="pending"?!t.done:t.done)).sort((a,b)=>a.due.localeCompare(b.due));
 $("allTasks").innerHTML=visible.length?visible.map(taskHTML).join(""):'<div class="empty-state">Nothing here yet.</div>';
 $("taskSummary").textContent=`${tasks.length} total · ${pending} pending`;
}
function showToast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function openDialog(mode){dialogMode=mode;$("assignmentFields").hidden=mode!=="assignment";$("courseFields").hidden=mode!=="course";$("dialogTitle").textContent=mode==="course"?"Add a course":"Add assignment";$("dialogEyebrow").textContent=mode==="course"?"NEW COURSE":"NEW ASSIGNMENT";$("formError").textContent="";$("itemForm").reset();$("itemDialog").showModal()}
function navigate(view){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));$(view+"View").classList.add("active-page");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("pageName").textContent=({dashboard:"Dashboard",courses:"My courses",assignments:"Assignments",timetable:"Study planner"})[view];$("sidebar").classList.remove("open")}
function saveForm(e){e.preventDefault();if(dialogMode==="assignment"){const title=$("taskTitle").value.trim(),course=$("taskCourse").value.trim(),due=$("taskDue").value;if(!title||!course||!due){$("formError").textContent="Please complete all fields.";return}tasks.push({id:Date.now(),title,course,due,done:false});showToast("Assignment added successfully.")}else{const name=$("courseName").value.trim(),description=$("courseDescription").value.trim();if(!name){$("formError").textContent="Please enter a course name.";return}if(courses.some(c=>c.name.toLowerCase()===name.toLowerCase())){$("formError").textContent="That course already exists.";return}courses.push({id:Date.now(),name,description,color:courses.length%palette.length});showToast("Course added successfully.")}save();render();$("itemDialog").close()}
document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-view]");if(nav)navigate(nav.dataset.view);
 const go=e.target.closest("[data-go]");if(go)navigate(go.dataset.go);
 const check=e.target.closest("[data-task]");if(check){const t=tasks.find(x=>x.id===Number(check.dataset.task));if(t){t.done=check.checked;save();render();showToast(t.done?"Task completed.":"Task marked pending.")}}
 const f=e.target.closest("[data-filter]");if(f){filter=f.dataset.filter;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===f));render()}
});
$("addAssignment").onclick=$("quickAdd").onclick=()=>openDialog("assignment");$("addCourse").onclick=()=>openDialog("course");$("itemForm").addEventListener("submit",saveForm);
$("themeToggle").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("studenthub-dark",document.body.classList.contains("dark"))};
if(load("studenthub-dark",false))document.body.classList.add("dark");
$("menuToggle").onclick=()=>$("sidebar").classList.toggle("open");
$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
$("weekGrid").innerHTML=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i)=>`<div class="day-column"><h3>${day}</h3>${i<5?`<div class="study-block">${["Review lecture notes","Practice coding","Work on assignments","Read course material","Weekly recap"][i]}<small>${["9:00 AM","11:00 AM","2:00 PM","10:00 AM","4:00 PM"][i]}</small></div>`:i===5?'<div class="study-block">Catch up or revise<small>Flexible</small></div>':'<div class="study-block">Rest & reset<small>Take a break</small></div>'}</div>`).join("");
render();
