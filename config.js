/* ==========================================================
   CONFIGURAÇÃO — edite aqui links e preços do site
   ========================================================== */
const CONFIG = {
  // Contatos do WhatsApp (DDI + DDD + número, só números)
  whatsappContacts: [
    { label: "Atendimento 1", number: "5583920011445", display: "+55 83 92001-1445" },
    { label: "Atendimento 2", number: "5583921600779", display: "+55 83 92160-0779" },
  ],
  // "Redes" leva para a seção dos grupos de WhatsApp
  socialUrl: "#grupos",
  // Contato desabilitado (deixe "" para manter desabilitado)
  contactUrl: "",

  // Grupos de CODM no WhatsApp
  groups: [
    "https://chat.whatsapp.com/Gne1e6dLRDn6p6gWUEUeHy?mode=gi_t",
    "https://chat.whatsapp.com/Ihu6995sLwJGtU3jojpmMW?mode=gi_t",
    "https://chat.whatsapp.com/CRT6tPlr5EtDzvgRznzVwz?mode=gi_t",
    "https://chat.whatsapp.com/JKhi5KezXVg54bb4tsBLyx?mode=gi_t",
  ],

  // Desconto por vínculo excluído (0.40 = 40%). Fixo: aplicado uma única vez se houver 1 ou mais excluídos.
  discountPerExcluded: 0.40,

  // Categorias. Use "min" e "max" para faixas de preço.
  items: [
    { id: "personagem-mitico",   name: "Personagem Mítico",   min: 50,   max: 100 },
    { id: "arma-mitica",         name: "Arma Mítica",         min: 100,  max: 100 },
    { id: "personagem-lendario", name: "Personagem Lendário", min: 70,   max: 70 },
    { id: "arma-lendaria",       name: "Arma Lendária",       min: 50,   max: 50 },
    { id: "armas-epicas",        name: "Armas Épicas",        min: 0.20, max: 0.20 },
    { id: "armas-azuis",         name: "Armas Azuis",         min: 0.05, max: 0.05 },
  ],
};
