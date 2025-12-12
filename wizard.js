const SESSION_KEY = "ai_incubator_current_session_v1";

let step = 1;
let stuck = "blank";
let mins = 10;
let mood = "calm";

const stepIndicator = document.getElementById("step-indicator");
const step1 = document.getElementById("step-1");
const step2 = document.getElementById("step-2");
const step3 = document.getElementById("step-3");

const stuckRow = document.getElementById("stuck-row");
const timeRow = document.getElementById("time-row");
const moodRow = document.getElementById("mood-row");

const backBtn = document.getElementById("step-back");
const nextBtn = document.getElementById("step-next");
const projectTitle = document.getElementById("project-title");

function showStep(n){
  step = n;
  stepIndicator.textContent = `Step ${n} of 3`;
  step1.classList.toggle("hidden", n !== 1);
  step2.classList.toggle("hidden", n !== 2);
  step3.classList.toggle("hidden", n !== 3);
  backBtn.disabled = n === 1;
  nextBtn.textContent = n === 3 ? "Start →" : "Next →";
}

function singleSelect(rowEl, attr, setValue, defaultValue){
  rowEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if(!b || !b.dataset[attr]) return;
    if(b.classList.contains("chip-disabled")) return;
    rowEl.querySelectorAll(".chip").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    setValue(b.dataset[attr]);
  });
  const def = rowEl.querySelector(`[data-${attr}="${defaultValue}"]`);
  if(def) def.classList.add("active");
}

singleSelect(stuckRow, "stuck", v => stuck = v, "blank");
singleSelect(timeRow, "mins", v => mins = Number(v), "10");
singleSelect(moodRow, "mood", v => mood = v, "calm");

backBtn.addEventListener("click", () => showStep(Math.max(1, step - 1)));

nextBtn.addEventListener("click", () => {
  if(step < 3){
    showStep(step + 1);
    return;
  }

  const payload = {
    title: (projectTitle.value || "").trim(),
    stuck,
    mins,
    mood,
    startedAt: Date.now()
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(payload));

  // ✅ This is the reliable “Start → incubator page” fix:
  window.location.href = "incubator.html";
});

showStep(1);
