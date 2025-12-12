const SESSION_KEY = "ai_incubator_current_session_v1";
const LIB_KEY = "ai_incubator_library_v1"; // {projects:[], saved:{images:[], palettes:[]}}

const sessionTitleEl = document.getElementById("session-title");
const sessionMetaEl  = document.getElementById("session-meta");
const promptsListEl  = document.getElementById("prompts-list");

const moodstripEl = document.getElementById("moodstrip");
const shuffleImagesBtn = document.getElementById("shuffle-images");

const paletteSwatchesEl = document.getElementById("palette-swatches");
const shufflePaletteBtn = document.getElementById("shuffle-palette");
const savePaletteBtn = document.getElementById("save-palette");

const saveProjectBtn = document.getElementById("save-project");

// 5 directions
const fiveInput = document.getElementById("five-input");
const fiveListEl = document.getElementById("five-list");
const fiveClearBtn = document.getElementById("five-clear");

// work upload
const uploadWorkBtn = document.getElementById("upload-work-btn");
const workFileInput = document.getElementById("work-file-input");
const workGalleryEl = document.getElementById("work-gallery");

// timer
const timerDisplayEl = document.getElementById("timer-display");
const timerButtonEl = document.getElementById("timer-button");

let timerSeconds = 0;
let timerInterval = null;
let timerRunning = false;

// state
let session = null;
let fiveDirections = [];
let workImages = []; // dataUrls (demo)
let currentPalette = [];

// library structure
let library = {
  projects: [],
  saved: { images: [], palettes: [] }
};

function loadLibrary(){
  try{
    const raw = localStorage.getItem(LIB_KEY);
    if(raw) library = JSON.parse(raw);
  }catch(e){}
}
function persistLibrary(){
  localStorage.setItem(LIB_KEY, JSON.stringify(library));
}

function makeId(){
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return String(Date.now() + Math.random());
}

function randomSubset(arr, n){
  const copy=[...arr], out=[];
  while(copy.length && out.length<n){
    out.push(copy.splice(Math.floor(Math.random()*copy.length),1)[0]);
  }
  return out;
}
function randomHex(){
  const r=Math.floor(Math.random()*256).toString(16).padStart(2,"0");
  const g=Math.floor(Math.random()*256).toString(16).padStart(2,"0");
  const b=Math.floor(Math.random()*256).toString(16).padStart(2,"0");
  return `#${r}${g}${b}`.toUpperCase();
}
function formatSeconds(sec){
  const m=Math.floor(sec/60).toString().padStart(2,"0");
  const s=(sec%60).toString().padStart(2,"0");
  return `${m}:${s}`;
}

// prompts
const PROMPTS_BY_STUCK = {
  blank: [
    "Fill a page with only circles and rectangles. No outlines, only solid shapes.",
    "Pick two colors and make a 3-panel mini poster with no text.",
    "Draw your subject as if it were a logo: simplified, thick lines."
  ],
  overload: [
    "Write down 5 directions. Pick ONE for this run. Cross out the rest.",
    "Collage 3 old sketches/screenshots into one layout.",
    "Choose one constraint: only type, only one image, or only one shape repeated."
  ],
  finish: [
    "Highlight only what is working; leave that part alone this run.",
    "Zoom into one tiny area and finish just that.",
    "Make a ‘too simple’ version you could ship today. Then add back one detail."
  ]
};

// images (Unsplash)
const IMAGE_URLS = [
  "https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1526948128573-703ee1aeb6fa?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1526481280695-3c687fd643ed?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1501426026826-31c667bdf23d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1526318472351-c75fcf070305?auto=format&fit=crop&w=900&q=80"
];

function renderMoodstrip(){
  moodstripEl.style.opacity="0";
  const urls = randomSubset(IMAGE_URLS, 10);
  setTimeout(() => {
    moodstripEl.innerHTML="";
    urls.forEach(url => {
      const card=document.createElement("div");
      card.className="moodcard";

      const img=document.createElement("img");
      img.src=url;

      const btn=document.createElement("button");
      btn.className="moodsave";
      btn.type="button";
      btn.textContent = library.saved.images.some(x=>x.url===url) ? "Saved" : "Save";

      btn.addEventListener("click", () => {
        if(library.saved.images.some(x=>x.url===url)) return;
        library.saved.images.unshift({ id: makeId(), url });
        persistLibrary();
        btn.textContent="Saved";
      });

      card.appendChild(img);
      card.appendChild(btn);
      moodstripEl.appendChild(card);
    });
    moodstripEl.style.opacity="1";
  },120);
}

function renderPalette(){
  paletteSwatchesEl.style.opacity="0";
  currentPalette = Array.from({length:5}, () => randomHex());
  setTimeout(() => {
    paletteSwatchesEl.innerHTML="";
    currentPalette.forEach(hex => {
      const sw=document.createElement("div");
      sw.className="palette-swatch";
      const c=document.createElement("div");
      c.className="palette-color";
      c.style.background=hex;
      const m=document.createElement("div");
      m.className="palette-meta";
      m.textContent=hex;
      sw.appendChild(c); sw.appendChild(m);
      paletteSwatchesEl.appendChild(sw);
    });
    paletteSwatchesEl.style.opacity="1";
  },100);
}

savePaletteBtn.addEventListener("click", () => {
  if(!currentPalette.length) return;
  const sig=currentPalette.join(",");
  if(library.saved.palettes.some(p => (p.colors||[]).join(",")===sig)) return;
  library.saved.palettes.unshift({ id: makeId(), colors:[...currentPalette], createdAt: Date.now() });
  persistLibrary();
});

shuffleImagesBtn.addEventListener("click", renderMoodstrip);
shufflePaletteBtn.addEventListener("click", renderPalette);

// 5 directions list
function renderFive(){
  fiveListEl.innerHTML="";
  fiveDirections.forEach((t, i) => {
    const li=document.createElement("li");
    li.className="five-item";
    li.textContent = `${i+1}. ${t}`;
    const x=document.createElement("button");
    x.className="five-remove";
    x.type="button";
    x.textContent="×";
    x.addEventListener("click", () => {
      fiveDirections = fiveDirections.filter((_,idx)=>idx!==i);
      renderFive();
    });
    li.appendChild(x);
    fiveListEl.appendChild(li);
  });
}

fiveInput.addEventListener("keydown", (e) => {
  if(e.key !== "Enter") return;
  e.preventDefault();
  const v=fiveInput.value.trim();
  if(!v) return;
  if(fiveDirections.length>=5) return;
  fiveDirections.push(v);
  fiveInput.value="";
  renderFive();
});
fiveClearBtn.addEventListener("click", () => { fiveDirections=[]; renderFive(); fiveInput.value=""; });

// uploads
function renderWorkGallery(){
  workGalleryEl.innerHTML="";
  workImages.forEach(item => {
    const wrap=document.createElement("div");
    wrap.className="work-thumb";
    const img=document.createElement("img");
    img.src=item.dataUrl;
    const del=document.createElement("button");
    del.className="work-remove";
    del.type="button";
    del.textContent="×";
    del.addEventListener("click", () => {
      workImages = workImages.filter(x=>x.id!==item.id);
      renderWorkGallery();
    });
    wrap.appendChild(img);
    wrap.appendChild(del);
    workGalleryEl.appendChild(wrap);
  });
}

uploadWorkBtn.addEventListener("click", () => workFileInput.click());
workFileInput.addEventListener("change", async (e) => {
  const files = Array.from(e.target.files||[]);
  for(const file of files){
    if(!file.type.startsWith("image/")) continue;
    const dataUrl = await new Promise((res,rej)=>{
      const r=new FileReader();
      r.onload=()=>res(r.result);
      r.onerror=rej;
      r.readAsDataURL(file);
    });
    workImages.unshift({ id: makeId(), dataUrl });
  }
  workFileInput.value="";
  renderWorkGallery();
});

// timer
function resetTimer(){
  timerSeconds = (session?.mins || 10) * 60;
  timerDisplayEl.textContent = formatSeconds(timerSeconds);
  timerButtonEl.textContent = "Start timer";
  timerRunning=false;
  if(timerInterval) clearInterval(timerInterval);
  timerInterval=null;
}
timerButtonEl.addEventListener("click", () => {
  if(!timerRunning){
    timerRunning=true;
    timerButtonEl.textContent="Pause";
    timerInterval=setInterval(() => {
      timerSeconds -= 1;
      if(timerSeconds<=0){
        timerSeconds=0;
        timerDisplayEl.textContent="00:00";
        timerButtonEl.textContent="Done!";
        timerRunning=false;
        clearInterval(timerInterval);
        timerInterval=null;
        return;
      }
      timerDisplayEl.textContent = formatSeconds(timerSeconds);
    },1000);
  }else{
    timerRunning=false;
    timerButtonEl.textContent="Resume";
    clearInterval(timerInterval);
    timerInterval=null;
  }
});

// Save project → goes to library
saveProjectBtn.addEventListener("click", () => {
  const project = {
    id: makeId(),
    title: session?.title || "Untitled session",
    createdAt: Date.now(),
    stuck: session?.stuck || "blank",
    mins: session?.mins || 10,
    mood: session?.mood || "calm",
    fiveDirections: [...fiveDirections],
    palette: [...currentPalette],
    // store ONLY saved inspiration urls at time of save (lightweight)
    savedImagesSnapshot: library.saved.images.slice(0, 12).map(x => x.url),
    // for demo you can store uploads (can get big)
    workUploads: workImages.slice(0, 9).map(x => x.dataUrl)
  };

  library.projects.unshift(project);
  persistLibrary();
  window.location.href = "library.html";
});

// init
function init(){
  loadLibrary();

  try{
    const raw = localStorage.getItem(SESSION_KEY);
    session = raw ? JSON.parse(raw) : null;
  }catch(e){ session=null; }

  if(!session){
    // if someone opens incubator directly
    session = { title:"Art session", stuck:"blank", mins:10, mood:"calm", startedAt: Date.now() };
  }

  sessionTitleEl.textContent = session.title || "Art session";
  sessionMetaEl.textContent = `art / design · ${session.stuck} · ${session.mins} min · mood: ${session.mood}`;

  promptsListEl.innerHTML = "";
  (PROMPTS_BY_STUCK[session.stuck] || PROMPTS_BY_STUCK.blank).forEach(p => {
    const li=document.createElement("li");
    li.textContent=p;
    promptsListEl.appendChild(li);
  });

  renderMoodstrip();
  renderPalette();
  resetTimer();
  renderFive();
  renderWorkGallery();
}
init();
