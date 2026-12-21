let slides=["Facebook Account Name"];
let current=0;
let stream=null;
let deferredPrompt=null;
let captionsOn=false;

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
    alert("Tap browser menu ⋮ then Add to Home screen / Install app");
  }
};
if(window.matchMedia("(display-mode: standalone)").matches){
  openApp();
}
function openApp(){
  document.getElementById("website").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
}
function showModule(name){
  alert(name+" module selected");
  if(name==="slides") createSlide();
  if(name==="cameras") startCam();
}
function scanAgain(){
  alert("Scanning... Cameras appear automatically in join order.");
}
function doneSetup(){
  document.getElementById("waiting").classList.add("hidden");
  document.getElementById("canvas").classList.remove("hidden");
}
function createSlide(){
  doneSetup();
  document.getElementById("words").focus();
  document.getElementById("slideText").innerHTML="<h2>Create Slide</h2><p>Type song words below, use --- for next slide</p>";
}
function makeSlides(){
  const text=document.getElementById("words").value.trim();
  if(!text){alert("Type song words first");return;}
  slides=text.split("---").map(s=>s.trim()).filter(Boolean);
  current=0;
  showSlide();
}
function showSlide(){
  doneSetup();
  document.getElementById("slideText").innerHTML="<h2>"+slides[current].replace(/\n/g,"<br>")+"</h2><p>Slide "+(current+1)+" of "+slides.length+"</p>";
}
function moveSlide(step){
  current=Math.max(0,Math.min(slides.length-1,current+step));
  showSlide();
}
function showLower(){
  const box=document.getElementById("lowerThird");
  box.textContent=document.getElementById("lowerText").value;
  box.style.display="block";
}
function showVerse(){
  doneSetup();
  document.getElementById("slideText").innerHTML="<h2>"+document.getElementById("verseText").value+"</h2><p>"+document.getElementById("verseRef").value+"</p>";
}
async function startCam(){
  doneSetup();
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    document.getElementById("camVideo").srcObject=stream;
    document.getElementById("slideText").innerHTML="<h2>CAMERA 1 LIVE</h2><p>Connected • 1920 x 1080</p>";
  }catch(e){
    alert("Allow camera permission");
  }
}
function goLive(){
  const btn=document.getElementById("liveBtn");
  btn.textContent="🔴 LIVE NOW";
  alert("Board is LIVE ready. Real Facebook/YouTube streaming server is next step on Render.");
}
function toggleCaptions(){
  captionsOn=!captionsOn;
  const cap=document.getElementById("caption");
  cap.style.display=captionsOn?"block":"none";
  cap.textContent="Live Captions ON • EN";
}
function addComment(){
  const input=document.getElementById("commentInput");
  if(!input.value.trim())return;
  document.getElementById("comments").innerHTML+="<p><b>You</b> "+input.value+"</p>";
  input.value="";
}
