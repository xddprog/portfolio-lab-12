// Исходные репозитории храним отдельно от локальной галереи.
const base = [
  [
    "python-oms-core",
    null,
    "X5 Tech",
    "Python",
    "API управления заказами",
    "Серверная часть OMS управляет заказами и настройками складов. Через её API операторы получают список заказов, меняют параметры обработки и передают отмены на склад."
  ],
  [
    "python-spread",
    null,
    "X5 Tech",
    "Python",
    "ETL и оркестрация",
    "Сервис принимает заказы, обрабатывает их по правилам конкретного объекта и передаёт изменения в связанные системы. Обработку можно запустить вручную или по расписанию."
  ],
  [
    "oms",
    null,
    "X5 Tech",
    "TypeScript",
    "Веб-интерфейс OMS",
    "Веб-приложение для операторов и администраторов OMS. В нём можно найти заказ, проверить его позиции, проследить ход обработки и настроить работу с поставщиками."
  ],
  [
    "TenderHack",
    "tenderhack",
    "Хакатоны",
    "TypeScript",
    "Поиск по инструкциям",
    "Чат-помощник для пользователей Портала поставщиков. Заказчик или поставщик задаёт вопрос о работе на площадке и получает ответ по инструкциям портала."
  ],
  [
    "Подбор продуктов · Т-Банк",
    "tbank_purple_hack",
    "Хакатоны",
    "Python",
    "Подбор продуктов",
    "Ассистент подбирает продукты из каталога под бюджет, цели питания и вкусы пользователя. Проект создан на IT Purple Hack для кейса Т-Банка."
  ],
  [
    "Мессенджер",
    "messenger",
    "Веб",
    "JavaScript",
    "Чаты и публикации",
    "Социальная сеть с чатами, группами и публикациями. Пользователи могут общаться в реальном времени и обсуждать записи в комментариях."
  ],
  [
    "FastAPI OAuth",
    "fastapi_oauth",
    "Backend",
    "Python",
    "Авторизация",
    "Приложение для регистрации и входа в аккаунт. Пользователь может создать учётную запись с паролем или авторизоваться через один из четырёх внешних сервисов."
  ],
  [
    "Редактор текста",
    "real-time-text-editor",
    "Backend",
    "Go",
    "Совместная работа",
    "Совместный текстовый редактор. Автор создаёт документ, приглашает участников и обсуждает правки с ними прямо в редакторе."
  ],
  [
    "Трекер задач",
    "fastapi_microservices",
    "Backend",
    "Python",
    "Управление задачами",
    "API для управления личными задачами. Пользователь входит в аккаунт, создаёт задачи и ведёт свой список. За вход, профили и задачи отвечают отдельные сервисы."
  ],
  [
    "Школьный дневник",
    "diary-app",
    "Веб",
    "JavaScript",
    "Учебный дневник",
    "Электронный дневник для школы. Ученики видят расписание, оценки и домашние задания, а администрация управляет классами, предметами и составом преподавателей."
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
  cover.src = 'assets/images/' + project.image + '.webp?v=features6'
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
    [p.title,p.lang,p.type,p.info,p.task || '', ...(features[p.image] || []).flat()].join(' ').toLowerCase().includes(query))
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
const features = [
  [
    [
      "Поиск заказов",
      "Сервис отбирает заказы по заданным условиям, сортирует их и возвращает подробности выбранного заказа."
    ],
    [
      "Обмен со складом",
      "Когда оператор отменяет заказ на распределение, сервис передаёт отмену в систему управления складом (WMS)."
    ],
    [
      "Настройки объектов",
      "Для каждого объекта можно включать нужные типы заказов. Сервис сохраняет настройки и проверяет права пользователя при изменении статусов."
    ]
  ],
  [
    [
      "Приём данных",
      "Сервис разбирает входящие заказы и синхронизирует справочные данные, которые нужны для обработки."
    ],
    [
      "Запуск обработки",
      "Airflow выполняет последовательность операций для выбранного объекта. Для ручных и автоматических запусков предусмотрены отдельные сценарии."
    ],
    [
      "Передача результатов",
      "Сервис отправляет изменённые заказы во внешнюю систему, сохраняет статус каждого запуска и удаляет устаревшие записи по расписанию."
    ]
  ],
  [
    [
      "Заказы и позиции",
      "Оператор фильтрует заказы, открывает нужный и сортирует позиции внутри него. Условия отбора и сортировки можно применять одновременно."
    ],
    [
      "Контроль обработки",
      "Ручные и автоматические запуски показаны на разных вкладках. По статусу можно понять, завершилась ли обработка или требуется проверка."
    ],
    [
      "Поставщики и отчёты",
      "Пользователи с нужными правами меняют настройки поставщиков и просматривают их оценки. Для каждого получателя можно выбрать отчёты, которые придут по почте."
    ]
  ],
  [
    [
      "Вопрос в чате",
      "Можно спросить, например, как оформить электронный акт. Выбирать руководство и искать нужный раздел вручную не требуется."
    ],
    [
      "Поиск по инструкциям",
      "Сервис ищет подходящие фрагменты в руководствах для заказчиков и поставщиков, а также в инструкции по электронному актированию."
    ],
    [
      "История диалогов",
      "У каждого разговора есть своё название и история сообщений. Пользователь может вернуться к предыдущему ответу или начать новый диалог."
    ]
  ],
  [
    [
      "Анкета в чате",
      "Ассистент по очереди спрашивает о целях, уровне активности, желаемой калорийности и сумме, которую пользователь готов потратить."
    ],
    [
      "Ограничения",
      "Пользователь указывает любимые продукты и то, что нужно исключить. Например, можно попросить подборку без молочных продуктов."
    ],
    [
      "Персональная подборка",
      "Сервис сопоставляет ответы с товарами из каталога и возвращает список продуктов с пояснением для каждой рекомендации."
    ]
  ],
  [
    [
      "Диалоги",
      "Можно создать чат, открыть предыдущую переписку и получать новые сообщения без обновления страницы."
    ],
    [
      "Управление сообщениями",
      "Если в тексте есть опечатка, отправитель может отредактировать сообщение. Ненужное сообщение можно удалить."
    ],
    [
      "Группы и записи",
      "Для общего обсуждения есть группы, публикации и комментарии. Ответы к записи остаются рядом с ней."
    ]
  ],
  [
    [
      "Регистрация",
      "Сервис проверяет, есть ли пользователь в системе, регистрирует новый аккаунт и обрабатывает вход по логину и паролю."
    ],
    [
      "Внешние аккаунты",
      "Для входа доступны GitHub, VK, Яндекс и Telegram. Пользователь подтверждает личность через выбранную платформу."
    ],
    [
      "Сеанс пользователя",
      "Приложение получает данные текущего пользователя, обновляет сеанс по токену и завершает его при выходе из аккаунта."
    ]
  ],
  [
    [
      "Общий текст",
      "Несколько участников могут открыть один документ и видеть изменения друг друга в реальном времени."
    ],
    [
      "Приглашения",
      "Автор отправляет приглашение к конкретному документу. Участники работают с общей версией текста."
    ],
    [
      "Обсуждение и версии",
      "В документе можно оставлять комментарии и отвечать на них. Снимки документа фиксируют состояние текста на определённый момент."
    ]
  ],
  [
    [
      "Аккаунт",
      "Сервис авторизации проверяет данные для входа. За сведения о пользователях отвечает отдельный сервис профилей."
    ],
    [
      "Список задач",
      "Можно получить все задачи текущего пользователя или открыть одну запись по её идентификатору."
    ],
    [
      "Редактирование",
      "Приложение позволяет создать, изменить и удалить задачу. Все операции доступны через единый API-шлюз."
    ]
  ],
  [
    [
      "Расписание и задания",
      "Ученик открывает расписание и проверяет, какие уроки запланированы и что нужно подготовить к занятиям."
    ],
    [
      "Успеваемость",
      "В дневнике можно посмотреть оценки и рейтинг учеников. Результаты доступны вместе с информацией об уроках."
    ],
    [
      "Управление школой",
      "Администратор добавляет учителей и учеников, переводит их между классами, назначает преподавателям предметы и обновляет справочники."
    ]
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
  image.src = 'assets/images/' + project.image + '.webp?v=features6'
  image.alt = 'Макет проекта «'+project.title+'»'
  content.append(intro,image)
  detail.append(back,content)
  const story = features[project.image]
  if (story) {
    const blocks = element('div')
    blocks.classList.add('story')
    story.forEach(([title,text])=>{
      const part = element('section')
      part.append(element('h2',title),element('p',text))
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