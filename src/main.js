import './style.css'
const deskImage = '/desk-reference.png'
import { createClient } from '@supabase/supabase-js'

const STORAGE_KEYS = {
  url: 'waldenir.supabase.url',
  key: 'waldenir.supabase.key',
}

const CATEGORY_META = {
  corrida: { label: 'Corrida', emoji: '🏃', accent: '#ffb200' },
  remedios: { label: 'Remédios', emoji: '💊', accent: '#76c0ff' },
  mercado: { label: 'Mercado', emoji: '🛒', accent: '#7fd36c' },
  afazeres: { label: 'Afazeres', emoji: '📌', accent: '#ff8fb1' },
}

const app = document.querySelector('#app')
app.innerHTML = `
  <div class="page-shell">
    <section class="cloud-panel card">
      <div class="cloud-header">
        <div class="cloud-title-wrap">
          <div class="cloud-icon">☁️</div>
          <div>
            <h1>Banco de Dados na Nuvem (Supabase)</h1>
            <p>Configure uma vez e use no PC ou no celular sem perder suas tarefas. Milagre raro, mas acontece.</p>
          </div>
        </div>
        <div id="connectionBadge" class="status-badge muted">Desconectado</div>
      </div>

      <div class="helper-box">
        <strong>Configuração rápida</strong>
        <ol>
          <li>Crie um projeto em <a href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a></li>
          <li>Abra <b>SQL Editor</b> e rode o arquivo <code>supabase-schema.sql</code></li>
          <li>Vá em <b>Settings → API</b> e copie a URL e a anon key</li>
          <li>Cole abaixo e clique em <b>Conectar</b></li>
        </ol>
      </div>

      <div class="fields-row">
        <label class="field">
          <span>Supabase URL</span>
          <input id="supabaseUrl" type="text" placeholder="https://seu-projeto.supabase.co" />
        </label>
        <label class="field">
          <span>Supabase Anon Key</span>
          <input id="supabaseKey" type="password" placeholder="cole sua anon key" />
        </label>
      </div>

      <div class="controls-row">
        <button id="connectBtn" class="btn btn-green">🔌 Conectar ao Banco</button>
        <button id="disconnectBtn" class="btn btn-red">✖ Desconectar</button>
        <button id="refreshBtn" class="btn btn-light">🔄 Recarregar da Nuvem</button>
        <div class="status-pill" id="syncStatus">Auto-Sync: OFF</div>
      </div>
    </section>

    <section class="workspace card" style="--desk-image: url('${deskImage}')">
      <div class="workspace-topbar">
        <div>
          <h2>Central de Corrida, Compras, Remédios e Afazeres</h2>
          <p>Tarefas penduradas. Clique para focar. Arraste para organizar. Delete apaga a selecionada.</p>
        </div>
        <div class="workspace-actions">
          <button id="newTextTaskBtn" class="btn btn-green">➕ Nova tarefa</button>
          <button id="newImageTaskBtn" class="btn btn-light">🖼️ Upload de imagem</button>
        </div>
      </div>

      <div class="desk-scene">
        <div class="floating-counts">
          <span class="count-chip" id="pendingCountChip">0 pendentes</span>
          <span class="count-chip archived-chip" id="archivedCountChip">0 arquivadas</span>
        </div>

        <div id="board" class="board" aria-label="quadro de tarefas"></div>

        <button id="archiveHolder" class="archive-holder" title="Abrir porta-arquivo">
          <div class="archive-label">ARQUIVOS</div>
          <div class="archive-stack"></div>
          <span id="archiveCount">0</span>
        </button>
      </div>
    </section>
  </div>

  <div id="taskModal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head">
        <h3 id="taskModalTitle">Nova tarefa</h3>
        <button class="icon-btn" data-close-modal="taskModal">✕</button>
      </div>
      <form id="taskForm" class="task-form">
        <div class="fields-row single-mobile">
          <label class="field">
            <span>Título</span>
            <input id="taskTitle" required maxlength="90" placeholder="Ex.: Comprar remédio da pressão" />
          </label>
          <label class="field small-field">
            <span>Categoria</span>
            <select id="taskCategory">
              <option value="corrida">Corrida</option>
              <option value="remedios">Remédios</option>
              <option value="mercado">Mercado</option>
              <option value="afazeres">Afazeres</option>
            </select>
          </label>
        </div>

        <label class="field">
          <span>Texto da tarefa</span>
          <textarea id="taskText" rows="4" placeholder="Escreva o que precisa ser feito"></textarea>
        </label>

        <div class="fields-row single-mobile">
          <label class="field">
            <span>Imagem do PC/celular</span>
            <input id="taskImage" type="file" accept="image/*" />
          </label>
          <label class="field image-preview-field">
            <span>Prévia</span>
            <div id="imagePreview" class="image-preview muted-box">Sem imagem</div>
          </label>
        </div>

        <div class="modal-footer">
          <button type="submit" class="btn btn-green">Salvar tarefa</button>
        </div>
      </form>
    </div>
  </div>

  <div id="focusModal" class="modal hidden">
    <div class="focus-shell">
      <div class="focus-topbar">
        <div>
          <h3 id="focusTitle">Tarefa em foco</h3>
          <p id="focusSubtitle">Pinte até 100% para arquivar. Fechar no meio salva a pintura.</p>
        </div>
        <div class="focus-actions">
          <div id="focusProgressBadge" class="status-badge">0%</div>
          <button id="clearPaintBtn" class="btn btn-light">🧽 Limpar pintura</button>
          <button id="closeFocusBtn" class="btn btn-red">Fechar</button>
        </div>
      </div>
      <div id="focusCanvasWrap" class="focus-canvas-wrap"></div>
      <div class="focus-help">Dica: Delete limpa a pintura atual. Delete de novo, sem pintura, apaga a tarefa. Esc fecha.</div>
    </div>
  </div>

  <div id="archiveModal" class="modal hidden">
    <div class="modal-card archive-modal-card">
      <div class="modal-head">
        <h3>Porta-arquivo</h3>
        <button class="icon-btn" data-close-modal="archiveModal">✕</button>
      </div>
      <div id="archiveList" class="archive-list"></div>
    </div>
  </div>
`

const state = {
  supabase: null,
  channel: null,
  tasks: [],
  selectedTaskId: null,
  focusTaskId: null,
  imageDataForForm: '',
  saveTimers: new Map(),
  drag: null,
  lastDbSyncAt: 0,
  focusSession: null,
}

const els = {
  connectionBadge: document.getElementById('connectionBadge'),
  syncStatus: document.getElementById('syncStatus'),
  supabaseUrl: document.getElementById('supabaseUrl'),
  supabaseKey: document.getElementById('supabaseKey'),
  connectBtn: document.getElementById('connectBtn'),
  disconnectBtn: document.getElementById('disconnectBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  board: document.getElementById('board'),
  archiveHolder: document.getElementById('archiveHolder'),
  archiveCount: document.getElementById('archiveCount'),
  pendingCountChip: document.getElementById('pendingCountChip'),
  archivedCountChip: document.getElementById('archivedCountChip'),
  taskModal: document.getElementById('taskModal'),
  taskModalTitle: document.getElementById('taskModalTitle'),
  taskForm: document.getElementById('taskForm'),
  taskTitle: document.getElementById('taskTitle'),
  taskCategory: document.getElementById('taskCategory'),
  taskText: document.getElementById('taskText'),
  taskImage: document.getElementById('taskImage'),
  imagePreview: document.getElementById('imagePreview'),
  focusModal: document.getElementById('focusModal'),
  focusTitle: document.getElementById('focusTitle'),
  focusSubtitle: document.getElementById('focusSubtitle'),
  focusProgressBadge: document.getElementById('focusProgressBadge'),
  focusCanvasWrap: document.getElementById('focusCanvasWrap'),
  archiveModal: document.getElementById('archiveModal'),
  archiveList: document.getElementById('archiveList'),
  clearPaintBtn: document.getElementById('clearPaintBtn'),
  closeFocusBtn: document.getElementById('closeFocusBtn'),
  newTextTaskBtn: document.getElementById('newTextTaskBtn'),
  newImageTaskBtn: document.getElementById('newImageTaskBtn'),
}

hydrateStoredCredentials()
bindEvents()
autoConnectIfPossible()
render()

function bindEvents() {
  els.connectBtn.addEventListener('click', connectToSupabase)
  els.disconnectBtn.addEventListener('click', disconnectSupabase)
  els.refreshBtn.addEventListener('click', () => loadTasks(true))
  els.archiveHolder.addEventListener('click', openArchiveModal)
  els.taskForm.addEventListener('submit', onSubmitTask)
  els.taskImage.addEventListener('change', onImageFileSelected)
  els.newTextTaskBtn.addEventListener('click', () => openTaskModal('texto'))
  els.newImageTaskBtn.addEventListener('click', () => openTaskModal('imagem'))
  els.clearPaintBtn.addEventListener('click', clearFocusPaint)
  els.closeFocusBtn.addEventListener('click', closeFocus)

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal))
  })

  document.addEventListener('keydown', onGlobalKeyDown)
  document.addEventListener('pointermove', onGlobalPointerMove)
  document.addEventListener('pointerup', onGlobalPointerUp)
  document.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal')) {
      event.target.classList.add('hidden')
    }
  })
}

function hydrateStoredCredentials() {
  els.supabaseUrl.value = localStorage.getItem(STORAGE_KEYS.url) || ''
  els.supabaseKey.value = localStorage.getItem(STORAGE_KEYS.key) || ''
}

function autoConnectIfPossible() {
  if (els.supabaseUrl.value && els.supabaseKey.value) {
    connectToSupabase()
  }
}

async function connectToSupabase() {
  const url = els.supabaseUrl.value.trim()
  const key = els.supabaseKey.value.trim()

  if (!url || !key) {
    setConnectionUi(false, 'Cole a URL e a anon key primeiro.')
    return
  }

  try {
    const client = createClient(url, key)
    const { error } = await client.from('tasks').select('id', { head: true, count: 'exact' })
    if (error) throw error

    state.supabase = client
    localStorage.setItem(STORAGE_KEYS.url, url)
    localStorage.setItem(STORAGE_KEYS.key, key)
    setConnectionUi(true, 'Conectado')
    setupRealtime()
    await loadTasks(true)
  } catch (error) {
    console.error(error)
    setConnectionUi(false, `Falhou: ${error.message || 'erro desconhecido'}`)
  }
}

function disconnectSupabase() {
  if (state.channel && state.supabase) {
    state.supabase.removeChannel(state.channel)
  }
  state.channel = null
  state.supabase = null
  state.tasks = []
  localStorage.removeItem(STORAGE_KEYS.url)
  localStorage.removeItem(STORAGE_KEYS.key)
  els.supabaseUrl.value = ''
  els.supabaseKey.value = ''
  state.selectedTaskId = null
  state.focusTaskId = null
  setConnectionUi(false, 'Desconectado')
  render()
}

function setConnectionUi(isConnected, text) {
  els.connectionBadge.textContent = text
  els.connectionBadge.className = `status-badge ${isConnected ? 'connected' : 'muted'}`
  els.syncStatus.textContent = `Auto-Sync: ${isConnected ? 'ON' : 'OFF'}`
  els.syncStatus.className = `status-pill ${isConnected ? 'is-on' : ''}`
}

function setupRealtime() {
  if (!state.supabase) return
  if (state.channel) {
    state.supabase.removeChannel(state.channel)
  }

  state.channel = state.supabase
    .channel('tasks-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks' },
      async () => {
        const now = Date.now()
        if (now - state.lastDbSyncAt < 300) return
        await loadTasks(false)
      }
    )
    .subscribe((status) => {
      const online = status === 'SUBSCRIBED'
      els.syncStatus.textContent = `Auto-Sync: ${online ? 'ON' : status}`
      els.syncStatus.className = `status-pill ${online ? 'is-on' : ''}`
    })
}

async function loadTasks(showStatus = false) {
  if (!state.supabase) return
  const { data, error } = await state.supabase.from('tasks').select('*').order('z_index', { ascending: true }).order('created_at', { ascending: true })
  if (error) {
    console.error(error)
    if (showStatus) setConnectionUi(false, `Erro ao carregar: ${error.message}`)
    return
  }
  state.lastDbSyncAt = Date.now()
  state.tasks = data || []
  reconcileFocusTask()
  render()
}

function openTaskModal(prefillMode = 'texto') {
  els.taskModalTitle.textContent = prefillMode === 'imagem' ? 'Nova tarefa com imagem' : 'Nova tarefa'
  els.taskForm.reset()
  state.imageDataForForm = ''
  els.imagePreview.innerHTML = '<div class="preview-empty">Sem imagem</div>'
  if (prefillMode === 'imagem') {
    els.taskText.placeholder = 'Se quiser, acrescente uma observação junto da imagem'
  } else {
    els.taskText.placeholder = 'Escreva o que precisa ser feito'
  }
  els.taskModal.classList.remove('hidden')
  setTimeout(() => els.taskTitle.focus(), 20)
}

async function onImageFileSelected(event) {
  const file = event.target.files?.[0]
  if (!file) {
    state.imageDataForForm = ''
    els.imagePreview.innerHTML = '<div class="preview-empty">Sem imagem</div>'
    return
  }
  state.imageDataForForm = await fileToDataUrl(file)
  els.imagePreview.innerHTML = `<img src="${state.imageDataForForm}" alt="prévia da tarefa" />`
}

async function onSubmitTask(event) {
  event.preventDefault()
  if (!state.supabase) {
    setConnectionUi(false, 'Conecte o Supabase antes de criar tarefas.')
    return
  }

  const title = els.taskTitle.value.trim()
  const contentText = els.taskText.value.trim()
  const category = els.taskCategory.value

  if (!title) return

  const kind = state.imageDataForForm && contentText ? 'misto' : state.imageDataForForm ? 'imagem' : 'texto'
  const pending = state.tasks.filter((task) => task.status === 'pendente')
  const highestZ = pending.reduce((max, task) => Math.max(max, task.z_index || 1), 1)

  const payload = {
    title,
    category,
    content_text: contentText || null,
    image_data: state.imageDataForForm || null,
    kind,
    status: 'pendente',
    progress: 0,
    paint_data: [],
    x: clamp(10 + Math.random() * 62, 4, 76),
    y: clamp(12 + Math.random() * 46, 6, 70),
    rotation: Math.round((Math.random() * 10 - 5) * 10) / 10,
    z_index: highestZ + 1,
  }

  const { error } = await state.supabase.from('tasks').insert(payload)
  if (error) {
    console.error(error)
    setConnectionUi(false, `Erro ao salvar: ${error.message}`)
    return
  }

  closeModal('taskModal')
  await loadTasks(false)
}

function render() {
  renderBoard()
  renderCounters()
  renderArchiveModal()
}

function renderBoard() {
  els.board.innerHTML = ''
  const tasks = state.tasks.filter((task) => task.status === 'pendente')

  if (!state.supabase) {
    const empty = document.createElement('div')
    empty.className = 'board-empty'
    empty.innerHTML = '<div>Conecte seu Supabase para começar. Sem banco, sem milagre.</div>'
    els.board.appendChild(empty)
    return
  }

  if (!tasks.length) {
    const empty = document.createElement('div')
    empty.className = 'board-empty'
    empty.innerHTML = '<div>Nenhuma tarefa pendurada ainda. Clique em <b>Nova tarefa</b> ou <b>Upload de imagem</b>.</div>'
    els.board.appendChild(empty)
    return
  }

  for (const task of tasks) {
    const card = buildTaskCard(task)
    els.board.appendChild(card)
  }
}

function buildTaskCard(task) {
  const meta = CATEGORY_META[task.category] || CATEGORY_META.afazeres
  const card = document.createElement('article')
  card.className = `task-card ${state.selectedTaskId === task.id ? 'is-selected' : ''}`
  card.dataset.id = task.id
  card.style.left = `${task.x}%`
  card.style.top = `${task.y}%`
  card.style.transform = `rotate(${task.rotation || 0}deg)`
  card.style.zIndex = String(task.z_index || 1)
  card.style.setProperty('--task-accent', meta.accent)

  const previewImage = task.image_data
    ? `<div class="task-image"><img src="${task.image_data}" alt="${escapeHtml(task.title)}" /></div>`
    : ''

  const textBody = task.content_text
    ? `<p class="task-text">${escapeHtml(task.content_text)}</p>`
    : '<p class="task-text task-text-muted">Sem texto. Só imagem, porque palavras às vezes cansam.</p>'

  card.innerHTML = `
    <div class="task-pin"></div>
    <div class="task-header">
      <span class="task-category">${meta.emoji} ${meta.label}</span>
      <span class="task-progress">${Math.round(task.progress || 0)}%</span>
    </div>
    <h4>${escapeHtml(task.title)}</h4>
    ${previewImage}
    ${textBody}
  `

  card.addEventListener('pointerdown', (event) => startTaskPointer(event, task, card))
  card.addEventListener('click', (event) => event.stopPropagation())
  card.addEventListener('contextmenu', async (event) => {
    event.preventDefault()
    selectTask(task.id)
    await deleteTask(task.id)
  })

  return card
}

function startTaskPointer(event, task, card) {
  event.preventDefault()
  selectTask(task.id)
  bringTaskToFront(task.id, card)

  const rect = els.board.getBoundingClientRect()
  const startLeftPx = (task.x / 100) * rect.width
  const startTopPx = (task.y / 100) * rect.height

  state.drag = {
    taskId: task.id,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startLeftPx,
    startTopPx,
    moved: false,
    card,
    rect,
  }

  card.setPointerCapture?.(event.pointerId)
}

function onGlobalPointerMove(event) {
  if (!state.drag || event.pointerId !== state.drag.pointerId) return

  const dx = event.clientX - state.drag.startX
  const dy = event.clientY - state.drag.startY
  if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
    state.drag.moved = true
  }
  if (!state.drag.moved) return

  const leftPx = clamp(state.drag.startLeftPx + dx, 0, state.drag.rect.width - 190)
  const topPx = clamp(state.drag.startTopPx + dy, 0, state.drag.rect.height - 210)
  const leftPct = (leftPx / state.drag.rect.width) * 100
  const topPct = (topPx / state.drag.rect.height) * 100

  state.drag.card.style.left = `${leftPct}%`
  state.drag.card.style.top = `${topPct}%`
}

async function onGlobalPointerUp(event) {
  if (!state.drag || event.pointerId !== state.drag.pointerId) return
  const dragState = state.drag
  state.drag = null

  const task = getTaskById(dragState.taskId)
  if (!task) return

  if (!dragState.moved) {
    openFocus(task.id)
    return
  }

  const leftPct = parseFloat(dragState.card.style.left)
  const topPct = parseFloat(dragState.card.style.top)
  task.x = clamp(leftPct, 0, 80)
  task.y = clamp(topPct, 0, 76)
  queueTaskSave(task.id, {
    x: task.x,
    y: task.y,
  })
}

function selectTask(taskId) {
  state.selectedTaskId = taskId
  updateSelectionUi()
}

function updateSelectionUi() {
  document.querySelectorAll('.task-card').forEach((node) => {
    node.classList.toggle('is-selected', node.dataset.id === state.selectedTaskId)
  })
}

function bringTaskToFront(taskId, card) {
  const task = getTaskById(taskId)
  if (!task) return
  const maxZ = state.tasks.reduce((max, item) => Math.max(max, item.z_index || 1), 1)
  task.z_index = maxZ + 1
  if (card) card.style.zIndex = String(task.z_index)
  if (!state.supabase) return
  if (state.saveTimers.has(taskId)) clearTimeout(state.saveTimers.get(taskId))
  const timer = setTimeout(() => {
    saveTaskPatch(taskId, { z_index: task.z_index })
    state.saveTimers.delete(taskId)
  }, 250)
  state.saveTimers.set(taskId, timer)
}

function getTaskById(taskId) {
  return state.tasks.find((task) => task.id === taskId) || null
}

function openFocus(taskId) {
  const task = getTaskById(taskId)
  if (!task) return

  state.focusTaskId = taskId
  state.selectedTaskId = taskId
  els.focusTitle.textContent = task.title
  els.focusSubtitle.textContent = `${CATEGORY_META[task.category]?.emoji || '📌'} ${CATEGORY_META[task.category]?.label || 'Afazeres'} • Pinte até 100% para arquivar. Fechar salva no meio.`
  els.focusCanvasWrap.innerHTML = ''

  const shell = document.createElement('div')
  shell.className = 'paint-card'
  shell.style.setProperty('--task-accent', CATEGORY_META[task.category]?.accent || '#ff8fb1')

  const base = document.createElement('div')
  base.className = 'paint-base'
  base.innerHTML = makeFocusContentHtml(task)

  const paintCanvas = document.createElement('canvas')
  paintCanvas.className = 'paint-canvas'
  paintCanvas.width = 840
  paintCanvas.height = 560

  const drawCanvas = document.createElement('canvas')
  drawCanvas.className = 'draw-canvas'
  drawCanvas.width = 840
  drawCanvas.height = 560

  shell.append(base, paintCanvas, drawCanvas)
  els.focusCanvasWrap.appendChild(shell)
  els.focusModal.classList.remove('hidden')

  const paintCtx = paintCanvas.getContext('2d')
  paintCtx.lineCap = 'round'
  paintCtx.lineJoin = 'round'
  paintCtx.strokeStyle = 'rgba(255, 215, 0, 0.95)'
  paintCtx.lineWidth = 28

  const strokes = normalizePaintData(task.paint_data)
  redrawStrokes(paintCtx, strokes)
  updateFocusProgressLabel(task.progress || 0)

  const session = {
    taskId,
    task,
    shell,
    paintCanvas,
    paintCtx,
    strokes,
    currentStroke: null,
  }
  state.focusSession = session

  const startPaint = (event) => {
    event.preventDefault()
    const point = pointerToCanvasPoint(event, paintCanvas)
    session.currentStroke = [point]
    session.strokes.push(session.currentStroke)
    drawDot(paintCtx, point.x, point.y)
    refreshFocusProgress(true)
  }

  const movePaint = (event) => {
    if (!session.currentStroke) return
    event.preventDefault()
    const point = pointerToCanvasPoint(event, paintCanvas)
    const last = session.currentStroke[session.currentStroke.length - 1]
    session.currentStroke.push(point)
    paintCtx.beginPath()
    paintCtx.moveTo(last.x, last.y)
    paintCtx.lineTo(point.x, point.y)
    paintCtx.stroke()
    refreshFocusProgress(true)
  }

  const endPaint = () => {
    if (!session.currentStroke) return
    session.currentStroke = null
    persistFocusTask()
  }

  drawCanvas.addEventListener('pointerdown', startPaint)
  drawCanvas.addEventListener('pointermove', movePaint)
  drawCanvas.addEventListener('pointerup', endPaint)
  drawCanvas.addEventListener('pointerleave', endPaint)
  drawCanvas.addEventListener('pointercancel', endPaint)
}

function makeFocusContentHtml(task) {
  const meta = CATEGORY_META[task.category] || CATEGORY_META.afazeres
  return `
    <div class="focus-card-header">
      <span class="task-category big">${meta.emoji} ${meta.label}</span>
      <span class="focus-date">${formatDate(task.created_at)}</span>
    </div>
    <h2>${escapeHtml(task.title)}</h2>
    ${task.image_data ? `<div class="focus-image"><img src="${task.image_data}" alt="${escapeHtml(task.title)}" /></div>` : ''}
    <div class="focus-text">${task.content_text ? nl2br(escapeHtml(task.content_text)) : '<span class="task-text-muted">Sem texto. Você resolveu viver perigosamente só com imagem.</span>'}</div>
  `
}

function normalizePaintData(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter((stroke) => Array.isArray(stroke))
    .map((stroke) => stroke.filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y)))
    .filter((stroke) => stroke.length)
}

function redrawStrokes(ctx, strokes) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.95)'
  ctx.lineWidth = 28

  for (const stroke of strokes) {
    if (stroke.length === 1) {
      drawDot(ctx, stroke[0].x, stroke[0].y)
      continue
    }
    ctx.beginPath()
    ctx.moveTo(stroke[0].x, stroke[0].y)
    for (let i = 1; i < stroke.length; i += 1) {
      ctx.lineTo(stroke[i].x, stroke[i].y)
    }
    ctx.stroke()
  }
}

function drawDot(ctx, x, y) {
  ctx.beginPath()
  ctx.arc(x, y, 14, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 215, 0, 0.95)'
  ctx.fill()
}

function pointerToCanvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  }
}

function calculatePaintProgress(strokes) {
  const totalLength = strokes.reduce((sum, stroke) => sum + measureStroke(stroke), 0)
  const target = 7000
  return Math.min(100, Number(((totalLength / target) * 100).toFixed(1)))
}

function measureStroke(stroke) {
  if (stroke.length <= 1) return 45
  let total = 0
  for (let i = 1; i < stroke.length; i += 1) {
    total += Math.hypot(stroke[i].x - stroke[i - 1].x, stroke[i].y - stroke[i - 1].y)
  }
  return total
}

function refreshFocusProgress(autosave = false) {
  if (!state.focusSession) return
  const progress = calculatePaintProgress(state.focusSession.strokes)
  state.focusSession.task.progress = progress
  updateFocusProgressLabel(progress)
  if (autosave) {
    queueTaskSave(state.focusSession.taskId, {
      progress,
      paint_data: state.focusSession.strokes,
    }, 900)
  }
  if (progress >= 100) {
    archiveFocusedTask()
  }
}

function updateFocusProgressLabel(progress) {
  els.focusProgressBadge.textContent = `${Math.round(progress)}%`
  els.focusProgressBadge.classList.toggle('connected', progress >= 100)
}

async function persistFocusTask() {
  if (!state.focusSession) return
  const task = state.focusSession.task
  task.paint_data = state.focusSession.strokes
  task.progress = calculatePaintProgress(state.focusSession.strokes)
  await saveTaskPatch(task.id, {
    progress: task.progress,
    paint_data: task.paint_data,
  })
  updateFocusProgressLabel(task.progress)
}

async function archiveFocusedTask() {
  if (!state.focusSession) return
  const task = state.focusSession.task
  task.progress = 100
  task.status = 'arquivado'
  task.archived_at = new Date().toISOString()
  state.focusSession.shell.classList.add('is-completing')
  await wait(380)
  await saveTaskPatch(task.id, {
    progress: 100,
    status: 'arquivado',
    archived_at: task.archived_at,
    paint_data: state.focusSession.strokes,
  })
  closeFocus()
  await loadTasks(false)
}

function closeFocus() {
  if (state.focusSession?.task?.status !== 'arquivado') {
    persistFocusTask()
  }
  state.focusTaskId = null
  state.focusSession = null
  els.focusCanvasWrap.innerHTML = ''
  els.focusModal.classList.add('hidden')
  renderBoard()
}

function clearFocusPaint() {
  if (!state.focusSession) return
  state.focusSession.strokes = []
  state.focusSession.task.paint_data = []
  state.focusSession.task.progress = 0
  redrawStrokes(state.focusSession.paintCtx, [])
  updateFocusProgressLabel(0)
  queueTaskSave(state.focusSession.taskId, {
    progress: 0,
    paint_data: [],
  }, 120)
}

function reconcileFocusTask() {
  if (!state.focusTaskId) return
  const task = getTaskById(state.focusTaskId)
  if (!task || task.status === 'arquivado') {
    closeFocus()
    return
  }
}

function openArchiveModal() {
  els.archiveModal.classList.remove('hidden')
  renderArchiveModal()
}

function renderArchiveModal() {
  const archived = state.tasks.filter((task) => task.status === 'arquivado').sort((a, b) => new Date(b.archived_at || b.updated_at) - new Date(a.archived_at || a.updated_at))
  els.archiveList.innerHTML = ''

  if (!archived.length) {
    els.archiveList.innerHTML = '<div class="archive-empty">Nenhuma tarefa arquivada ainda.</div>'
    return
  }

  archived.forEach((task) => {
    const meta = CATEGORY_META[task.category] || CATEGORY_META.afazeres
    const item = document.createElement('article')
    item.className = 'archive-item'
    item.innerHTML = `
      <div>
        <div class="archive-item-title">${meta.emoji} ${escapeHtml(task.title)}</div>
        <div class="archive-item-meta">${meta.label} • ${formatDate(task.archived_at || task.updated_at)} • ${Math.round(task.progress || 100)}%</div>
      </div>
      <div class="archive-item-actions">
        <button class="btn btn-light" data-restore="${task.id}">↩ Restaurar</button>
        <button class="btn btn-red" data-delete="${task.id}">Excluir</button>
      </div>
    `
    els.archiveList.appendChild(item)
  })

  els.archiveList.querySelectorAll('[data-restore]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const taskId = btn.dataset.restore
      const pending = state.tasks.filter((task) => task.status === 'pendente')
      const highestZ = pending.reduce((max, task) => Math.max(max, task.z_index || 1), 1)
      await saveTaskPatch(taskId, {
        status: 'pendente',
        archived_at: null,
        progress: 0,
        paint_data: [],
        z_index: highestZ + 1,
      })
      await loadTasks(false)
    })
  })

  els.archiveList.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await deleteTask(btn.dataset.delete)
    })
  })
}

function renderCounters() {
  const pendingCount = state.tasks.filter((task) => task.status === 'pendente').length
  const archivedCount = state.tasks.filter((task) => task.status === 'arquivado').length
  els.pendingCountChip.textContent = `${pendingCount} pendentes`
  els.archivedCountChip.textContent = `${archivedCount} arquivadas`
  els.archiveCount.textContent = String(archivedCount)
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden')
}

function onGlobalKeyDown(event) {
  if (event.key === 'Escape' && !els.focusModal.classList.contains('hidden')) {
    closeFocus()
    return
  }

  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (!els.focusModal.classList.contains('hidden')) {
      event.preventDefault()
      if (state.focusSession?.strokes?.length) {
        clearFocusPaint()
      } else if (state.focusTaskId) {
        deleteTask(state.focusTaskId)
      }
      return
    }

    if (state.selectedTaskId) {
      event.preventDefault()
      deleteTask(state.selectedTaskId)
    }
  }
}

async function deleteTask(taskId) {
  if (!state.supabase || !taskId) return
  const { error } = await state.supabase.from('tasks').delete().eq('id', taskId)
  if (error) {
    console.error(error)
    setConnectionUi(false, `Erro ao excluir: ${error.message}`)
    return
  }
  if (taskId === state.focusTaskId) {
    closeFocus()
  }
  state.selectedTaskId = null
  await loadTasks(false)
}

function queueTaskSave(taskId, patch, delay = 500) {
  const task = getTaskById(taskId)
  if (!task) return
  Object.assign(task, patch)
  renderBoard()
  if (!state.supabase) return

  if (state.saveTimers.has(taskId)) {
    clearTimeout(state.saveTimers.get(taskId))
  }
  const timer = setTimeout(() => {
    saveTaskPatch(taskId, patch)
    state.saveTimers.delete(taskId)
  }, delay)
  state.saveTimers.set(taskId, timer)
}

async function saveTaskPatch(taskId, patch) {
  if (!state.supabase) return
  const { error } = await state.supabase.from('tasks').update(patch).eq('id', taskId)
  if (error) {
    console.error(error)
    setConnectionUi(false, `Erro ao sincronizar: ${error.message}`)
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function nl2br(value) {
  return String(value).replace(/\n/g, '<br />')
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function formatDate(dateString) {
  if (!dateString) return 'agora'
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}
