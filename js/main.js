// As LPs atuais enviam o lead para /api/lead.php.
// Troque a URL se o CRM for outro. No sucesso, a página dispara
// dataLayer { event: "generate_lead", empreendimento } para o GTM.
const LEAD_ENDPOINT = "https://lps-vitale-api-leads-vitale.es1vsl.easypanel.host/api/lead";

const nomes = {
  arbore: "Árbore",
  walk: "Walk",
  park: "Park",
  ajuda: "ajuda para escolher"
};

const menu = document.querySelector("#menu");
const toggle = document.querySelector(".nav-toggle");

toggle.addEventListener("click", () => {
  const open = menu.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.querySelector(".visually-hidden").textContent = open ? "Fechar menu" : "Abrir menu";
});

menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

const navLinks = [...document.querySelectorAll(".nav a[href^='#']")];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-45% 0px -45% 0px" });

document.querySelectorAll("#arbore, #walk, #park, #comparar, #contato").forEach((section) => spy.observe(section));

const dock = document.querySelector(".dock");
const contato = document.querySelector("#contato");
if (dock && contato) {
  const dockWatch = new IntersectionObserver(([entry]) => {
    dock.classList.toggle("is-hidden", entry.isIntersecting);
  }, { threshold: 0.15 });
  dockWatch.observe(contato);
}

function selectProduct(id) {
  const input = document.querySelector(`input[name="empreendimento"][value="${id}"]`);
  if (input) input.checked = true;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-lead]");
  if (!button) return;
  selectProduct(button.dataset.lead);
  contato.scrollIntoView({ behavior: "smooth", block: "start" });
  const nome = contato.querySelector("input[name='nome']");
  window.setTimeout(() => nome.focus({ preventScroll: true }), 400);
});

const params = new URLSearchParams(location.search);
["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"].forEach((key) => {
  const field = document.querySelector(`input[name="${key}"]`);
  if (field) field.value = params.get(key) || "";
});
document.querySelector("input[name='pagina']").value = location.href;

const produto = (params.get("produto") || "").toLowerCase();
if (["arbore", "walk", "park"].includes(produto)) {
  selectProduct(produto);
  const section = document.querySelector(`#${produto}`);
  if (section) {
    window.requestAnimationFrame(() => section.scrollIntoView({ block: "start" }));
  }
}

const phone = document.querySelector("input[name='telefone']");
phone.addEventListener("input", () => {
  const digits = phone.value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 3) {
    phone.value = digits ? `(${digits}` : "";
    return;
  }
  if (digits.length < 7) {
    phone.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return;
  }
  if (digits.length <= 10) {
    phone.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return;
  }
  phone.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
});

const form = document.querySelector("#lead-form");
const errorBox = document.querySelector("#form-error");
const successBox = document.querySelector("#form-success");

function showError(message) {
  errorBox.hidden = false;
  errorBox.textContent = message;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;

  if (form.company.value) return;

  const data = new FormData(form);
  const nome = String(data.get("nome") || "").trim();
  const email = String(data.get("email") || "").trim();
  const telefone = String(data.get("telefone") || "");
  const digits = telefone.replace(/\D/g, "");

  if (nome.length < 3) {
    showError("Escreva seu nome completo.");
    return;
  }
  if (digits.length < 10 || digits.length > 11) {
    showError("Confira o WhatsApp com DDD.");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Confira o e-mail.");
    return;
  }
  if (!form.consentimento.checked) {
    showError("Precisamos da sua autorização para entrar em contato.");
    return;
  }

  const submit = form.querySelector("[type='submit']");
  submit.disabled = true;
  submit.textContent = "Enviando…";

  try {
    const response = await fetch(LEAD_ENDPOINT, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("fail");

    const produtoNome = nomes[data.get("empreendimento")] || "os empreendimentos";
    document.querySelector("#success-text").textContent =
      `Um consultor da Vitale entra em contato sobre ${produtoNome}. Se preferir falar agora, ligue para a construtora.`;
    form.hidden = true;
    successBox.hidden = false;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "generate_lead",
      empreendimento: data.get("empreendimento")
    });
  } catch (error) {
    showError("Não foi possível enviar agora. Ligue para (21) 96890-1914 e diga se o seu interesse é Árbore, Walk ou Park.");
    submit.disabled = false;
    submit.textContent = "Quero ser atendido agora";
  }
});
