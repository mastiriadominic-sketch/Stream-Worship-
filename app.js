let slides=["Welcome to Worship"];
let current=0;
let stream=null;
const preview=document.getElementById("preview");
const program=document.getElementById("program");

function setPreview(text){
  preview.textContent=text;
  document.getElementById("count").textContent="Slide "+(current+1)+" of "+slides.length;
}
function makeSlides(){
  const text=document.getElementById("words").value.trim();
  if(!text){alert("Type song words first");return;}
  slides=text.split("---").map(s=>s.trim()).filter(Boolean);
  current=0;
  preview.className="screen welcome";
  setPreview(slides[current]);
}
function moveSlide(step){
  current=Math.max(0,Math.min(slides.length-1,current+step));
  setPreview(slides[current]);
}
function take(){
  const lower=document.getElementById("lowerThird");
  program.textContent=preview.textContent;
  program.className=preview.className;
  program.appendChild(lower);
}
function scene(text,name){
  preview.className="screen "+name;
  preview.textContent=text;
}
function showLower(){
  const box=document.getElementById("lowerThird");
  box.textContent=document.getElementById("lowerText").value;
  box.style.display="block";
}
function hideLower(){
  document.getElementById("lowerThird").style.display="none";
}
function showVerse(){
  const verse=document.getElementById("verseText").value;
  const ref=document.getElementById("verseRef").value;
  preview.className="screen prayer";
  preview.textContent=verse+"\n\n"+ref;
}
function fullscreenProgram(){
  program.requestFullscreen();
}
async function startCam(){
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    document.getElementById("cam").srcObject=stream;
    document.getElementById("camStatus").textContent="Camera connected";
  }catch(e){
    alert("Allow camera permission");
  }
}
function stopCam(){
  if(stream){stream.getTracks().forEach(t=>t.stop());}
  document.getElementById("cam").srcObject=null;
  document.getElementById("camStatus").textContent="Camera stopped";
}
function goLive(){
  document.getElementById("liveStatus").textContent="Board ready. Real streaming server is next after deploy test.";
}
