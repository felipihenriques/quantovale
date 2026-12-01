// Funções auxiliares e links globais
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (lo, hi) => (lo === hi ? brl(hi) : `${brl(lo)} – ${brl(hi)}`);
const qty = Object.fromEntries(CONFIG.items.map((i) => [i.id, 0]));
const COLORS = ["purple", "pink", "orange", "cyan"];

const $ = (id) => document.getElementById(id);
const grid = $("grid"), totalEl = $("total"), oldEl = $("oldTotal"), discEl = $("discount");
const rangeEl = $("range"), listEl = $("list"), whatsBtn = $("sendWhats");

const priceLabel = (i) => (i.min === i.max ? brl(i.min) : `${brl(i.min)} a ${brl(i.max)}`);
const toInt = (v) => Math.max(0, Math.floor(Number(v) || 0));

// Links
const waLink = (number, msg = "") =>
  `https://wa.me/${number}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
const whatsUrl = (msg = "") => waLink(CONFIG.whatsappContacts[0].number, msg);

document.querySelectorAll("[data-link]").forEach((a) => {
  const t = a.dataset.link;
  if (t === "whatsapp") a.href = whatsUrl();
  if (t === "social") { a.href = CONFIG.socialUrl; a.removeAttribute("target"); }
  if (t === "contact") {
    if (CONFIG.contactUrl) a.href = CONFIG.contactUrl;
    else {
      a.removeAttribute("href"); a.removeAttribute("target");
      a.classList.add("is-off"); a.setAttribute("aria-disabled", "true"); a.title = "Em breve";
    }
  }
});

// Escolha do contato de WhatsApp (abre ao clicar em qualquer botão de WhatsApp)
const waModal = document.createElement("div");
waModal.className = "wa-modal";
waModal.innerHTML = `
  <div class="wa-modal__box" role="dialog" aria-modal="true" aria-label="Escolha um contato">
    <button class="wa-modal__close" type="button" aria-label="Fechar">×</button>
    <p class="eyebrow">WhatsApp</p>
    <h3>Escolha um atendente</h3>
    <div class="wa-modal__list"></div>
  </div>`;
document.body.appendChild(waModal);
const waList = waModal.querySelector(".wa-modal__list");
const closeWa = () => waModal.classList.remove("is-open");
waModal.addEventListener("click", (e) => { if (e.target === waModal || e.target.closest(".wa-modal__close")) closeWa(); });
document.addEventListener("keydown", (e) => e.key === "Escape" && closeWa());

document.addEventListener("click", (e) => {
  const a = e.target.closest('[data-link="whatsapp"], #sendWhats');
  if (!a) return;
  e.preventDefault();
  const msg = new URL(a.href).searchParams.get("text") || "";
  waList.innerHTML = CONFIG.whatsappContacts
    .map((c, i) => `<a href="${waLink(c.number, msg)}" target="_blank" rel="noopener" class="glossy glossy--pill${i === 0 ? "" : " glossy--dark"}"><span class="ico">✆</span>${c.label} · ${c.display}</a>`)
    .join("");
  waModal.classList.add("is-open");
});
waList.addEventListener("click", (e) => e.target.closest("a") && setTimeout(closeWa, 100));
