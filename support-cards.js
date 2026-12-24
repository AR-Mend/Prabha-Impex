(() => {
  const cards = [...document.querySelectorAll("[data-support-card]")];
  if (!cards.length || typeof supportDetails === "undefined") return;

  const dialog = document.createElement("dialog");
  dialog.className = "support-dialog";
  dialog.setAttribute("aria-labelledby", "support-dialog-title");
  dialog.innerHTML = `
    <button type="button" class="support-dialog-close" aria-label="Close details">×</button>
    <div class="support-dialog-content">
      <p class="support-dialog-category"></p>
      <h2 id="support-dialog-title"></h2>
      <p class="support-dialog-summary"></p>
      <h3 class="support-dialog-list-title"></h3>
      <ul class="support-dialog-areas"></ul>
      <p class="support-dialog-objective"></p>
      <p class="support-dialog-note"></p>
      <a class="support-dialog-contact">Discuss with our team ↗</a>
    </div>`;
  document.body.append(dialog);
  const select = selector => dialog.querySelector(selector);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let trigger = null;
  let motion = null;
  let closing = false;

  function transformFrom(rect) {
    const target = dialog.getBoundingClientRect();
    return `translate(${rect.left - target.left}px, ${rect.top - target.top}px) scale(${rect.width / target.width}, ${rect.height / target.height})`;
  }

  function openCard(button) {
    const item = supportDetails[button.dataset.supportCard];
    if (!item || dialog.open) return;
    trigger = button;
    const from = button.getBoundingClientRect();
    select(".support-dialog-category").textContent = item.category;
    select("#support-dialog-title").textContent = item.title;
    select(".support-dialog-summary").textContent = item.summary;
    select(".support-dialog-list-title").textContent = item.category === "Training" ? "Training details" : "Key service areas";
    const list = select(".support-dialog-areas");
    list.replaceChildren(...item.areas.map(([title, description]) => {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = title;
      const text = document.createElement("span");
      text.textContent = description;
      li.append(strong, text);
      return li;
    }));
    select(".support-dialog-objective").textContent = "Objective: " + item.objective;
    const note = select(".support-dialog-note");
    note.textContent = item.note || "";
    note.hidden = !item.note;
    select(".support-dialog-contact").href = "mailto:praveen@prabhaimpex.co?subject=" + encodeURIComponent("Enquiry: " + item.title);
    dialog.showModal();
    document.body.classList.add("support-dialog-open");
    dialog.scrollTop = 0;
    if (!reducedMotion.matches && dialog.animate && from.width && from.height) {
      motion = dialog.animate([
        {transform: transformFrom(from), opacity: .35},
        {transform: "none", opacity: 1}
      ], {duration: 360, easing: "cubic-bezier(.22,1,.36,1)"});
    }
  }

  function finishClose() {
    dialog.close();
    document.body.classList.remove("support-dialog-open");
    closing = false;
    motion = null;
    if (trigger?.isConnected) trigger.focus({preventScroll: true});
    trigger = null;
  }

  function closeCard() {
    if (!dialog.open || closing) return;
    closing = true;
    motion?.cancel();
    if (reducedMotion.matches || !dialog.animate) {
      finishClose();
      return;
    }
    const target = trigger?.getBoundingClientRect();
    const visible = target && target.bottom > 0 && target.top < window.innerHeight;
    motion = dialog.animate([
      {transform: "none", opacity: 1},
      {transform: visible ? transformFrom(target) : "scale(.96)", opacity: 0}
    ], {duration: 240, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards"});
    const closingMotion = motion;
    closingMotion.finished.then(() => { closingMotion.cancel(); finishClose(); }).catch(() => {});
  }

  cards.forEach(button => button.addEventListener("click", () => openCard(button)));
  select(".support-dialog-close").addEventListener("click", closeCard);
  dialog.addEventListener("cancel", event => { event.preventDefault(); closeCard(); });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeCard();
  });

})();
