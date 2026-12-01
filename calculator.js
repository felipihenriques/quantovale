// Calculadora: cards, vínculos/desconto e resumo
// Cards
CONFIG.items.forEach((item, idx) => {
  const color = COLORS[idx % COLORS.length];
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <div class="card__top">
      <span class="eyebrow">${String(idx + 1).padStart(2, "0")}</span>
      <span class="tag">${priceLabel(item)}${item.max < 1 ? " / un." : ""}</span>
    </div>
    <h3>${item.name}</h3>
    <div class="stepper stepper--glossy">
      <button type="button" class="glossy glossy--round glossy--dark" data-act="-" aria-label="Diminuir">−</button>
      <input type="number" min="0" value="0" inputmode="numeric" aria-label="Quantidade de ${item.name}">
      <button type="button" class="glossy glossy--round" data-act="+" aria-label="Aumentar">+</button>
    </div>
    <p class="card__sub">Subtotal <strong>${brl(0)}</strong></p>`;

  const input = card.querySelector("input");
  const sub = card.querySelector("strong");
  const set = (n) => {
    n = toInt(n);
    qty[item.id] = n;
    input.value = n;
    sub.textContent = fmt(n * item.min, n * item.max);
    card.classList.toggle("is-active", n > 0);
    update();
  };
  card.querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => set(qty[item.id] + (b.dataset.act === "+" ? 1 : -1)))
  );
  input.addEventListener("input", () => set(input.value));
  item._set = set;
  grid.appendChild(card);
});

// Vínculos
const linksInput = $("links"), exclInput = $("excluded"), exclWrap = $("excludedWrap");
const links = { total: 0, excluded: 0 };

function setLinks(total, excluded) {
  links.total = toInt(total);
  links.excluded = Math.min(toInt(excluded), links.total);
  linksInput.value = links.total;
  exclInput.value = links.excluded;
  exclWrap.classList.toggle("is-disabled", links.total === 0);
  update();
}
document.querySelectorAll("[data-field]").forEach((box) => {
  const field = box.dataset.field;
  box.querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => {
      const d = b.dataset.act === "+" ? 1 : -1;
      field === "links" ? setLinks(links.total + d, links.excluded) : setLinks(links.total, links.excluded + d);
    })
  );
});
linksInput.addEventListener("input", () => setLinks(linksInput.value, links.excluded));
exclInput.addEventListener("input", () => setLinks(links.total, exclInput.value));

function update() {
  let min = 0, max = 0;
  const rows = [];
  CONFIG.items.forEach((i) => {
    const n = qty[i.id];
    if (!n) return;
    min += n * i.min; max += n * i.max;
    rows.push({ i, n });
  });

  const pct = links.excluded > 0 ? CONFIG.discountPerExcluded : 0; // fixo, não acumula
  const fMin = min * (1 - pct), fMax = max * (1 - pct);

  totalEl.textContent = fmt(fMin, fMax);
  oldEl.textContent = pct > 0 && max > 0 ? fmt(min, max) : "";
  discEl.textContent = pct > 0
    ? `−${Math.round(pct * 100)}% · ${links.excluded} vínculo(s) excluído(s) de ${links.total}`
    : "";
  rangeEl.textContent = fMin === fMax ? "" : "Faixa estimada (mínimo – máximo)";
  listEl.innerHTML = rows.length
    ? rows.map(({ i, n }) => `<li><span>${n}× ${i.name}</span><span>${fmt(n * i.min, n * i.max)}</span></li>`).join("")
    : `<li class="empty">Nenhum item adicionado.</li>`;

  const linkTxt = links.total ? `\nVínculos: ${links.total} (excluídos: ${links.excluded})` : "";
  const discTxt = pct > 0 ? `\nDesconto: ${Math.round(pct * 100)}% (valor sem desconto: ${fmt(min, max)})` : "";
  const msg = rows.length
    ? `Olá! Quero avaliar minha conta:\n\n${rows.map(({ i, n }) => `• ${n}x ${i.name}`).join("\n")}${linkTxt}${discTxt}\n\nValor estimado: ${totalEl.textContent}`
    : "Olá! Quero avaliar minha conta.";
  whatsBtn.href = whatsUrl(msg);
}

$("reset").addEventListener("click", () => { CONFIG.items.forEach((i) => i._set(0)); setLinks(0, 0); });
$("year").textContent = new Date().getFullYear();
update();
