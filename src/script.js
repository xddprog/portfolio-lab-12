// Исходные репозитории храним отдельно от локальной галереи.
const base = [
  [
    "X5 Tech · Рассылки",
    null,
    "X5 Tech",
    "Python",
    "Подписки на отчёты",
    "Добавил индивидуальные подписки на отчёты. Теперь для каждого получателя можно выбрать нужные рассылки и исключить лишние письма."
  ],
  [
    "X5 Tech · Заказы",
    null,
    "X5 Tech",
    "Python",
    "Поиск заказов",
    "Исправил сопоставление полей фильтрации и сортировки в API заказов. Выбранные в интерфейсе параметры передаются в запрос к нужным полям."
  ],
  [
    "X5 Tech · Airflow",
    null,
    "X5 Tech",
    "Python",
    "Фоновая очистка",
    "Написал DAG для регулярной очистки устаревших записей о состоянии обработок. Планировщик запускает задачу по расписанию."
  ],
  [
    "TenderHack",
    "tenderhack",
    "Хакатоны",
    "TypeScript",
    "Поиск по документам",
    "Поиск информации о закупках. Сервис подбирает фрагменты документов для ответа на вопрос пользователя."
  ],
  [
    "Ассистент Т-Банка",
    "tbank_purple_hack",
    "Хакатоны",
    "Python",
    "ИИ-ассистент",
    "Командный проект IT Purple Hack. Ассистент помогает разобраться в вопросах о банковских продуктах."
  ],
  [
    "Мессенджер",
    "messenger",
    "Веб",
    "JavaScript",
    "Обмен сообщениями",
    "Чат с обновлением переписки в реальном времени. Новые сообщения появляются без перезагрузки страницы."
  ],
  [
    "FastAPI OAuth",
    "fastapi_oauth",
    "Backend",
    "Python",
    "Авторизация",
    "Пример авторизации через OAuth. Здесь я разбирался, как связать вход пользователя с серверным приложением."
  ],
  [
    "Редактор текста",
    "real-time-text-editor",
    "Backend",
    "Go",
    "Совместная работа",
    "Редактор для работы над общим текстом. Основная задача — синхронизировать изменения между пользователями."
  ],
  [
    "Микросервисы",
    "fastapi_microservices",
    "Backend",
    "Python",
    "Связь сервисов",
    "Эксперимент с разделением приложения на несколько самостоятельных сервисов на FastAPI."
  ],
  [
    "Школьный дневник",
    "diary-app",
    "Веб",
    "JavaScript",
    "Учебный дневник",
    "Веб-приложение для школьного дневника. Объединил учебные записи и информацию об уроках в одном интерфейсе."
  ]
].map(([title,repo,type,lang,task,info],image)=>({title,repo,type,lang,task,info,image}))
const $ = selector => document.querySelector(selector)
const grid = $('.grid'), search = $('input[type=search]'), form = $('form')
const dialog = $('dialog'), notice = $('#notice'), undo = $('#undo')
const key = 'xddprog.portfolio.v2'
let items = [...base], filter = 'Все', last, direction = 1
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (Array.isArray(saved)) items = saved
} catch { notice.textContent = 'Хранилище недоступно. Изменения действуют до перезагрузки.' }

function save(message) {
  try {
    localStorage.setItem(key, JSON.stringify(items))
    notice.textContent = message
  } catch { notice.textContent = message + ' Изменения действуют до перезагрузки.' }
}

// Пользовательский текст вставляем без интерпретации HTML.
function element(tag, value) {
  const node = document.createElement(tag)
  if (value !== undefined) node.textContent = value
  return node
}
function link(project, text) {
  const a = element('a', text)
  a.href = 'https://github.com/xddprog/' + encodeURIComponent(project.repo)
  return a
}
function card(project) {
  const article = element('article')
  const cover = element('img')
  cover.src = 'assets/images/' + project.image + '.webp'
  cover.alt = 'Геометрическая обложка проекта «' + project.title + '»'
  cover.width = 640
  cover.height = 350
  cover.loading = 'lazy'
  const meta = element('div', project.type + ' / ' + project.lang)
  meta.classList.add('meta')
  const remove = element('button','✕')
  remove.setAttribute('aria-label','Удалить проект «' + project.title + '»')
  remove.addEventListener('click', () => {
    last = {project, index:items.indexOf(project)}
    items.splice(last.index,1)
    article.remove()
    undo.hidden = false
    save('Удалён проект «' + project.title + '».')
    render()
  })
  article.append(cover,meta,element('h3',project.title),element('p',project.info),remove)
  if (project.type === 'X5 Tech') article.append(element('small','Корпоративный проект'))
  if (project.repo) article.append(link(project,'Код на GitHub ↗'))
  return article
}
function render() {
  grid.replaceChildren()
  const query = search.value.toLowerCase().trim()
  const shown = items.filter(p => (filter === 'Все' || p.type === filter) &&
    [p.title,p.lang,p.type,p.info].join(' ').toLowerCase().includes(query))
  $('#count').textContent = String(shown.length).padStart(2,'0')
  for (const project of shown) grid.append(card(project))
  if (!shown.length) grid.append(element('p',items.length ? 'Совпадений нет. Измени запрос или фильтр.' : 'Добавь проект или восстанови галерею.'))
}
function selectType(type) {
  filter = type
  for (const b of $('#types').children) b.setAttribute('aria-pressed',String(b.textContent === type))
  render()
}
$('#types').addEventListener('click',e => {
  if (e.target.matches('button')) selectType(e.target.textContent)
})
search.addEventListener('input',render)
search.addEventListener('keydown',e => {
  if (e.key === 'Escape') { search.value = ''; selectType('Все') }
})
undo.addEventListener('click',() => {
  items.splice(last.index,0,last.project)
  undo.hidden = true
  save('Проект восстановлен.')
  search.value = ''
  selectType('Все')
})
$('#restore').addEventListener('click',()=>{
  const missing = base.filter(p=>!items.some(item=>item.title===p.title && item.repo===p.repo))
  items.push(...missing)
  undo.hidden=true
  search.value=''
  save('Восстановлено работ — '+missing.length+'.')
  selectType('Все')
})

// Таблица всегда содержит все исходные проекты, независимо от фильтра.
function table(rows) {
  $('tbody').replaceChildren()
  rows.forEach((project,i) => {
    const row = element('tr'), title = element('td')
    title.append(project.repo ? link(project,project.title+' ↗') : project.title)
    row.append(element('td',i+1),title,element('td',project.type),element('td',project.lang),element('td',project.task))
    $('tbody').append(row)
  })
}
$('#sort').addEventListener('click',()=>{
  table([...base].sort((a,b)=>direction*a.title.localeCompare(b.title,'ru')))
  $('#sort').textContent = direction === 1 ? 'Название ↑' : 'Название ↓'
  direction *= -1
})
$('#add').addEventListener('click',()=>dialog.showModal())
$('#close').addEventListener('click',()=>dialog.close())
const error = $('[role=alert]'), submit = $('[type=submit]')
form.addEventListener('input',()=>{
  submit.disabled = !form.elements.agree.checked
  error.textContent = ''
})
form.addEventListener('submit',event=>{
  event.preventDefault()
  const f = form.elements
  const title = f.namedItem('title').value.trim(), info = f.info.value.trim()
  if (!title || !info) error.textContent = 'Заполни название и описание.'
  else if (!f.email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value)) error.textContent = 'Проверь адрес электронной почты.'
  else if (!f.year.validity.valid) error.textContent = 'Введи целый год от 2000 до 2026.'
  else if (!f.agree.checked) error.textContent = 'Подтверди сохранение.'
  else {
    items.unshift({title,info,type:f.type.value,lang:f.mode.value+' · '+f.year.value,image:items.length%10})
    undo.hidden = true
    save('Добавлен проект «'+title+'».')
    form.reset()
    submit.disabled = true
    dialog.close()
    search.value = ''
    selectType('Все')
  }
})
table(base)
render()