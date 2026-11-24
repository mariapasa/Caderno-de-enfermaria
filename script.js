const CHAVE = "caderno-enfermaria-v1";

let pacientes = carregarDados();

const form = document.getElementById("form-paciente");
const lista = document.getElementById("lista");
const busca = document.getElementById("busca");
const tituloForm = document.getElementById("titulo-form");

function carregarDados() {
  const salvos = localStorage.getItem(CHAVE);
  return salvos ? JSON.parse(salvos) : [];
}

function gravarDados() {
  localStorage.setItem(CHAVE, JSON.stringify(pacientes));
}

function limparFormulario() {
  form.reset();
  document.getElementById("id").value = "";
  tituloForm.textContent = "Novo paciente";
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const idExistente = document.getElementById("id").value;

  const registro = {
    id: idExistente || Date.now().toString(),
    codigo: document.getElementById("codigo").value.trim(),
    leito: document.getElementById("leito").value.trim(),
    internacao: document.getElementById("internacao").value,
    diagnostico: document.getElementById("diagnostico").value.trim(),
    anotacoes: document.getElementById("anotacoes").value.trim(),
    atualizado: new Date().toLocaleString("pt-BR")
  };

  if (idExistente) {
    pacientes = pacientes.map((p) => (p.id === idExistente ? registro : p));
  } else {
    pacientes.push(registro);
  }

  gravarDados();
  limparFormulario();
  mostrarLista();
});

document.getElementById("cancelar").addEventListener("click", limparFormulario);

function editarPaciente(id) {
  const p = pacientes.find((item) => item.id === id);
  if (!p) return;

  document.getElementById("id").value = p.id;
  document.getElementById("codigo").value = p.codigo;
  document.getElementById("leito").value = p.leito;
  document.getElementById("internacao").value = p.internacao;
  document.getElementById("diagnostico").value = p.diagnostico;
  document.getElementById("anotacoes").value = p.anotacoes;
  tituloForm.textContent = "Editar paciente";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function excluirPaciente(id) {
  const p = pacientes.find((item) => item.id === id);
  if (!p) return;

  if (confirm(`Excluir o registro do paciente ${p.codigo}?`)) {
    pacientes = pacientes.filter((item) => item.id !== id);
    gravarDados();
    mostrarLista();
  }
}

function mostrarLista() {
  const termo = busca.value.trim().toLowerCase();

  const filtrados = pacientes.filter((p) =>
    [p.codigo, p.leito, p.diagnostico].join(" ").toLowerCase().includes(termo)
  );

  lista.innerHTML = "";

  if (filtrados.length === 0) {
    const vazio = document.createElement("p");
    vazio.textContent = "Nenhum paciente encontrado.";
    lista.appendChild(vazio);
    return;
  }

  filtrados.forEach((p) => {
    const bloco = document.createElement("div");
    bloco.className = "paciente";

    const titulo = document.createElement("h3");
    titulo.textContent = `${p.codigo} | Leito ${p.leito || "-"}`;

    const diag = document.createElement("p");
    diag.textContent = `Diagnóstico: ${p.diagnostico || "-"}`;

    const data = document.createElement("p");
    data.textContent = `Internação: ${p.internacao || "-"}`;

    const notas = document.createElement("p");
    notas.textContent = p.anotacoes || "";

    const atualizado = document.createElement("p");
    atualizado.textContent = `Atualizado em: ${p.atualizado || "-"}`;
    atualizado.style.color = "#666";
    atualizado.style.fontSize = "0.85rem";

    const botoes = document.createElement("div");
    botoes.className = "botoes";

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.className = "btn-editar";
    btnEditar.addEventListener("click", () => editarPaciente(p.id));

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.className = "btn-excluir";
    btnExcluir.addEventListener("click", () => excluirPaciente(p.id));

    botoes.appendChild(btnEditar);
    botoes.appendChild(btnExcluir);

    bloco.append(titulo, diag, data, notas, atualizado, botoes);
    lista.appendChild(bloco);
  });
}

busca.addEventListener("input", mostrarLista);

document.getElementById("exportar").addEventListener("click", () => {
  const conteudo = JSON.stringify(pacientes, null, 2);
  const blob = new Blob([conteudo], { type: "application/json" });
  const link = document.createElement("a");
  const hoje = new Date().toISOString().slice(0, 10);

  link.href = URL.createObjectURL(blob);
  link.download = `backup-caderno-${hoje}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("importar").addEventListener("change", (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = () => {
    try {
      const dados = JSON.parse(leitor.result);
      if (!Array.isArray(dados)) throw new Error("formato inválido");

      if (confirm("Isso substituirá os registros atuais deste navegador. Continuar?")) {
        pacientes = dados;
        gravarDados();
        mostrarLista();
        alert("Backup importado.");
      }
    } catch (erro) {
      alert("Não foi possível importar este arquivo. Verifique se é um backup do caderno.");
    }
    evento.target.value = "";
  };
  leitor.readAsText(arquivo);
});

mostrarLista();
