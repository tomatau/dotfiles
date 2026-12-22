class DependencyError extends Error {}

const TASK_PATH_PATTERN = /^projects\/([^/]+)\/tasks\/.+/

const EXTERNAL_STATE_CLASSES = {
  ready: 'externalReady',
  done: 'externalDone',
  dim: 'externalDim',
}

// Catppuccin-aligned fallbacks used only if an Obsidian theme variable is unset.
const FALLBACK_COLORS = {
  doneFill: '#2ea04333',
  doneStroke: '#2ea043',
  externalStroke: '#89dceb',
  externalDimStroke: '#89dceb80',
  textNormal: '#cdd6f4',
  dimStroke: '#6c7086',
  dimText: '#6c7086',
}

function taskProject(path) {
  return TASK_PATH_PATTERN.exec(path)?.[1] ?? null
}

// Mermaid's classDef parser rejects parentheses (var()/rgb()), so Obsidian's
// theme variables must be resolved to plain #hex strings before rendering.
function resolveThemeHex(varName, alpha) {
  if (!getComputedStyle(document.body).getPropertyValue(varName).trim()) {
    return null
  }
  const probe = document.createElement('span')
  probe.style.color = `var(${varName})`
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()

  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(
    computed,
  )
  if (!match) return null
  const hex = n => Number(n).toString(16).padStart(2, '0')
  const a = alpha ?? (match[4] == null ? 1 : Number(match[4]))
  const base = `#${hex(match[1])}${hex(match[2])}${hex(match[3])}`
  return a < 1 ? `${base}${hex(Math.round(a * 255))}` : base
}

function resolveThemeColors() {
  const specs = [
    ['doneFill', '--color-green', 0.2],
    ['doneStroke', '--color-green'],
    ['externalStroke', '--color-cyan'],
    ['externalDimStroke', '--color-cyan', 0.5],
    ['textNormal', '--text-normal'],
    ['dimStroke', '--background-modifier-border'],
    ['dimText', '--text-faint'],
  ]
  const colors = {}
  for (const [key, varName, alpha] of specs) {
    const resolved = resolveThemeHex(varName, alpha)
    if (!resolved) {
      console.warn(
        `phaseDependencies: could not resolve ${varName}; using fallback.`,
      )
    }
    colors[key] = resolved ?? FALLBACK_COLORS[key]
  }
  return colors
}

function buildClassStyles(colors) {
  return {
    ready: ['cursor:pointer'],
    done: [
      `fill:${colors.doneFill}`,
      `stroke:${colors.doneStroke}`,
      `color:${colors.textNormal}`,
      'cursor:pointer',
    ],
    dim: [
      'fill:transparent',
      `stroke:${colors.dimStroke}`,
      'stroke-dasharray:4 3',
      `color:${colors.dimText}`,
      'cursor:pointer',
    ],
    externalReady: [
      `stroke:${colors.externalStroke}`,
      'stroke-width:2px',
      'cursor:pointer',
    ],
    externalDone: [
      `fill:${colors.doneFill}`,
      `stroke:${colors.externalStroke}`,
      'stroke-width:2px',
      `color:${colors.textNormal}`,
      'cursor:pointer',
    ],
    externalDim: [
      'fill:transparent',
      `stroke:${colors.externalDimStroke}`,
      'stroke-dasharray:4 3',
      `color:${colors.dimText}`,
      'cursor:pointer',
    ],
  }
}

function renderPhaseDependencies(dv) {
  const phase = dv.current()
  if (!phase || phase.type !== 'phase') return

  const project = phase.file.folder.replace(/\/phases$/, '')
  if (project === phase.file.folder) return

  const tasksFolder = `${project}/tasks`
  const tasks = new Map()
  for (const task of dv.pages(JSON.stringify(tasksFolder))) {
    if (task.type === 'task') tasks.set(task.file.path, task)
  }
  const externalProjects = new Map()

  const linkTarget = value => {
    if (typeof value === 'string') {
      return /^\[\[([^\]|#]+)\]\]$/.exec(value)?.[1]
    }
    if (typeof value?.path === 'string') return value.path
  }
  const resolve = (target, source) =>
    dv.app.metadataCache.getFirstLinkpathDest(target, source)?.path

  const prerequisitePath = (dependency, task) => {
    const name = linkTarget(dependency)
    const subject = `${task.file.name}: depends_on`
    if (!name) {
      throw new DependencyError(
        `${subject} expects a note link, got ${String(dependency)}.`,
      )
    }

    const path = resolve(name, task.file.path)
    if (!path)
      throw new DependencyError(`${subject} links to a missing note: ${name}.`)

    if (!path.startsWith(`${tasksFolder}/`)) {
      const externalProject = taskProject(path)
      if (!externalProject) {
        throw new DependencyError(
          `${subject} links outside any project's tasks folder: ${path}.`,
        )
      }
      if (!tasks.has(path)) {
        const externalTask = dv.page(path)
        if (externalTask?.type === 'task') {
          tasks.set(path, externalTask)
          externalProjects.set(path, externalProject)
        }
      }
    }

    if (!tasks.has(path)) {
      throw new DependencyError(
        `${subject} must link to a task note. Obsidian did not index ${path} as a task.`,
      )
    }
    return path
  }

  const prerequisites = new Map()
  const visiting = []

  const visit = path => {
    const cycleStart = visiting.indexOf(path)
    if (cycleStart !== -1) {
      const cycle = [...visiting.slice(cycleStart), path]
      throw new DependencyError(
        `Dependency cycle: ${cycle.map(p => tasks.get(p).file.name).join(' → ')}`,
      )
    }
    if (prerequisites.has(path)) return
    if (externalProjects.has(path)) {
      prerequisites.set(path, new Set())
      return
    }

    const task = tasks.get(path)
    const dependencies = task.depends_on ?? []
    if (!dv.isArray(dependencies)) {
      throw new DependencyError(
        `${task.file.name}: depends_on expects a list, got ${String(dependencies)}.`,
      )
    }

    visiting.push(path)
    const targets = new Set()
    for (const dependency of dependencies) {
      const target = prerequisitePath(dependency, task)
      visit(target)
      targets.add(target)
    }
    visiting.pop()
    prerequisites.set(path, targets)
  }

  try {
    for (const [path, task] of [...tasks]) {
      const target = linkTarget(task.phase)
      if (target && resolve(target, path) === phase.file.path) visit(path)
    }
  } catch (error) {
    if (!(error instanceof DependencyError)) throw error
    dv.header(2, 'Task dependencies')
    dv.paragraph(error.message)
    return
  }

  if (!prerequisites.size) return
  const nodes = new Map(
    [...prerequisites.keys()]
      .sort()
      .map((path, index) => [path, `task${index + 1}`]),
  )
  const escapeLabel = text =>
    String(text).replace(/[#&"<>]/g, char => `#${char.charCodeAt(0)};`)
  const nodeLabel = (task, externalProject) => {
    const title = escapeLabel(task.file.name)
    const tags = [externalProject, task.status]
      .filter(Boolean)
      .map(tag => `<code>${escapeLabel(tag)}</code>`)
    return tags.length
      ? `<small>${tags.join(' · ')}</small><br/>${title}`
      : title
  }
  const nodeState = path => {
    const { status } = tasks.get(path)
    if (status === 'Done') return 'done'
    if (status === 'Blocked' || status === 'Cancelled') return 'dim'
    // Active work stays full brightness even if a prerequisite is still open.
    if (status === 'Doing' || status === 'Review') return 'ready'
    for (const prerequisite of prerequisites.get(path)) {
      if (tasks.get(prerequisite).status !== 'Done') return 'dim'
    }
    return 'ready'
  }
  const nodeClass = path => {
    const state = nodeState(path)
    return externalProjects.has(path) ? EXTERNAL_STATE_CLASSES[state] : state
  }

  const classStyles = buildClassStyles(resolveThemeColors())
  const lines = [
    "%%{init: {'flowchart': {'padding': 20}}}%%",
    'flowchart LR',
    ...Object.entries(classStyles).map(
      ([name, props]) => `    classDef ${name} ${props.join(',')}`,
    ),
  ]
  const classes = Object.fromEntries(
    Object.keys(classStyles).map(name => [name, []]),
  )
  const encodeParam = value => encodeURIComponent(value).replace(/'/g, '%27')
  const vault = encodeParam(dv.app.vault.getName())
  const taskUri = path => {
    const file = encodeParam(path.replace(/\.md$/, ''))
    return `obsidian://open?vault=${vault}&file=${file}`
  }

  for (const [path, id] of nodes) {
    lines.push(
      `    ${id}["${nodeLabel(tasks.get(path), externalProjects.get(path))}"]`,
    )
    lines.push(`    click ${id} "${taskUri(path)}"`)
    classes[nodeClass(path)].push(id)
  }
  for (const [path, id] of nodes) {
    for (const prerequisite of [...prerequisites.get(path)].sort()) {
      lines.push(`    ${id} --> ${nodes.get(prerequisite)}`)
    }
  }
  for (const [name, ids] of Object.entries(classes)) {
    if (ids.length) lines.push(`    class ${ids.join(',')} ${name}`)
  }

  dv.header(2, 'Task dependencies')
  dv.el('div', ['```mermaid', ...lines, '```'].join('\n'))
}

renderPhaseDependencies(dv)
