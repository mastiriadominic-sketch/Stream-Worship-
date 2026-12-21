let slides=[];
let current=0;
let stream=null;
let recorder=null;
let chunks=[];
let live=false;
let liveSeconds=0;
let recordSeconds=0;
let deferredPrompt=null;

window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();
  deferredPrompt=e;
});
document.getElementById("installBtn").onclick=async()=>{
  if(deferredPrompt){
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt=null;
  }else{
    openApp();
  }
};
if(window.matchMedia("(display-mode: standalone)").matches) openApp();

function openApp(){
  document.getElementById("website").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  loadAccounts();
}
function setAll(cls,text){
  document.querySelectorAll("."+cls).forEach(e=>e.textContent=text);
}
function saveFacebook(){
  const fb=document.getElementById("fbName").value.trim();
  const church=document.getElementById("churchInput").value.trim()||fb;
  const service=document.getElementById("serviceInput").value.trim();
  if(fb){
    document.getElementById("fbNameShow").textContent=fb;
    document.getElementById("adminName").textContent=fb;
    localStorage.setItem("fbName",fb);
  }
  if(church){
    setAll("churchName",church);
    localStorage.setItem("churchName",church);
    showWelcome(church);
  }
  if(service){
    setAll("serviceName",service);
    localStorage.setItem("serviceName",service);
  }
}
function saveWhatsApp(){
  const wa=document.getElementById("waName").value.trim();
  if(!wa)return;
  document.getElementById("waNameShow").textContent=wa;
  localStorage.setItem("waName",wa);
}
function loadAccounts(){
  const fb=localStorage.getItem("fbName");
  const wa=localStorage.getItem("waName");
  const church=localStorage.getItem("churchName");
  const service=localStorage.getItem("serviceName");
  if(fb){document.getElementById("fbNameShow").textContent=fb;document.getElementById("adminName").textContent=fb;document.getElementById("fbName").value=fb;}
  if(wa){document.getElementById("waNameShow").textContent=wa;document.getElementById("waName").value=wa;}
  if(church){setAll("churchName",church);document.getElementById("churchInput").value=church;showWelcome(church);}
  if(service){setAll("serviceName",service);document.getElementById("serviceInput").value=service;}
}
function showWelcome(church){
  document.getElementById("noCam").style.display="none";
  document.getElementById("slideText").innerHTML="<h2>Welcome to "+church+"</h2><p>"+(localStorage.getItem("serviceName")||"Sunday Service")+"</p>";
}
function selectSource(name,el){
  document.querySelectorAll(".source").forEach(s=>s.classList.remove("active"));
  el.classList.add("active");
  document.getElementById("programName").textContent=name;
  document.getElementById("programFootName").textContent=name;
  document.getElementById("nextScene").textContent="Next: "+name;
  if(name.includes("CAM")) startCam();
}
async function startCam(){
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    document.getElementById("camVideo").srcObject=stream;
    document.getElementById("noCam").style.display="none";
    document.getElementById("slideText").innerHTML="";
    document.getElementById("ndiStatus").textContent="Camera Connected";
  }catch(e){
    document.getElementById("ndiStatus").textContent="Camera permission needed";
  }
}
function addSource(){alert("Add Source: Camera, Lyrics, Bible, Image, Video coming in Sources section");}
function deviceSetup(){alert("Device Setup: HDMI / NDI / RTMP bridge setup coming");}
function showPanel(name){alert(name+" section coming next");}
function showLyrics(){
  document.getElementById("noCam").style.display="none";
  document.getElementById("slideText").innerHTML="<h2>Amazing Grace</h2><p>How sweet the sound<br>That saved a wretch like me</p>";
}
function makeSlides(){
  const text=document.getElementById("words").value.trim();
  if(!text){alert("Type song words first");return;}
  slides=text.split("---").map(s=>s.trim()).filter(Boolean);
  current=0;showSlide();
}
function showSlide(){
  document.getElementById("noCam").style.display="none";
  document.getElementById("slideText").innerHTML="<h2>"+slides[current].replace(/\n/g,"<br>")+"</h2><p>Slide "+(current+1)+" of "+slides.length+"</p>";
}
function moveSlide(step){
  if(!slides.length)return;
  current=Math.max(0,Math.min(slides.length-1,current+step));
  showSlide();
}
function showVerse(){
  document.getElementById("noCam").style.display="none";
  document.getElementById("slideText").innerHTML="<h2>"+document.getElementById("verseText").value+"</h2><p>"+document.getElementById("verseRef").value+"</p>";
}
function showLower(){
  const box=document.getElementById("lowerThird");
  box.textContent=document.getElementById("lowerText").value;
  box.style.display="block";
}
function hideLower(){document.getElementById("lowerThird").style.display="none";}
function toggleCaptions(){
  const c=document.getElementById("caption");
  c.style.display=c.style.display==="none"?"block":"none";
}
function setTransition(name){
  document.getElementById("nextScene").textContent="Transition: "+name;
  const p=document.getElementById("program");
  p.style.transition="opacity .5s";
  p.style.opacity=.3;
  setTimeout(()=>p.style.opacity=1,500);
}
function setFilter(f){document.getElementById("camVideo").style.filter=f;}
function setEffect(name){
  document.getElementById("slideText").innerHTML+="<p>✦ "+name+" ✦</p>";
}
function addComment(){
  const i=document.getElementById("commentInput");
  if(!i.value.trim())return;
  const name=localStorage.getItem("fbName")||"You";
  document.getElementById("comments").innerHTML+="<p><b>"+name+"</b> "+i.value+"</p>";
  i.value="";
}
function format(s){
  return String(Math.floor(s/3600)).padStart(2,"0")+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
}
setInterval(()=>{
  document.getElementById("clock").textContent=format(++liveSeconds);
  if(live)document.getElementById("liveTime").textContent="ON AIR "+format(liveSeconds);
  if(recorder&&recorder.state==="recording")document.getElementById("recordTime").textContent=format(++recordSeconds)+" • MP4";
},1000);
function goLive(){
  live=!live;
  document.getElementById("liveBtn").firstChild.textContent=live?"🔴 LIVE NOW":"((•)) GO LIVE";
  document.getElementById("liveBadge").textContent=live?"● LIVE NOW":"● READY";
}
function record(){
  if(recorder&&recorder.state==="recording"){recorder.stop();return;}
  if(!stream){alert("Connect camera first");return;}
  chunks=[];recordSeconds=0;
  recorder=new MediaRecorder(stream);
  recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.onstop=()=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob(chunks,{type:"video/webm"}));
    a.download="stream-worship.webm";a.click();
  };
  recorder.start();
}
loadAccounts();
