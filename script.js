// whatthefuck.fr — page publique : à chaque clic, un fait insolite mais VRAI.
// Objectif : qu'un curieux qui tombe sur le domaine reparte avec un « ah, WTF ».

const btn = document.getElementById("wtf");
const factEl = document.getElementById("fact");
const sourceEl = document.getElementById("source");
const hint = document.getElementById("hint");
const actionsEl = document.getElementById("actions");
const shareEl = document.getElementById("share");
const reportEl = document.getElementById("report");
const reasonsEl = document.getElementById("reasons");
const reasonsListEl = document.getElementById("reasons-list");
const historyBtn = document.getElementById("history-btn");
const historyDialog = document.getElementById("history-dialog");
const historyMenu = document.getElementById("history-menu");
const REPORT_EMAIL = "kil97112@gmail.com";

const REPORT_REASONS = [
  {
    label: "C'est faux",
    subject: "Fait faux",
    body: "Ce fait me semble faux.\n\nCe qui est réellement vrai :\n\nSource (lien) :\n",
  },
  {
    label: "Chiffre, date ou nom inexact",
    subject: "Détail inexact",
    body: "Un détail de ce fait est inexact.\n\nLe détail en question :\n\nLa bonne valeur :\n\nSource (lien) :\n",
  },
  {
    label: "C'est un mythe ou une légende",
    subject: "Mythe ou légende urbaine",
    body: "Ce fait est un mythe ou une légende urbaine.\n\nPourquoi :\n\nSource (lien) :\n",
  },
  {
    label: "Plus à jour",
    subject: "Fait périmé",
    body: "Ce fait n'est plus à jour (record battu, chiffre ancien, situation qui a changé…).\n\nLa situation actuelle :\n\nSource (lien) :\n",
  },
  {
    label: "Pas assez WTF",
    subject: "Pas assez WTF",
    body: "Ce fait n'est pas assez surprenant à mon goût.\n\nPourquoi (optionnel) :\n",
  },
  {
    label: "Faute ou phrase mal tournée",
    subject: "Faute ou formulation",
    body: "Il y a une faute ou une formulation bancale.\n\nCe que je propose :\n",
  },
  {
    label: "Autre",
    subject: "Autre remarque",
    body: "Ma remarque :\n",
  },
];
let currentText = "";

function factText(fact) {
  return typeof fact === "string" ? fact : fact.text;
}

function makeQuestion(text) {
  const clean = text.trim().replace(/[.?!…]+$/u, "").replace(/^non\s*,\s*/iu, "");
  const body = clean.charAt(0).toLowerCase() + clean.slice(1);
  const prefix = /^[aeiouhàâäéèêëîïôöùûüœ]/i.test(body) ? "qu'" : "que ";
  return `Est-il vrai ${prefix}${body} ?`;
}

function perplexityUrl(question) {
  return `https://www.perplexity.ai/search?q=${encodeURIComponent(question)}`;
}

function renderFact(fact) {
  const text = factText(fact);
  factEl.textContent = "";
  const info = fact && fact.info;
  const at = info ? text.toLowerCase().indexOf(info.term.toLowerCase()) : -1;
  if (at < 0) {
    factEl.textContent = text;
    return;
  }

  const end = at + info.term.length;
  const wrap = document.createElement("span");
  wrap.className = "info";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "info-btn";
  toggle.textContent = "(?)";
  toggle.setAttribute("aria-label", `C'est quoi, ${info.term} ?`);
  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    wrap.classList.toggle("open");
  });

  const pop = document.createElement("figure");
  pop.className = "info-pop";
  const img = document.createElement("img");
  img.src = info.img;
  img.alt = info.term;
  img.loading = "lazy";
  const caption = document.createElement("figcaption");
  caption.textContent = info.caption;
  pop.append(img, caption);

  wrap.append(text.slice(at, end), "\u00a0", toggle, pop);
  factEl.append(text.slice(0, at), wrap, text.slice(end));
}

document.addEventListener("click", () => {
  document.querySelectorAll(".info.open").forEach((el) => el.classList.remove("open"));
});

function factSource(fact) {
  return { url: perplexityUrl(makeQuestion(factText(fact))) };
}

function reportUrl(text, reason) {
  const subject = `Signalement WTF : ${reason.subject}`;
  const body = `Fait signalé :\n« ${text} »\n\n${reason.body}`;
  return `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function closeReasons() {
  if (reasonsEl.open) reasonsEl.close();
}

REPORT_REASONS.forEach((reason) => {
  const link = document.createElement("a");
  link.className = "reason-btn";
  link.href = "#";
  link.textContent = reason.label;
  link.addEventListener("click", () => {
    link.href = reportUrl(currentText, reason);
    closeReasons();
  });
  reasonsListEl.appendChild(link);
});

reportEl.addEventListener("click", () => reasonsEl.showModal());
document.getElementById("reasons-close").addEventListener("click", closeReasons);
reasonsEl.addEventListener("click", (event) => {
  if (event.target === reasonsEl) closeReasons();
});

function renderHistory() {
  const history = getHistory();
  historyMenu.innerHTML = "";

  if (history.length === 0) {
    historyMenu.innerHTML = '<div class="history-empty">Aucun historique</div>';
    return;
  }

  const items = history.slice().reverse();
  items.forEach((index, position) => {
    const fact = FACTS[index];
    const text = factText(fact).substring(0, 50) + (factText(fact).length > 50 ? "..." : "");
    const item = document.createElement("button");
    item.className = "history-item";
    item.type = "button";
    item.textContent = text;
    item.addEventListener("click", () => {
      lastIndex = index;
      renderFact(fact);
      factEl.hidden = false;
      const source = factSource(fact);
      sourceEl.href = source.url;
      actionsEl.hidden = false;
      currentText = factText(fact);
      if (hint) hint.hidden = true;
      historyDialog.close();
      factEl.style.animation = "none";
      void factEl.offsetWidth;
      factEl.style.animation = "";
    });
    historyMenu.appendChild(item);
  });
}

historyBtn.addEventListener("click", () => {
  renderHistory();
  historyDialog.showModal();
});

document.getElementById("history-close").addEventListener("click", () => {
  historyDialog.close();
});

historyDialog.addEventListener("click", (event) => {
  if (event.target === historyDialog) historyDialog.close();
});

function updateHistoryScrollbar() {
  const menu = historyMenu;
  const thumb = document.getElementById("history-scrollbar-thumb");
  const scrollbar = document.querySelector(".history-scrollbar");
  if (!thumb || !scrollbar) return;

  const scrollHeight = menu.scrollHeight;
  const clientHeight = menu.clientHeight;
  const scrollTop = menu.scrollTop;
  const scrollbarHeight = scrollbar.clientHeight;

  if (scrollHeight <= clientHeight) {
    thumb.style.display = "none";
    return;
  }

  thumb.style.display = "block";
  const thumbHeight = Math.max(20, (clientHeight / scrollHeight) * scrollbarHeight);
  let thumbTop = (scrollTop / (scrollHeight - clientHeight)) * (scrollbarHeight - thumbHeight);
  thumbTop = Math.max(0, Math.min(thumbTop, scrollbarHeight - thumbHeight));

  thumb.style.height = thumbHeight + "px";
  thumb.style.top = thumbTop + "px";
}

historyMenu.addEventListener("scroll", updateHistoryScrollbar);
historyDialog.addEventListener("showModal", () => {
  setTimeout(updateHistoryScrollbar, 0);
});

let order = [];
let lastIndex = -1;
const HISTORY_KEY = "wtf_history";
const HISTORY_LIMIT = 50;

function getHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveHistory(indices) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(indices.slice(-HISTORY_LIMIT)));
  } catch {
    // Fail silently if storage quota exceeded
  }
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}

function nextIndex() {
  if (!order.length) {
    const history = getHistory();
    const historySet = new Set(history);
    const available = Array.from({ length: FACTS.length }, (_, i) => i).filter(
      (i) => !historySet.has(i)
    );

    if (available.length === 0) {
      // All facts seen, reset history
      order = shuffle(FACTS.map((_, index) => index));
      saveHistory([]);
    } else {
      order = shuffle(available);
    }

    if (order[0] === lastIndex && order.length > 1) {
      [order[0], order[1]] = [order[1], order[0]];
    }
  }

  lastIndex = order.shift();
  const history = getHistory();
  history.push(lastIndex);
  saveHistory(history);
  return lastIndex;
}

btn.addEventListener("click", () => {
  if (hint) hint.hidden = true;

  const fact = FACTS[nextIndex()];
  renderFact(fact);
  factEl.hidden = false;

  const source = factSource(fact);
  sourceEl.href = source.url;
  actionsEl.hidden = false;
  currentText = factText(fact);
  closeReasons();

  factEl.style.animation = "none";
  void factEl.offsetWidth;
  factEl.style.animation = "";
});

const STORY_W = 1080;
const STORY_H = 1920;
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function storyImage(text) {
  const canvas = document.createElement("canvas");
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  ctx.fillStyle = "#000";
  ctx.font = `700 110px ${FONT}`;
  const title = "WTF ?!";
  const titleW = ctx.measureText(title).width + 100;
  const titleH = 180;
  const titleX = (STORY_W - titleW) / 2;
  const titleY = 260;
  ctx.fillRect(titleX, titleY, titleW, titleH);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, STORY_W / 2, titleY + titleH / 2 + 6);

  const maxWidth = STORY_W - 160;
  const top = titleY + titleH + 120;
  const bottom = STORY_H - 340;
  let size = 76;
  let lines;
  let lineH;
  do {
    ctx.font = `500 ${size}px ${FONT}`;
    lines = wrapLines(ctx, text, maxWidth);
    lineH = size * 1.4;
    size -= 2;
  } while (lines.length * lineH > bottom - top && size > 28);

  ctx.fillStyle = "#000";
  const startY = top + (bottom - top - lines.length * lineH) / 2 + lineH / 2;
  lines.forEach((l, i) => ctx.fillText(l, STORY_W / 2, startY + i * lineH));

  ctx.fillRect(STORY_W / 2 - 60, STORY_H - 250, 120, 4);
  ctx.font = `700 54px ${FONT}`;
  ctx.fillText("whatthefuck.fr", STORY_W / 2, STORY_H - 170);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

function download(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "wtf.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

shareEl.addEventListener("click", async () => {
  if (!currentText) return;
  const blob = await storyImage(currentText);
  const file = new File([blob], "wtf.png", { type: "image/png" });
  const data = { files: [file], title: "WTF ?!", text: "whatthefuck.fr" };

  if (navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
    } catch (err) {
      if (err.name !== "AbortError") download(blob);
    }
  } else {
    download(blob);
  }
});

(() => {
  const btn = document.getElementById('theme-btn');
  if (!btn) return;
  const root = document.documentElement;
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  btn.addEventListener('click', () => {
    const t = dark() ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
  });
})();
