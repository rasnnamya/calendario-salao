// DADOS DO SISTEMA
let dataAtual = new Date()
let dataSelecionada = null
let horarioSelecionado = null
let servicoSelecionado = null
let profissionalSelecionado = null
let agendamentos = []

// DADOS PREMIUM
const servicos = [
  { id: 1, nome: "Corte", icone: "fa-cut", preco: 50, duracao: 60, cor: "#C6A43F" },
  { id: 2, nome: "Coloração", icone: "fa-palette", preco: 120, duracao: 120, cor: "#D4A5A5" },
  { id: 3, nome: "Escova", icone: "fa-wind", preco: 40, duracao: 45, cor: "#C6A43F" },
  { id: 4, nome: "Manicure", icone: "fa-hand-peace", preco: 35, duracao: 40, cor: "#D4A5A5" },
  { id: 5, nome: "Pedicure", icone: "fa-foot", preco: 35, duracao: 40, cor: "#D4A5A5" },
  { id: 6, nome: "Penteado", icone: "fa-crown", preco: 70, duracao: 60, cor: "#C6A43F" },
  { id: 7, nome: "Hidratação", icone: "fa-water", preco: 80, duracao: 90, cor: "#C6A43F" }
]

const profissionais = [
  { id: 1, nome: "Ana Silva", especialidade: "Cabeleireira", icone: "fa-female", avaliacao: 4.8 },
  { id: 2, nome: "Mariana Santos", especialidade: "Colorista", icone: "fa-female", avaliacao: 4.9 },
  { id: 3, nome: "Carla Oliveira", especialidade: "Manicure", icone: "fa-female", avaliacao: 4.7 },
  { id: 4, nome: "Fernanda Lima", especialidade: "Especialista", icone: "fa-female", avaliacao: 5.0 }
]

// CARREGAR DADOS
function carregarDados() {
  const saved = localStorage.getItem("agendamentos_novaessencia")
  if (saved) {
    try {
      agendamentos = JSON.parse(saved)
      atualizarListaAgendamentos()
    } catch (e) {
      console.error("Erro ao carregar dados:", e)
      agendamentos = []
    }
  }
}

// SALVAR DADOS
function salvarDados() {
  localStorage.setItem("agendamentos_novaessencia", JSON.stringify(agendamentos))
  atualizarListaAgendamentos()
}

// GERAR CALENDÁRIO
function gerarCalendario() {
  const calendario = document.getElementById("calendario")
  const mesAno = document.getElementById("mesAno")
  
  if (!calendario) return
  
  calendario.innerHTML = ""

  const ano = dataAtual.getFullYear()
  const mes = dataAtual.getMonth()
  
  const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", 
                 "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
  
  mesAno.textContent = `${meses[mes]} ${ano}`

  // Dias da semana
  const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
  diasSemana.forEach(dia => {
    const div = document.createElement("div")
    div.textContent = dia
    div.className = "calendar-day-header"
    calendario.appendChild(div)
  })

  const primeiroDia = new Date(ano, mes, 1).getDay()
  const diasNoMes = new Date(ano, mes + 1, 0).getDate()
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  // Espaços vazios
  for (let i = 0; i < primeiroDia; i++) {
    const vazio = document.createElement("div")
    calendario.appendChild(vazio)
  }

  // Dias do mês
  for (let dia = 1; dia <= diasNoMes; dia++) {
    const data = new Date(ano, mes, dia)
    const diaSemana = data.getDay()
    const botao = document.createElement("button")
    botao.textContent = dia
    botao.className = "calendar-day"

    // Domingo fechado, Segunda fechado
    if (diaSemana === 0 || diaSemana === 1) {
      botao.classList.add("disabled")
      botao.disabled = true
      botao.title = "Dia não disponível para agendamento"
    }

    // Verificar se já passou
    if (data < hoje) {
      botao.classList.add("disabled")
      botao.disabled = true
      botao.title = "Não é possível agendar em datas passadas"
    }

    // Destacar hoje
    if (dia === hoje.getDate() && mes === hoje.getMonth() && ano === hoje.getFullYear()) {
      botao.classList.add("today")
    }

    // Verificar se tem muitos agendamentos neste dia
    const dataStr = data.toLocaleDateString()
    const agendamentosNoDia = agendamentos.filter(ag => ag.data === dataStr).length
    if (agendamentosNoDia >= 20) {
      botao.classList.add("full")
      botao.disabled = true
      botao.title = "Dia com agenda lotada"
    }

    botao.onclick = () => selecionarData(data, botao)
    calendario.appendChild(botao)
  }
}

// SELECIONAR DATA
function selecionarData(data, elemento) {
  document.querySelectorAll(".calendar-day").forEach(btn => {
    btn.classList.remove("selected")
  })
  elemento.classList.add("selected")
  dataSelecionada = data
  
  // Resetar seleções dependentes
  horarioSelecionado = null
  profissionalSelecionado = null
  
  // Limpar horários antigos
  const horariosGrid = document.getElementById("horariosGrid")
  if (horariosGrid) horariosGrid.remove()
  
  // Habilitar próximo passo
  const nextBtn = document.getElementById("nextStep1")
  if (nextBtn) nextBtn.disabled = false
  
  // Scroll suave para próximo passo
  setTimeout(() => {
    document.querySelector(".progress-step.active")?.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'center' 
    })
  }, 100)
}

// GERAR HORÁRIOS (baseado na data e profissional)
function gerarHorarios() {
  if (!dataSelecionada || !profissionalSelecionado) return []
  
  const horarios = []
  const dataStr = dataSelecionada.toLocaleDateString()
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  
  // Verificar se a data é hoje para não mostrar horários passados
  const isHoje = dataSelecionada.toDateString() === hoje.toDateString()
  const horaAtual = new Date().getHours()
  
  // Buscar agendamentos deste profissional neste dia
  const agendamentosDoDia = agendamentos.filter(ag => 
    ag.data === dataStr && 
    ag.profissional === profissionalSelecionado.nome
  )
  
  const horariosOcupados = agendamentosDoDia.map(ag => ag.horario)
  
  // Gerar horários das 9h às 20h
  for (let hora = 9; hora <= 20; hora++) {
    const horario = `${hora.toString().padStart(2, '0')}:00`
    
    // Não mostrar horários que já passaram (se for hoje)
    if (isHoje && hora <= horaAtual) continue
    
    // Verificar conflito com horários ocupados
    if (!horariosOcupados.includes(horario)) {
      horarios.push(horario)
    }
  }
  
  return horarios
}

// ATUALIZAR GRID DE HORÁRIOS NA TELA
function atualizarGridHorarios() {
  const horarios = gerarHorarios()
  const step3Card = document.getElementById("step3")?.querySelector(".card")
  
  if (!step3Card) return
  
  // Remover grid antigo se existir
  const existingGrid = document.getElementById("horariosGrid")
  if (existingGrid) existingGrid.remove()
  
  // Criar novo grid
  const horariosDiv = document.createElement("div")
  horariosDiv.className = "horarios-grid"
  horariosDiv.id = "horariosGrid"
  
  if (horarios.length === 0) {
    horariosDiv.innerHTML = '<div class="empty-state">Nenhum horário disponível para este profissional nesta data</div>'
  } else {
    horarios.forEach(horario => {
      const btn = document.createElement("button")
      btn.textContent = horario
      btn.className = "horario-btn"
      btn.onclick = () => {
        document.querySelectorAll(".horario-btn").forEach(b => b.classList.remove("selected"))
        btn.classList.add("selected")
        horarioSelecionado = horario
        
        // Habilitar botão próximo do passo 3
        const nextBtn = document.getElementById("nextStep3")
        if (nextBtn) nextBtn.disabled = false
      }
      horariosDiv.appendChild(btn)
    })
  }
  
  // Inserir antes do button-group
  const buttonGroup = step3Card.querySelector(".button-group")
  if (buttonGroup) {
    step3Card.insertBefore(horariosDiv, buttonGroup)
  } else {
    step3Card.appendChild(horariosDiv)
  }
}

// GERAR GRID DE SERVIÇOS
function gerarServicosGrid() {
  const grid = document.getElementById("servicosGrid")
  if (!grid) return
  
  grid.innerHTML = ""
  
  servicos.forEach(servico => {
    const card = document.createElement("div")
    card.className = "servico-card"
    card.innerHTML = `
      <i class="fas ${servico.icone}"></i>
      <h4>${servico.nome}</h4>
      <div class="preco">R$ ${servico.preco}</div>
      <div class="duracao">${servico.duracao} min</div>
    `
    card.onclick = () => selecionarServico(servico, card)
    grid.appendChild(card)
  })
}

// SELECIONAR SERVIÇO
function selecionarServico(servico, elemento) {
  document.querySelectorAll(".servico-card").forEach(card => {
    card.classList.remove("selected")
  })
  elemento.classList.add("selected")
  servicoSelecionado = servico
  
  const nextBtn = document.getElementById("nextStep2")
  if (nextBtn) nextBtn.disabled = false
}

// GERAR GRID DE PROFISSIONAIS
function gerarProfissionaisGrid() {
  const grid = document.getElementById("profissionaisGrid")
  if (!grid) return
  
  grid.innerHTML = ""
  
  profissionais.forEach(prof => {
    const card = document.createElement("div")
    card.className = "profissional-card"
    card.innerHTML = `
      <i class="fas ${prof.icone}"></i>
      <h4>${prof.nome}</h4>
      <div class="especialidade">${prof.especialidade}</div>
      <div class="avaliacao">⭐ ${prof.avaliacao}</div>
    `
    card.onclick = () => selecionarProfissional(prof, card)
    grid.appendChild(card)
  })
}

// SELECIONAR PROFISSIONAL
function selecionarProfissional(prof, elemento) {
  document.querySelectorAll(".profissional-card").forEach(card => {
    card.classList.remove("selected")
  })
  elemento.classList.add("selected")
  profissionalSelecionado = prof
  
  // Resetar horário selecionado
  horarioSelecionado = null
  
  // Atualizar grid de horários baseado no profissional selecionado
  atualizarGridHorarios()
  
  // Desabilitar próximo passo até escolher horário
  const nextBtn = document.getElementById("nextStep3")
  if (nextBtn) nextBtn.disabled = true
}

// NAVEGAÇÃO ENTRE PASSOS
function nextStep(step) {
  // Validações antes de avançar
  if (step === 2 && !dataSelecionada) {
    alert("Por favor, selecione uma data primeiro")
    return
  }
  if (step === 3 && !servicoSelecionado) {
    alert("Por favor, selecione um serviço")
    return
  }
  if (step === 4 && !profissionalSelecionado) {
    alert("Por favor, selecione um profissional")
    return
  }
  if (step === 4 && !horarioSelecionado) {
    alert("Por favor, selecione um horário")
    return
  }
  
  // Esconder passo anterior
  const prevStep = document.getElementById(`step${step-1}`)
  const currentStep = document.getElementById(`step${step}`)
  
  if (prevStep) prevStep.classList.remove("active")
  if (currentStep) currentStep.classList.add("active")
  
  // Atualizar barra de progresso
  document.querySelectorAll(".progress-step").forEach((el, idx) => {
    if (idx < step) {
      el.classList.add("active")
    } else {
      el.classList.remove("active")
    }
  })
  
  // Se for passo 4, atualizar resumo
  if (step === 4) {
    atualizarResumo()
  }
  
  // Scroll suave para o topo
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function prevStep(step) {
  const currentStep = document.getElementById(`step${step}`)
  const prevStep = document.getElementById(`step${step-1}`)
  
  if (currentStep) currentStep.classList.remove("active")
  if (prevStep) prevStep.classList.add("active")
  
  // Atualizar barra de progresso
  document.querySelectorAll(".progress-step").forEach((el, idx) => {
    if (idx < step-1) {
      el.classList.add("active")
    } else {
      el.classList.remove("active")
    }
  })
  
  // Scroll suave para o topo
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ATUALIZAR RESUMO
function atualizarResumo() {
  const resumo = document.getElementById("resumoAgendamento")
  if (!resumo) return
  
  resumo.innerHTML = `
    <div class="resumo-item">
      <span class="resumo-label">📅 Data:</span>
      <span>${dataSelecionada.toLocaleDateString()}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">⏰ Horário:</span>
      <span>${horarioSelecionado}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">💇 Serviço:</span>
      <span>${servicoSelecionado.nome} - R$ ${servicoSelecionado.preco}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">👩 Profissional:</span>
      <span>${profissionalSelecionado.nome}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">⏱️ Duração:</span>
      <span>${servicoSelecionado.duracao} minutos</span>
    </div>
  `
}

// VALIDAR WHATSAPP
function validarWhatsApp(telefone) {
  if (!telefone) return true // Campo opcional
  const regex = /^\(?[1-9]{2}\)? ?9[0-9]{4}-?[0-9]{4}$/
  return regex.test(telefone)
}

// CONFIRMAR AGENDAMENTO
function confirmarAgendamento() {
  const nome = document.getElementById("nomeCliente")?.value.trim()
  const telefone = document.getElementById("telefoneCliente")?.value.trim()
  
  if (!nome) {
    alert("Por favor, digite seu nome completo")
    document.getElementById("nomeCliente")?.focus()
    return
  }
  
  if (telefone && !validarWhatsApp(telefone)) {
    alert("Por favor, digite um número de WhatsApp válido (ex: 11999999999)")
    return
  }
  
  // Verificar duplo agendamento (última validação)
  const conflito = agendamentos.some(ag => 
    ag.data === dataSelecionada.toLocaleDateString() && 
    ag.horario === horarioSelecionado &&
    ag.profissional === profissionalSelecionado.nome
  )
  
  if (conflito) {
    alert("Este horário acabou de ser ocupado! Por favor, escolha outro horário.")
    // Voltar para passo 3
    prevStep(4)
    atualizarGridHorarios()
    return
  }
  
  const novoAgendamento = {
    id: Date.now(),
    nome: nome,
    telefone: telefone || "",
    data: dataSelecionada.toLocaleDateString(),
    dataObj: dataSelecionada.toISOString(),
    horario: horarioSelecionado,
    servico: servicoSelecionado.nome,
    servicoId: servicoSelecionado.id,
    profissional: profissionalSelecionado.nome,
    preco: servicoSelecionado.preco,
    duracao: servicoSelecionado.duracao,
    criadoEm: new Date().toISOString()
  }
  
  agendamentos.push(novoAgendamento)
  
  // Ordenar por data
  agendamentos.sort((a, b) => new Date(a.dataObj) - new Date(b.dataObj))
  
  salvarDados()
  
  // Mostrar modal
  const modalMensagem = document.getElementById("modalMensagem")
  if (modalMensagem) {
    modalMensagem.innerHTML = `
      <strong>${nome}</strong>, seu agendamento foi confirmado!<br><br>
      <strong>${servicoSelecionado.nome}</strong><br>
      com <strong>${profissionalSelecionado.nome}</strong><br>
      ${dataSelecionada.toLocaleDateString()} às ${horarioSelecionado}
    `
  }
  
  const modal = document.getElementById("modal")
  if (modal) modal.style.display = "flex"
  
  // Resetar formulário
  resetarAgendamento()
  
  // Recarregar calendário para atualizar dias lotados
  gerarCalendario()
}

// RESETAR FORMULÁRIO
function resetarAgendamento() {
  dataSelecionada = null
  horarioSelecionado = null
  servicoSelecionado = null
  profissionalSelecionado = null
  
  // Resetar botões
  const next1 = document.getElementById("nextStep1")
  const next2 = document.getElementById("nextStep2")
  const next3 = document.getElementById("nextStep3")
  
  if (next1) next1.disabled = true
  if (next2) next2.disabled = true
  if (next3) next3.disabled = true
  
  // Limpar inputs
  const nomeInput = document.getElementById("nomeCliente")
  const telefoneInput = document.getElementById("telefoneCliente")
  if (nomeInput) nomeInput.value = ""
  if (telefoneInput) telefoneInput.value = ""
  
  // Resetar seleções visuais
  document.querySelectorAll(".calendar-day.selected").forEach(el => {
    el.classList.remove("selected")
  })
  document.querySelectorAll(".servico-card.selected").forEach(el => {
    el.classList.remove("selected")
  })
  document.querySelectorAll(".profissional-card.selected").forEach(el => {
    el.classList.remove("selected")
  })
  document.querySelectorAll(".horario-btn.selected").forEach(el => {
    el.classList.remove("selected")
  })
  
  // Remover grid de horários
  const horariosGrid = document.getElementById("horariosGrid")
  if (horariosGrid) horariosGrid.remove()
  
  // Voltar ao passo 1
  document.querySelectorAll(".step-content").forEach((step, idx) => {
    if (idx === 0) step.classList.add("active")
    else step.classList.remove("active")
  })
  
  document.querySelectorAll(".progress-step").forEach((el, idx) => {
    if (idx === 0) el.classList.add("active")
    else el.classList.remove("active")
  })
  
  // Scroll para o topo
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ATUALIZAR LISTA DE AGENDAMENTOS
function atualizarListaAgendamentos() {
  const container = document.getElementById("listaAgendamentos")
  if (!container) return
  
  if (agendamentos.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-calendar-plus"></i>
        <p>Nenhum agendamento por enquanto</p>
      </div>
    `
    return
  }
  
  container.innerHTML = ""
  agendamentos.forEach(ag => {
    const div = document.createElement("div")
    div.className = "agendamento-item"
    div.innerHTML = `
      <div class="agendamento-info">
        <h4>${escapeHtml(ag.nome)}</h4>
        <p>${ag.servico} • ${ag.profissional}</p>
        <p>${ag.data} às ${ag.horario}</p>
      </div>
      <button class="btn-cancelar" onclick="cancelarAgendamento(${ag.id})">
        <i class="fas fa-trash"></i> Cancelar
      </button>
    `
    container.appendChild(div)
  })
}

// ESCAPE HTML para segurança
function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// CANCELAR AGENDAMENTO
function cancelarAgendamento(id) {
  if (confirm("Tem certeza que deseja cancelar este agendamento?")) {
    agendamentos = agendamentos.filter(ag => ag.id !== id)
    salvarDados()
    gerarCalendario()
  }
}

// EXPORTAR PDF com tratamento de erro
async function exportarPDF() {
  if (agendamentos.length === 0) {
    alert("Não há agendamentos para exportar")
    return
  }
  
  // Mostrar loading
  const btnExport = document.querySelector('.btn-export')
  const originalText = btnExport?.innerHTML
  if (btnExport) {
    btnExport.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gerando...'
    btnExport.disabled = true
  }
  
  try {
    const element = document.createElement("div")
    element.innerHTML = `
      <div style="padding: 20px; font-family: 'Inter', Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #C6A43F; margin-bottom: 5px;">Nova Essência</h1>
          <p style="color: #666;">Relatório de Agendamentos</p>
          <hr style="border-color: #C6A43F;">
        </div>
        <p style="margin-bottom: 20px;">Gerado em: ${new Date().toLocaleString()}</p>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #C6A43F; color: white;">
              <th style="padding: 10px; border: 1px solid #ddd;">Cliente</th>
              <th style="padding: 10px; border: 1px solid #ddd;">Serviço</th>
              <th style="padding: 10px; border: 1px solid #ddd;">Profissional</th>
              <th style="padding: 10px; border: 1px solid #ddd;">Data/Hora</th>
            </tr>
          </thead>
          <tbody>
            ${agendamentos.map(ag => `
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(ag.nome)}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${ag.servico}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${ag.profissional}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${ag.data} ${ag.horario}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <hr style="margin: 20px 0;">
        <p><strong>Total:</strong> ${agendamentos.length} agendamento(s)</p>
        <p style="font-size: 12px; color: #999; margin-top: 30px;">Documento gerado pelo Sistema Nova Essência</p>
      </div>
    `
    
    await html2pdf().set({
      margin: 0.5,
      filename: `agendamentos_novaessencia_${new Date().toISOString().split('T')[0]}.pdf`,
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    }).from(element).save()
    
  } catch (error) {
    console.error("Erro ao gerar PDF:", error)
    alert("Erro ao gerar PDF. Tente novamente.")
  } finally {
    if (btnExport) {
      btnExport.innerHTML = originalText
      btnExport.disabled = false
    }
  }
}

// MODO ESCURO/CLARO
function toggleTheme() {
  const html = document.documentElement
  const currentTheme = html.getAttribute('data-theme')
  const themeToggle = document.getElementById("themeToggle")
  
  if (currentTheme === 'dark') {
    html.removeAttribute('data-theme')
    localStorage.setItem('theme', 'light')
    if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-moon"></i>'
  } else {
    html.setAttribute('data-theme', 'dark')
    localStorage.setItem('theme', 'dark')
    if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>'
  }
}

function carregarTheme() {
  const savedTheme = localStorage.getItem('theme')
  const themeToggle = document.getElementById("themeToggle")
  
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
    if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>'
  } else {
    if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-moon"></i>'
  }
}

// FECHAR MODAL
function fecharModal() {
  const modal = document.getElementById("modal")
  if (modal) modal.style.display = "none"
}

// Fechar modal clicando fora
window.onclick = function(event) {
  const modal = document.getElementById("modal")
  if (event.target === modal) {
    fecharModal()
  }
}

// NAVEGAÇÃO DOS MESES
function proximoMes() {
  dataAtual.setMonth(dataAtual.getMonth() + 1)
  gerarCalendario()
}

function mesAnterior() {
  dataAtual.setMonth(dataAtual.getMonth() - 1)
  gerarCalendario()
}

// EVENT LISTENERS
document.addEventListener("DOMContentLoaded", () => {
  const next1 = document.getElementById("nextStep1")
  const next2 = document.getElementById("nextStep2")
  const next3 = document.getElementById("nextStep3")
  const themeToggle = document.getElementById("themeToggle")
  
  if (next1) next1.onclick = () => nextStep(2)
  if (next2) next2.onclick = () => nextStep(3)
  if (next3) next3.onclick = () => nextStep(4)
  if (themeToggle) themeToggle.onclick = toggleTheme
})

// INICIALIZAR
function init() {
  carregarTheme()
  carregarDados()
  gerarCalendario()
  gerarServicosGrid()
  gerarProfissionaisGrid()
}

// Iniciar quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}