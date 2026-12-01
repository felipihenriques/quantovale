// Grupos (1º em destaque neon violeta, demais em vidro fumê que acende no hover)
document.getElementById("lista-grupos").innerHTML = CONFIG.groups
  .map((url, i) => `<a href="${url}" target="_blank" rel="noopener" class="glossy glossy--pill${i === 0 ? "" : " glossy--dark"}"><span class="ico">🔗</span>Grupo ${i + 1}</a>`)
  .join("");
