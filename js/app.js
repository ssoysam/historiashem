const screens = {
  cover: document.getElementById("cover"),
  home: document.getElementById("home"),
  chapter: document.getElementById("chapter"),
  chapter2: document.getElementById("chapter2"),
  chapter3: document.getElementById("chapter3"),
  chapter4: document.getElementById("chapter4"),
  chapter5: document.getElementById("chapter5"),
  chapter6: document.getElementById("chapter6"),
  roulette: document.getElementById("roulette"),
};

const enterBtn = document.getElementById("enterBtn");
const openChapterOne = document.getElementById("openChapterOne");
const openChapterTwo = document.getElementById("openChapterTwo");
const openChapterThree = document.getElementById("openChapterThree");
const openChapterFour = document.getElementById("openChapterFour");
const openChapterFive = document.getElementById("openChapterFive");
const openChapterSix = document.getElementById("openChapterSix");
const openRouletteBtn = document.getElementById("openRouletteBtn");
const openPuntoCiegoBtn = document.getElementById("openPuntoCiegoBtn");
const backHomeFromChapter = document.getElementById("backHomeFromChapter");
const backHomeFromChapterTwo = document.getElementById("backHomeFromChapterTwo");
const backHomeFromChapterThree = document.getElementById("backHomeFromChapterThree");
const backHomeFromChapterFour = document.getElementById("backHomeFromChapterFour");
const backHomeFromRoulette = document.getElementById("backHomeFromRoulette");

const nextPageBtn = document.getElementById("nextPageBtn");
const prevPageBtn = document.getElementById("prevPageBtn");
const pageOne = document.getElementById("pageOne");
const pageTwo = document.getElementById("pageTwo");

let transitionInProgress = false;

const libraryTabs = Array.from(document.querySelectorAll("[data-library-tab]"));
const libraryPanels = Array.from(document.querySelectorAll(".library-panel"));

function activateLibraryPanel(panelId) {
  libraryTabs.forEach((tab) => {
    const active = tab.dataset.libraryTab === panelId;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.tabIndex = active ? 0 : -1;
  });

  libraryPanels.forEach((panel) => {
    const active = panel.id === panelId;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
}

libraryTabs.forEach((tab) => {
  tab.addEventListener("click", () => activateLibraryPanel(tab.dataset.libraryTab));
  tab.addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? libraryTabs[0] : e.key === "End" ? libraryTabs[libraryTabs.length - 1] : libraryTabs[(libraryTabs.indexOf(tab) + 1) % libraryTabs.length];
    activateLibraryPanel(next.dataset.libraryTab); next.focus();
  });
});


function goToScreen(current, next) {
  if (!current || !next || current === next || transitionInProgress) return;

  transitionInProgress = true;
  current.style.opacity = "0";

  window.setTimeout(() => {
    current.classList.remove("active");
    current.style.opacity = "";
    next.classList.add("active");

    if (next === screens.chapter2) {
      next.scrollTop = 0;
      next.dispatchEvent(new Event("scroll"));
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    if (next === screens.roulette && typeof drawWheel === "function") {
      drawWheel();
    }

    transitionInProgress = false;
  }, 650);
}

enterBtn?.addEventListener("click", () => goToScreen(screens.cover, screens.home));

openChapterOne?.addEventListener("click", () => {
  pageOne?.classList.add("active-page");
  pageTwo?.classList.remove("active-page");
  goToScreen(screens.home, screens.chapter);
});

openChapterTwo?.addEventListener("click", () => {
  goToScreen(screens.home, screens.chapter2);
});

openChapterThree?.addEventListener("click", () => {
  goToScreen(screens.home, screens.chapter3);
});

openChapterFour?.addEventListener("click", () => {
  if (typeof window.resetChapterFour === "function") {
    try { window.resetChapterFour(); } catch (error) { console.error("Capítulo IV:", error); }
  }
  goToScreen(screens.home, screens.chapter4);
});

openChapterFive?.addEventListener("click", () => {
  if (typeof resetChapterFive === "function") resetChapterFive();
  goToScreen(screens.home, screens.chapter5);
});

openChapterSix?.addEventListener("click", () => {
  if (typeof resetChapterSix === "function") resetChapterSix();
  goToScreen(screens.home, screens.chapter6);
});

openRouletteBtn?.addEventListener("click", () => {
  activateLibraryPanel("experiencesPanel");
  goToScreen(screens.home, screens.roulette);
});

const pcMenu = document.getElementById("pcLaunchMenu");
const pcStatus = document.getElementById("pcLaunchStatus");
const pcContinue = document.getElementById("pcContinue");
const pcNew = document.getElementById("pcNew");
const pcKeys = ["pc028-stage-v12", "pc028-draft-v23", "pc028-notes-v12"];
function launchPC() {
  pcMenu.close();
  openPuntoCiegoBtn.focus();
  if (typeof window.openPuntoCiego === "function") window.openPuntoCiego();
}
openPuntoCiegoBtn?.addEventListener("click", () => {
  activateLibraryPanel("experiencesPanel");
  let stage = 0, saved = false;
  try {
    stage = Math.max(0, Math.min(5, Math.trunc(Number(localStorage.getItem(pcKeys[0])) || 0)));
    saved = stage > 0 || pcKeys.some(k => localStorage.getItem(k) !== null);
  } catch {}
  pcStatus.textContent = stage === 5 ? "Expediente resuelto. Puedes consultar el cierre o iniciar de nuevo." : saved ? "Hay una investigación guardada en este navegador." : "No hay una investigación guardada. Todo listo para empezar.";
  pcContinue.textContent = stage === 5 ? "Consultar expediente resuelto" : "Continuar investigación";
  pcContinue.hidden = !saved;
  pcMenu.showModal();
});
pcContinue?.addEventListener("click", launchPC);
pcNew?.addEventListener("click", () => {
  if (!pcContinue.hidden && !confirm("¿Iniciar desde cero? Se borrarán el progreso, las respuestas y las notas de este caso en este navegador.")) return;
  try { pcKeys.forEach(k => localStorage.removeItem(k)); }
  catch { pcStatus.textContent = "No fue posible borrar el progreso. Puedes reiniciar desde el expediente."; return; }
  launchPC();
});
document.getElementById("pcCancel")?.addEventListener("click", () => pcMenu.close());


backHomeFromChapter?.addEventListener("click", () => {
  goToScreen(screens.chapter, screens.home);
});

backHomeFromChapterTwo?.addEventListener("click", () => {
  goToScreen(screens.chapter2, screens.home);
});

backHomeFromChapterThree?.addEventListener("click", () => {
  if (typeof resetChapterThree === "function") resetChapterThree();
  goToScreen(screens.chapter3, screens.home);
});

backHomeFromChapterFour?.addEventListener("click", () => {
  if (typeof window.resetChapterFour === "function") {
    try { window.resetChapterFour(); } catch (error) { console.error("Capítulo IV:", error); }
  }
  goToScreen(screens.chapter4, screens.home);
});

backHomeFromRoulette?.addEventListener("click", () => {
  goToScreen(screens.roulette, screens.home);
});

nextPageBtn?.addEventListener("click", () => {
  pageOne?.classList.remove("active-page");
  pageTwo?.classList.add("active-page");
  window.scrollTo({ top: 0, behavior: "auto" });
});

prevPageBtn?.addEventListener("click", () => {
  pageTwo?.classList.remove("active-page");
  pageOne?.classList.add("active-page");
  window.scrollTo({ top: 0, behavior: "auto" });
});


activateLibraryPanel("chaptersPanel");
