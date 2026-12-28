const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const heroArt = document.querySelector(".hero-art");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".offerings-grid article").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reduceMotion) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", (event.clientX - bounds.left) + "px");
    card.style.setProperty("--spot-y", (event.clientY - bounds.top) + "px");
  }, { passive: true });
});
const navGroups = [...document.querySelectorAll(".nav-group")];
document.querySelectorAll('a[href^="mailto:"], .footer a[href^="tel:"]').forEach((link) => {
  const text = link.textContent.trim();
  if (!text.includes("@") && !link.matches('.footer a[href^="tel:"]')) return;
  const label = document.createElement("span");
  label.className = "email-fill-label";
  label.textContent = text;
  label.style.setProperty("--fill-base", getComputedStyle(link).color);
  link.replaceChildren(label);
});
const mobileNavigation = window.matchMedia("(max-width: 960px)");
const navGroupAnimations = new WeakMap();
function setNavGroupOpen(group, open) {
  const dropdown = group.querySelector(".nav-dropdown");
  const chevron = group.querySelector(".nav-chevron");
  const links = [...dropdown.querySelectorAll("a")];
  const previous = navGroupAnimations.get(group);
  if ((previous?.open ?? group.open) === open) return;
  previous?.timeline.kill();
  navGroupAnimations.delete(group);
  const gsap = window.gsap;
  const clear = () => {
    gsap?.set(dropdown, { clearProps: "all" });
    if (links.length) gsap?.set(links, { clearProps: "all" });
  };
  if (!gsap || reduceMotion) {
    group.open = open;
    clear();
    return;
  }

  if (chevron) {
    const rotation = Number(gsap.getProperty(chevron, "rotation"));
    gsap.fromTo(chevron, { rotation }, {
      rotation: open ? 225 : 45, duration: 0.3, ease: "power2.inOut",
      overwrite: true, immediateRender: true
    });
  }
  const mobile = mobileNavigation.matches;
  const wasOpen = group.open;
  group.open = true;
  if (open && !wasOpen) {
    gsap.set(dropdown, mobile
      ? { height: 0, autoAlpha: 0, overflow: "hidden" }
      : { autoAlpha: 0, y: -8, scale: 0.98, transformOrigin: "top left" });
    if (links.length) gsap.set(links, { opacity: 0, y: -5 });
  }
  const timeline = gsap.timeline({
    onComplete: () => {
      group.open = open;
      clear();
      navGroupAnimations.delete(group);
    }
  });
  navGroupAnimations.set(group, { timeline, open });
  if (open) {
    timeline.to(dropdown, mobile
      ? { height: "auto", autoAlpha: 1, duration: 0.3, ease: "power2.out" }
      : { autoAlpha: 1, y: 0, scale: 1, duration: 0.26, ease: "power2.out" });
    if (links.length) timeline.to(links, { opacity: 1, y: 0, duration: 0.2, stagger: 0.035, ease: "power2.out" }, 0.08);
  } else {
    timeline.to(dropdown, mobile
      ? { height: 0, autoAlpha: 0, overflow: "hidden", duration: 0.2, ease: "power2.inOut" }
      : { autoAlpha: 0, y: -6, scale: 0.98, duration: 0.18, ease: "power2.in" });
  }
}
navGroups.forEach((group) => {
  group.querySelector("summary").addEventListener("click", (event) => {
    event.preventDefault();
    const open = !(navGroupAnimations.get(group)?.open ?? group.open);
    if (open) navGroups.forEach(other => {
      if (other !== group && other.open) setNavGroupOpen(other, false);
    });
    setNavGroupOpen(group, open);
  });
  group.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !group.contains(event.relatedTarget) && group.open) {
      setNavGroupOpen(group, false);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const group = navGroups.find(item => item.open && item.contains(document.activeElement))
    || navGroups.find(item => item.open);
  if (group) {
    setNavGroupOpen(group, false);
    group.querySelector("summary").focus();
  }
});

document.querySelectorAll(".main-nav > a:not(.nav-cta), .main-nav > .nav-group > summary").forEach((item) => {
  const label = document.createElement("span");
  label.className = "nav-fill-label";
  label.textContent = item.textContent.trim();
  item.replaceChildren(label);
  if (item.matches(".nav-group > summary")) {
    const chevron = document.createElement("span");
    chevron.className = "nav-chevron";
    chevron.setAttribute("aria-hidden", "true");
    item.append(chevron);
  }
});

document.addEventListener("click", (event) => {
  navGroups.forEach((group) => {
    if (!group.contains(event.target) && group.open) setNavGroupOpen(group, false);
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

const setHeader = () => header.classList.toggle("scrolled", window.scrollY > 36);
setHeader();
window.addEventListener("scroll", setHeader, { passive: true });

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  nav.classList.toggle("open", open);
});

nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  nav.classList.remove("open");
  navGroups.forEach((group) => { if (group.open) setNavGroupOpen(group, false); });
}));

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.13, rootMargin: "0px 0px -30px 0px" });
  document.querySelectorAll(".reveal, .support-flow").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal, .support-flow").forEach((element) => element.classList.add("in-view"));
}

const impactNumbers = [...document.querySelectorAll(".impact-stats strong")];
if (impactNumbers.length) {
  const countUp = (element) => {
    const target = Number.parseInt(element.textContent.replace(/\D/g, ""), 10);
    const suffix = element.textContent.trim().replace(/[\d,\s]/g, "");
    if (!Number.isFinite(target) || reduceMotion) return;
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${Math.round(target * eased).toLocaleString("en-IN")}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && !reduceMotion) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    impactNumbers.forEach((number) => statsObserver.observe(number));
  } else if (!reduceMotion) {
    impactNumbers.forEach(countUp);
  }
}

if (heroArt && !reduceMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const moveArt = (event) => {
    const rect = heroArt.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    heroArt.style.setProperty("--mx", `${x * 8}px`);
    heroArt.style.setProperty("--my", `${y * 7}px`);
  };
  const hero = document.querySelector(".hero");
  hero.addEventListener("pointermove", moveArt, { passive: true });
  hero.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--mx", "0px");
    heroArt.style.setProperty("--my", "0px");
  }, { passive: true });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    navGroups.forEach((group) => {
      if (group.open) {
        setNavGroupOpen(group, false);
        group.querySelector("summary").focus();
      }
    });
  }
  if (event.key !== "Escape" || menuButton.getAttribute("aria-expanded") !== "true") return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  nav.classList.remove("open");
  menuButton.focus();
});

if (!reduceMotion && document.querySelector(".hero")) {
  const hero = document.querySelector(".hero");
  let pendingFrame = 0;
  const updateHero = () => {
    const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
    hero.style.setProperty("--scroll-shift", (progress * 34).toFixed(2) + "px");
    hero.style.setProperty("--scroll-progress", progress.toFixed(3));
    pendingFrame = 0;
  };
  window.addEventListener("scroll", () => {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(updateHero);
  }, { passive: true });
}

const services = [
  {
    title: "Turnkey hospital projects",
    description: "Architectural CAD design, hospital planning, equipment integration, installation, commissioning and project execution.",
    features: ["Architectural planning", "Equipment integration", "Installation and commissioning"],
    label: "PROJECT PLANNING",
    figure: '<img src="assets/service-photos/hospital.jpg" alt="">'
  },
  {
    title: "Turnkey laboratory projects",
    description: "Laboratory planning and design integration, equipment supply, installation and commissioning.",
    features: ["Laboratory planning", "Equipment supply", "Installation and commissioning"],
    label: "LABORATORY EQUIPMENT",
    figure: '<img src="assets/service-photos/diagnostics.jpg" alt="">'
  },
  {
    title: "Medical equipment distribution",
    description: "Reliable medical instruments and reagents from global manufacturers for healthcare providers.",
    features: ["Medical instruments", "Laboratory equipment", "Reagents"],
    label: "EQUIPMENT PORTFOLIO",
    figure: '<img src="assets/service-photos/warehouse-option.jpg" alt="">'
  },
  {
    title: "Radiology equipment",
    description: "Radiology and diagnostic equipment solutions for healthcare facilities.",
    features: ["Radiology equipment", "Diagnostic imaging", "Equipment planning"],
    label: "RADIOLOGY",
    figure: '<img src="assets/service-photos/solution-radiology.jpg" alt="">'
  },
  {
    title: "Diagnostic integration",
    description: "Multi-brand diagnostic solutions and laboratory equipment integration.",
    features: ["Multi-brand solutions", "Laboratory integration", "Equipment coordination"],
    label: "DIAGNOSTIC INTEGRATION",
    figure: '<img src="assets/service-photos/solution-diagnostic-integration.jpg" alt="">'
  },
  {
    title: "Biomedical engineering",
    description: "Equipment maintenance, technical assistance, application support and reliability services.",
    features: ["Equipment maintenance", "Technical assistance", "Application support"],
    label: "BIOMEDICAL SUPPORT",
    figure: '<img src="assets/service-photos/solution-biomedical-engineering.jpg" alt="">'
  }
];

if (document.querySelector(".showcase-tabs")) {
const serviceTabs = [...document.querySelectorAll(".showcase-tabs [role=tab]")];
serviceTabs.forEach((tab) => {
  const label = document.createElement("span");
  label.className = "tab-fill-label";
  label.textContent = tab.textContent.trim();
  tab.replaceChildren(label);
});
const servicePanel = document.querySelector("#showcase-panel");
const serviceTabList = document.querySelector(".showcase-tabs");
const tabIndicator = document.createElement("span");
tabIndicator.className = "showcase-tab-indicator";
tabIndicator.setAttribute("aria-hidden", "true");
serviceTabList.append(tabIndicator);
function positionTabIndicator() {
  const selected = serviceTabs.find((tab) => tab.getAttribute("aria-selected") === "true");
  if (!selected) return;
  tabIndicator.style.width = selected.offsetWidth + "px";
  tabIndicator.style.transform = `translateX(${selected.offsetLeft}px)`;
}
positionTabIndicator();
requestAnimationFrame(() => {
  requestAnimationFrame(() => serviceTabList.classList.add("indicator-ready"));
});
if ("ResizeObserver" in window) {
  const tabResizeObserver = new ResizeObserver(positionTabIndicator);
  tabResizeObserver.observe(serviceTabList);
  serviceTabs.forEach((tab) => tabResizeObserver.observe(tab));
} else {
  window.addEventListener("resize", positionTabIndicator);
}
let panelAnimation = null;
function selectService(index, focus = false) {
  const service = services[index];
  const previousIndex = serviceTabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  serviceTabs.forEach((tab, position) => {
    tab.setAttribute("aria-selected", String(position === index));
    tab.tabIndex = position === index ? 0 : -1;
  });
  servicePanel.setAttribute("aria-labelledby", serviceTabs[index].id);
  positionTabIndicator();
  const figure = servicePanel.querySelector(".showcase-figure");
  figure.dataset.view = String(index);
  figure.innerHTML = service.figure + '<span class="figure-label">' + service.label + '</span>';
  const copy = servicePanel.querySelector(".showcase-copy");
  copy.querySelector(".showcase-count").textContent = String(index + 1).padStart(2, "0") + " / 06";
  copy.querySelector("h3").textContent = service.title;
  copy.querySelector("p").textContent = service.description;
  copy.querySelector("ul").replaceChildren(...service.features.map((feature) => {
    const item = document.createElement("li");
    item.textContent = feature;
    return item;
  }));
  if (previousIndex !== index && !reduceMotion) {
    panelAnimation?.cancel();
    const direction = index > previousIndex ? 1 : -1;
    panelAnimation = servicePanel.animate([
      { opacity: 0.45, transform: `translateX(${direction * 16}px)` },
      { opacity: 1, transform: "translateX(0)" }
    ], { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" });
  }
  if (focus) serviceTabs[index].focus();
}
serviceTabs.forEach((tab, index) => {
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.addEventListener("click", () => selectService(index));
  tab.addEventListener("keydown", (event) => {
    let next;
    if (event.key === "ArrowRight") next = (index + 1) % serviceTabs.length;
    else if (event.key === "ArrowLeft") next = (index + serviceTabs.length - 1) % serviceTabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = serviceTabs.length - 1;
    else return;
    event.preventDefault();
    selectService(next, true);
  });
});

function selectServiceFromHash(hash = window.location.hash) {
  const index = serviceTabs.findIndex((tab) => "#" + tab.id === hash);
  if (index !== -1) selectService(index);
}
document.querySelectorAll('a[href^="#tab-"]').forEach((link) => {
  link.addEventListener("click", () => selectServiceFromHash(link.hash));
});
window.addEventListener("hashchange", () => selectServiceFromHash());
selectServiceFromHash();

const detailOrder = [0, 1, 3, 4, 5, 2];
document.querySelectorAll(".service-card").forEach((card, index) => {
  const list = document.createElement("ul");
  list.className = "service-features";
  services[detailOrder[index]].features.forEach((feature) => {
    const item = document.createElement("li");
    item.textContent = feature;
    list.append(item);
  });
  card.querySelector("a").before(list);
});

}

if (document.querySelector("#catalogue-category")) {
const categorySelect = document.querySelector("#catalogue-category");
const catalogueSearch = document.querySelector("#catalogue-search");
const catalogueGrid = document.querySelector(".catalogue-grid");
const catalogueStatus = document.querySelector(".catalogue-status");
const moreProducts = document.querySelector(".catalogue-more");
const productDialog = document.querySelector(".product-dialog");
let visibleProducts = 8;
let catalogueKeyboardBrowse = false;
let cataloguePaused = false;
let catalogueExpanded = false;
const pauseCatalogue = document.createElement("button");
pauseCatalogue.type = "button";
pauseCatalogue.className = "catalogue-pause";
pauseCatalogue.textContent = "Pause scrolling";
pauseCatalogue.setAttribute("aria-pressed", "false");
document.querySelector(".catalogue-controls").append(pauseCatalogue);
pauseCatalogue.addEventListener("click", () => {
  cataloguePaused = !cataloguePaused;
  pauseCatalogue.textContent = cataloguePaused ? "Resume scrolling" : "Pause scrolling";
  pauseCatalogue.setAttribute("aria-pressed", String(cataloguePaused));
  catalogueGrid.classList.toggle("is-paused", cataloguePaused);
});
const categories = [...new Set(productCatalogue.map((product) => product.category))];
categories.forEach((category) => {
  const option = document.createElement("option");
  option.value = category;
  option.textContent = category;
  categorySelect.append(option);
});

let productTrigger = null;
let productFocusTarget = null;
let productDialogAnimation = null;
let productClosing = false;

function animateProductDialog(from, to) {
  if (reduceMotion || !from.width || !from.height || !to.width || !to.height) return null;
  return productDialog.animate([
    { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
    { transform: "none" }
  ], { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" });
}

function showProduct(product, trigger) {
  productTrigger = trigger;
  productFocusTarget = trigger.hasAttribute("aria-hidden")
    ? [...catalogueGrid.querySelectorAll('.catalogue-card:not([aria-hidden="true"])')].find((card) => card.dataset.product === product.name)
    : trigger;
  productClosing = false;
  catalogueGrid.classList.add("dialog-open");
  const from = trigger.getBoundingClientRect();
  productDialog.querySelector(".dialog-image").src = product.image;
  productDialog.querySelector(".dialog-image").alt = product.name;
  productDialog.querySelector(".dialog-category").textContent = product.category;
  productDialog.querySelector("#product-title").textContent = product.name;
  const details = productDetails[product.name] || {};
  productDialog.querySelector(".dialog-summary").textContent = details.subtitle || "Product specifications and configurations are available from our team.";
  const specs = productDialog.querySelector(".dialog-specs");
  specs.replaceChildren(...(details.specs || ["Contact Prabha Impex for specifications, configurations, and availability."]).map((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    return li;
  }));
  productDialog.querySelector(".dialog-enquire").href = "mailto:praveen@prabhaimpex.co?subject=" + encodeURIComponent("Enquiry: " + product.name);
  productDialog.showModal();
  const to = productDialog.getBoundingClientRect();
  productDialogAnimation = animateProductDialog(from, to);
}

function closeProduct() {
  if (productClosing || !productDialog.open) return;
  productClosing = true;
  productDialogAnimation?.cancel();
  const target = productTrigger?.getBoundingClientRect();
  if (reduceMotion || !target || !productTrigger.isConnected) {
    productDialog.close();
    return;
  }
  const current = productDialog.getBoundingClientRect();
  const animation = productDialog.animate([
    { transform: "none" },
    { transform: `translate(${target.left - current.left}px, ${target.top - current.top}px) scale(${target.width / current.width}, ${target.height / current.height})` }
  ], { duration: 260, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "forwards" });
  productDialog.classList.add("is-closing");
  animation.finished.catch(() => {}).then(() => {
    productDialog.close();
    animation.cancel();
    productDialog.classList.remove("is-closing");
  });
}

function renderCatalogue() {
  const query = catalogueSearch.value.trim().toLowerCase();
  const matches = productCatalogue.filter((product) =>
    (!categorySelect.value || product.category === categorySelect.value) &&
    (!query || (product.name + " " + product.category).toLowerCase().includes(query))
  );
  function createProductCard(product, duplicate = false, eager = false) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "catalogue-card";
    card.dataset.product = product.name;
    if (duplicate) {
      card.tabIndex = -1;
      card.setAttribute("aria-hidden", "true");
      card.addEventListener("mousedown", (event) => event.preventDefault());
    }
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = "";
    image.loading = eager ? "eager" : "lazy";
    image.decoding = "async";
    if (eager) image.fetchPriority = "high";
    const category = document.createElement("span");
    category.textContent = product.category;
    const name = document.createElement("strong");
    name.textContent = product.name;
    const action = document.createElement("small");
    action.textContent = "View model ↗";
    card.append(image, category, name, action);
    card.addEventListener("click", () => showProduct(product, card));
    return card;
  }
  const browsing = !query && !categorySelect.value && !catalogueKeyboardBrowse && !catalogueExpanded && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  catalogueGrid.classList.toggle("catalogue-marquee", browsing);
  catalogueGrid.classList.toggle("is-paused", cataloguePaused);
  pauseCatalogue.hidden = !browsing;
  if (browsing) {
    const columns = Array.from({ length: catalogueColumnCount() }, () => []);
    matches.forEach((product, index) => columns[index % columns.length].push(product));
    catalogueGrid.replaceChildren(...columns.map((products, index) => {
      const column = document.createElement("div");
      column.className = "catalogue-column";
      const track = document.createElement("div");
      track.className = "catalogue-track";
      track.style.setProperty("--marquee-duration", (products.length * 4 + 12) + "s");
      track.style.setProperty("--marquee-direction", index % 2 ? "reverse" : "normal");
      const original = document.createElement("div");
      original.className = "catalogue-track-group";
      original.append(...products.map((product, index) => createProductCard(product, false, index < 20)));
      const repeat = document.createElement("div");
      repeat.className = "catalogue-track-group";
      repeat.setAttribute("aria-hidden", "true");
      repeat.append(...products.map((product) => createProductCard(product, true)));
      track.append(original, repeat);
      column.append(track);
      return column;
    }));
    catalogueStatus.textContent = matches.length + " models · Use Pause scrolling to stop the list";
    moreProducts.hidden = false;
    moreProducts.textContent = "Show more products";
  } else {
    const limit = (catalogueExpanded || catalogueKeyboardBrowse) && !query && !categorySelect.value ? matches.length : visibleProducts;
    catalogueGrid.replaceChildren(...matches.slice(0, limit).map((product, index) => createProductCard(product, false, index < 8)));
    catalogueStatus.textContent = matches.length
      ? "Showing " + Math.min(limit, matches.length) + " of " + matches.length + " models"
      : "No models match your search.";
    const canCollapse = catalogueExpanded && !query && !categorySelect.value;
    moreProducts.hidden = !canCollapse && limit >= matches.length;
    moreProducts.textContent = canCollapse ? "Show less" : "Show more products";
  }
}
catalogueGrid.addEventListener("focusin", (event) => {
  const card = event.target.closest(".catalogue-card");
  if (!card || !catalogueGrid.classList.contains("catalogue-marquee") || !card.matches(":focus-visible")) return;
  const name = card.dataset.product;
  catalogueKeyboardBrowse = true;
  renderCatalogue();
  [...catalogueGrid.querySelectorAll(".catalogue-card")].find((item) => item.dataset.product === name)?.focus();
});
function catalogueColumnCount() {
  return window.matchMedia("(max-width: 760px)").matches ? 2 :
    window.matchMedia("(max-width: 960px)").matches ? 3 : 4;
}
let lastCatalogueColumns = catalogueColumnCount();
window.addEventListener("resize", () => {
  const count = catalogueColumnCount();
  if (count !== lastCatalogueColumns) {
    lastCatalogueColumns = count;
    renderCatalogue();
  }
});
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", renderCatalogue);
categorySelect.addEventListener("change", () => { visibleProducts = 8; renderCatalogue(); });
catalogueSearch.addEventListener("input", () => { visibleProducts = 8; renderCatalogue(); });
moreProducts.addEventListener("click", () => {
  const collapsing = catalogueExpanded && !catalogueSearch.value.trim() && !categorySelect.value;
  if (!catalogueSearch.value.trim() && !categorySelect.value) {
    catalogueExpanded = !catalogueExpanded;
    catalogueKeyboardBrowse = false;
    visibleProducts = 8;
  } else {
    visibleProducts += 8;
  }
  renderCatalogue();
  if (collapsing) catalogueGrid.scrollIntoView({ block: "start", behavior: reduceMotion ? "instant" : "smooth" });
});
productDialog.querySelector(".dialog-close").addEventListener("click", closeProduct);
productDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeProduct();
});
productDialog.addEventListener("close", () => {
  catalogueGrid.classList.remove("dialog-open");
  productDialogAnimation?.cancel();
  productDialog.classList.remove("is-closing");
  productClosing = false;
  productFocusTarget?.focus({ preventScroll: true });
  productFocusTarget = null;
});
productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) {
    const rect = productDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeProduct();
  }
});
renderCatalogue();

}

// Arrow fill treatment applies only to actions that already have an arrow icon.
document.querySelectorAll(".button, .nav-cta").forEach((button) => {
  const icon = [...button.querySelectorAll("span, b")].find((element) => /^[↗→↑]$/.test(element.textContent.trim()));
  if (!icon) return;
  button.classList.add("arrow-fill-button");
  const label = document.createElement("span");
  label.className = "arrow-fill-label";
  [...button.childNodes].forEach((node) => {
    if (node !== icon) label.append(node);
  });
  button.prepend(label);
  icon.className = "arrow-fill-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  let releaseTimer;
  button.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    window.clearTimeout(releaseTimer);
    button.classList.add("is-pressed");
  });
  const release = () => {
    releaseTimer = window.setTimeout(() => button.classList.remove("is-pressed"), 450);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
});

// Magnetic movement for primary actions on fine-pointer devices.
const magneticPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
document.querySelectorAll(".button:not(.arrow-fill-button), .nav-cta:not(.arrow-fill-button), .catalogue-more, .catalogue-pause").forEach((button) => {
  button.classList.add("magnetic-button");
  button.addEventListener("pointermove", (event) => {
    if (!magneticPointer.matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches || event.pointerType === "touch") return;
    const rect = button.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    button.classList.add("is-magnetic");
    button.style.setProperty("--magnetic-x", `${Math.max(-7, Math.min(7, offsetX * 0.15))}px`);
    button.style.setProperty("--magnetic-y", `${Math.max(-5, Math.min(5, offsetY * 0.18))}px`);
  });
  const release = () => {
    button.classList.remove("is-magnetic");
    button.style.removeProperty("--magnetic-x");
    button.style.removeProperty("--magnetic-y");
  };
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("blur", release);
});

// Shared sliding highlight for SaaS pricing cards.
document.querySelectorAll(".saas-pricing-grid").forEach((grid) => {
  const highlight = grid.querySelector(".saas-price-hover-bg");
  const cards = grid.querySelectorAll(".saas-price-card");
  if (!highlight || !cards.length) return;
  let hideTimer;
  const moveHighlight = (card) => {
    window.clearTimeout(hideTimer);
    const gridRect = grid.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const inset = 8;
    highlight.style.left = `${cardRect.left - gridRect.left - inset}px`;
    highlight.style.top = `${cardRect.top - gridRect.top - inset}px`;
    highlight.style.width = `${cardRect.width + inset * 2}px`;
    highlight.style.height = `${cardRect.height + inset * 2}px`;
    highlight.classList.add("is-visible");
  };
  cards.forEach((card) => {
    card.addEventListener("pointerenter", () => moveHighlight(card));
    card.addEventListener("focusin", () => moveHighlight(card));
  });
  const hideHighlight = () => {
    hideTimer = window.setTimeout(() => highlight.classList.remove("is-visible"), 200);
  };
  grid.addEventListener("pointerleave", hideHighlight);
  grid.addEventListener("focusout", (event) => {
    if (!grid.contains(event.relatedTarget)) hideHighlight();
  });
});

// Accessible tabs for the five SaaS module detail panels.
document.querySelectorAll(".saas-module-nav[role='tablist']").forEach((tablist) => {
  const tabs = [...tablist.querySelectorAll("[role='tab']")];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls"))).filter(Boolean);
  const tabPill = tablist.querySelector(".saas-module-tab-pill");
  let activeTab = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
  const positionTabPill = (tab) => {
    if (!tabPill || !tab) return;
    const navRect = tablist.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const inset = 8;
    tabPill.style.left = `${tabRect.left - navRect.left + inset}px`;
    tabPill.style.top = `${navRect.height - 3}px`;
    tabPill.style.width = `${tabRect.width - inset * 2}px`;
    tabPill.style.height = "4px";
    tabPill.classList.add("is-visible");
  };
  const selectTab = (nextTab, moveFocus = false) => {
    if (!nextTab || nextTab === activeTab) {
      if (moveFocus) nextTab?.focus();
      return;
    }
    const nextPanel = document.getElementById(nextTab.getAttribute("aria-controls"));
    panels.forEach((panel) => {
      if (panel !== nextPanel) {
        panel.hidden = true;
        panel.classList.remove("is-active");
      }
    });
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle("is-selected", selected);
    });
    nextPanel.hidden = false;
    nextPanel.classList.add("is-active");
    activeTab = nextTab;
    positionTabPill(nextTab);
    if (moveFocus) nextTab.focus();
  };
  tabs.forEach((tab, index) => {
    tab.classList.toggle("is-selected", tab === activeTab);
    tab.addEventListener("click", () => {
      selectTab(tab);
    });
    tab.addEventListener("keydown", (event) => {
      let nextIndex;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex !== undefined) {
        event.preventDefault();
        selectTab(tabs[nextIndex], true);
      }
    });
  });
  positionTabPill(activeTab);
  window.addEventListener("resize", () => positionTabPill(activeTab));
});
