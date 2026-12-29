const nomes = {
  arbore: "Árbore",
  walk: "Walk",
  park: "Park",
  ajuda: "o empreendimento ideal"
};

const produto = (new URLSearchParams(location.search).get("produto") || "").toLowerCase();
const nome = nomes[produto];

if (nome) {
  document.querySelector("#thanks-text").textContent =
    `Recebemos seus dados. Em breve um consultor da Vitale fala com você sobre ${nome}, as plantas e a condição de entrada.`;
}
