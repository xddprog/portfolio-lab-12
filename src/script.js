// Исходные репозитории храним отдельно от локальной галереи.
const base = [
  [
    "python-oms-core",
    null,
    "X5 Tech",
    "Python",
    "API управления заказами",
    "Бэкенд системы управления заказами. Дорабатывал API заказов, настройки объектов и обмен данными со складской системой."
  ],
  [
    "python-spread",
    null,
    "X5 Tech",
    "Python",
    "ETL и оркестрация",
    "Сервис обработки данных OMS. Разрабатывал задачи Airflow, настраивал передачу изменений заказов и обработку результатов."
  ],
  [
    "oms",
    null,
    "X5 Tech",
    "TypeScript",
    "Веб-интерфейс OMS",
    "Фронтенд системы управления заказами. Дорабатывал таблицы, формы настроек и аналитику действий пользователей на React."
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
const key = 'xddprog.portfolio.v4'
let items = [...base], filter = 'Все', last, direction = 1
try {
  const saved = JSON.parse(localStorage.getItem(key))
  // Подгружаем свежие описания из сайта, сохраняя добавленные работы и удаления.
  if (Array.isArray(saved)) {
    const custom = saved.filter(p => p.id)
    const visible = new Set(saved.filter(p => !p.id).map(p => p.image))
    items = [...custom, ...base.filter(p => visible.has(p.image))]
  } else {
    const previous = JSON.parse(localStorage.getItem('xddprog.portfolio.v3'))
    if (Array.isArray(previous)) items = [...base, ...previous.filter(p => p.id)]
  }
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
  cover.src = 'assets/images/' + project.image + '.webp?v=oms5'
  cover.alt = 'Макет интерфейса проекта «' + project.title + '»'
  cover.width = 1200
  cover.height = 750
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
  const heading = element('h3')
  heading.append(detailsLink(project))
  article.append(cover,meta,heading,element('p',project.info),remove)
  return article
}
function render() {
  grid.replaceChildren()
  const query = search.value.toLowerCase().trim()
  const shown = items.filter(p => (filter === 'Все' || p.type === filter) &&
    [p.title,p.lang,p.type,p.info,p.task || ''].join(' ').toLowerCase().includes(query))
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
  items = [...base, ...items.filter(item => item.id)]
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
    title.append(detailsLink(project))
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
    items.unshift({id:Date.now().toString(),title,info,type:f.type.value,lang:f.mode.value+' · '+f.year.value,image:10})
    undo.hidden = true
    save('Добавлен проект «'+title+'».')
    form.reset()
    submit.disabled = true
    dialog.close()
    search.value = ''
    selectType('Все')
  }
})
// Адрес каждой работы можно открыть напрямую. Кнопки браузера тоже работают.
const stories = [
  [
    "OMS объединяет работу с заказами, настройками объектов и складскими операциями. Моя задача на стороне API — согласовать действия пользователей с тем, как система хранит данные и передаёт их дальше.",
    "Исправил сопоставление полей фильтрации и сортировки заказов. Доработал сохранение настроек типов заказов и передачу ручной отмены в складскую систему. Для отчётов добавил индивидуальные настройки подписок.",
    "Пользователь может отфильтровать заказы и отсортировать выборку по нужному полю. При ручной отмене заказа информация об изменении уходит на склад."
  ],
  [
    "Изменения заказов нужно передавать в связанные системы, а историю обработок — поддерживать в актуальном состоянии. Часть операций выполняется по расписанию.",
    "Доработал передачу изменённых заказов в ETL-процессе и обработку статусов. Написал DAG в Apache Airflow для очистки устаревших состояний и добавил отбор получателей отчётов по подпискам.",
    "Очистка выполняется по расписанию. Её запуски можно проверять отдельно от основного потока заказов. Отчёты получают только подписанные на них пользователи."
  ],
  [
    "Операторы работают с большими таблицами заказов. Им нужно одновременно применять фильтры и сортировку, видеть статусы обработки и настраивать уведомления.",
    "Исправил формирование запросов при совместной фильтрации и сортировке. Доработал формы подписок, подключил аналитику Matomo и расширил покрытие интерфейса тестами.",
    "В деталях заказа можно сортировать отфильтрованные строки без ошибки запроса. Для каждого получателя можно выбрать нужные отчёты прямо в форме."
  ],
  [
    "При поиске по закупкам ответ часто находится внутри длинного документа. Нужно быстро найти фрагменты по вопросу пользователя.",
    "Сначала поиск отбирает подходящие части текста, затем модель получает вопрос вместе с этим контекстом. Такой подход называется RAG.",
    "Пользователь задаёт вопрос обычным языком и получает ответ по найденным материалам."
  ],
  [
    "На IT Purple Hack мы разрабатывали помощника, которому можно задать вопрос о банковских продуктах.",
    "В команде я занимался серверной частью. Интерфейс отправляет вопрос в API, а сервер обрабатывает запрос к ассистенту и возвращает ответ.",
    "Получился прототип диалогового сервиса. С этим проектом наша команда победила на IT Purple Hack 2025."
  ],
  [
    "Два собеседника должны сразу видеть новые сообщения в открытом чате.",
    "Для доставки новых событий используется постоянное соединение WebSocket. При получении сообщения интерфейс добавляет его в текущий диалог.",
    "Переписка обновляется без повторной загрузки всей страницы."
  ],
  [
    "Разобраться, как встроить вход через внешнего провайдера в приложение на FastAPI.",
    "После подтверждения доступа провайдер возвращает пользователя на адрес приложения. Сервер обрабатывает ответ и связывает его с учётной записью.",
    "Логика авторизации собрана в отдельном примере, к которому можно вернуться при разработке нового сервиса."
  ],
  [
    "Пользователям нужен общий документ, в котором видны изменения других участников.",
    "Разделил ввод текста и передачу правок. Сервер на Go принимает изменения и передаёт их участникам одной сессии.",
    "Общий текст можно редактировать из нескольких окон и наблюдать за обновлениями."
  ],
  [
    "На небольшом примере изучить, как разделить функции приложения между сервисами.",
    "Для каждого сервиса определил отдельные обработчики FastAPI. Взаимодействие проходит через явно заданные интерфейсы.",
    "На примере можно проследить, как запрос проходит между компонентами приложения."
  ],
  [
    "Собрать учебные записи так, чтобы было удобно находить задания по предметам.",
    "В интерфейсе дневника сгруппировал записи по урокам. Для каждого урока можно увидеть связанное с ним задание.",
    "Ученик видит учебные записи в одном месте и может быстро проверить, что подготовить."
  ]
]
const detail = $('#detail')
const home = $('#home')
const originalTitle = document.title
function slug(p) {
  return p.id || p.repo || p.title
}
function detailsLink(p) {
  const a = element('a', p.title)
  a.href = '#project/' + slug(p)
  return a
}
function route() {
  const hash = location.hash.slice(1)
  const legacy = {'project/reports':'project/python-oms-core','project/airflow':'project/python-spread','project/orders':'project/oms'}
  const project = [...base,...items].find(p => 'project/' + slug(p) === (legacy[hash] || hash))
  home.hidden = Boolean(project)
  detail.hidden = !project
  detail.replaceChildren()
  document.title = originalTitle
  if (!project) {
    const target = document.getElementById(hash)
    if (target) target.scrollIntoView()
    return
  }
  document.title = project.title + ' — Мариф Магомедов'
  const back = element('a','← Все проекты')
  back.href = '#projects'
  const content = element('section')
  content.classList.add('case')
  const intro = element('div')
  const meta = element('p', project.type + ' / ' + project.lang)
  meta.classList.add('label')
  const heading = element('h1',project.title)
  heading.tabIndex = -1
  intro.append(meta,heading,element('p',project.info))
  if (project.repo) {
    const github = link(project,'Код на GitHub ↗')
    github.classList.add('btn','hot')
    intro.append(github)
  } else if (project.type === 'X5 Tech') {
    const stack = ['FastAPI · SQLAlchemy · PostgreSQL · Alembic','Apache Airflow · FastAPI · pandas · SQLAlchemy','React · TypeScript · Redux Toolkit · RTK Query · MUI']
    const tools = element('p', stack[project.image]); tools.classList.add('stack'); intro.append(tools)
    intro.append(element('small','Рабочий проект. Код закрыт, данные на макете вымышлены.'))
  }
  const image = element('img')
  image.src = 'assets/images/' + project.image + '.webp?v=oms5'
  image.alt = 'Макет проекта «'+project.title+'»'
  content.append(intro,image)
  detail.append(back,content)
  const story = stories[project.image]
  if (story) {
    const blocks = element('div')
    blocks.classList.add('story')
    story.forEach((text,i)=>{
      const part = element('section')
      part.append(element('h2',['Задача','Реализация','Результат'][i]),element('p',text))
      blocks.append(part)
    })
    detail.append(blocks)
    const next = base[(project.image+1)%base.length]
    const nextLink = detailsLink(next)
    nextLink.textContent = 'Дальше → ' + next.title
    detail.append(nextLink)
  }
  window.scrollTo(0,0)
  heading.focus({preventScroll:true})
}
window.addEventListener('hashchange',route)
table(base)
render()
route()