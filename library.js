const LIB_KEY = "ai_incubator_library_v1";

const projectsEl = document.getElementById("projects");
const savedImagesEl = document.getElementById("saved-images");
const savedPalettesEl = document.getElementById("saved-palettes");
const clearBtn = document.getElementById("clear-library");

let library = { projects: [], saved: { images: [], palettes: [] } };

function load(){
  try{
    const raw = localStorage.getItem(LIB_KEY);
    if(raw) library = JSON.parse(raw);
  }catch(e){}
}
function persist(){
  localStorage.setItem(LIB_KEY, JSON.stringify(library));
}
function fmtDate(ts){
  const d = new Date(ts);
  return d.toLocaleString();
}

function renderProjects(){
  projectsEl.innerHTML = "";
  if(!library.projects.length){
    projectsEl.innerHTML = `<div class="project-card"><div class="project-title">No saved projects yet.</div></div>`;
    return;
  }

  library.projects.forEach(p => {
    const card = document.createElement("div");
    card.className = "project-card";

    const top = document.createElement("div");
    top.className = "project-top";

    const left = document.createElement("div");
    left.innerHTML = `
      <div class="project-title">${p.title || "Untitled session"}</div>
      <div class="project-meta">${p.stuck} · ${p.mins} min · ${p.mood} · ${fmtDate(p.createdAt)}</div>
    `;

    const del = document.createElement("button");
    del.className = "secondary-button small";
    del.type = "button";
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      library.projects = library.projects.filter(x => x.id !== p.id);
      persist();
      renderAll();
    });

    top.appendChild(left);
    top.appendChild(del);

    const actions = document.createElement("div");
    actions.className = "project-actions";

    // show palette (if exists)
    if (p.palette && p.palette.length) {
      const paletteWrap = document.createElement("div");
      paletteWrap.className = "saved-palette-row";
      p.palette.forEach(hex => {
        const chip = document.createElement("div");
        chip.className = "saved-chip";
        chip.style.background = hex;
        paletteWrap.appendChild(chip);
      });
      card.appendChild(top);
      card.appendChild(paletteWrap);
    } else {
      card.appendChild(top);
    }

    // directions
    if (p.fiveDirections && p.fiveDirections.length) {
      const list = document.createElement("div");
      list.style.marginTop = "8px";
      list.style.fontWeight = "800";
      list.innerHTML = p.fiveDirections.map((t,i)=>`${i+1}. ${t}`).join("<br/>");
      card.appendChild(list);
    }

    // mini uploads preview
    if (p.workUploads && p.workUploads.length) {
      const grid = document.createElement("div");
      grid.className = "saved-images";
      grid.style.marginTop = "10px";
      p.workUploads.forEach(dataUrl => {
        const wrap = document.createElement("div");
        wrap.className = "saved-img";
        const img = document.createElement("img");
        img.src = dataUrl;
        wrap.appendChild(img);
        grid.appendChild(wrap);
      });
      card.appendChild(grid);
    }

    projectsEl.appendChild(card);
  });
}

function renderSavedImages(){
  savedImagesEl.innerHTML = "";
  if(!library.saved.images.length){
    savedImagesEl.innerHTML = `<div class="project-card"><div class="project-title">No saved images yet.</div></div>`;
    return;
  }

  library.saved.images.forEach(imgObj => {
    const wrap = document.createElement("div");
    wrap.className = "saved-img";

    const img = document.createElement("img");
    img.src = imgObj.url;

    const del = document.createElement("button");
    del.className = "saved-del";
    del.type = "button";
    del.textContent = "×";
    del.addEventListener("click", () => {
      library.saved.images = library.saved.images.filter(x => x.id !== imgObj.id);
      persist();
      renderAll();
    });

    wrap.appendChild(img);
    wrap.appendChild(del);
    savedImagesEl.appendChild(wrap);
  });
}

function renderSavedPalettes(){
  savedPalettesEl.innerHTML = "";
  if(!library.saved.palettes.length){
    savedPalettesEl.innerHTML = `<div class="project-card"><div class="project-title">No saved palettes yet.</div></div>`;
    return;
  }

  library.saved.palettes.forEach(p => {
    const box = document.createElement("div");
    box.className = "saved-palette";

    const row = document.createElement("div");
    row.className = "saved-palette-row";
    p.colors.forEach(hex => {
      const chip = document.createElement("div");
      chip.className = "saved-chip";
      chip.style.background = hex;
      row.appendChild(chip);
    });

    const actions = document.createElement("div");
    actions.className = "saved-palette-actions";

    const label = document.createElement("div");
    label.className = "saved-small";
    label.textContent = fmtDate(p.createdAt);

    const del = document.createElement("button");
    del.className = "secondary-button small";
    del.type = "button";
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      library.saved.palettes = library.saved.palettes.filter(x => x.id !== p.id);
      persist();
      renderAll();
    });

    actions.appendChild(label);
    actions.appendChild(del);

    box.appendChild(row);
    box.appendChild(actions);
    savedPalettesEl.appendChild(box);
  });
}

function renderAll(){
  renderProjects();
  renderSavedImages();
  renderSavedPalettes();
}

clearBtn.addEventListener("click", () => {
  library = { projects: [], saved: { images: [], palettes: [] } };
  persist();
  renderAll();
});

load();
renderAll();
