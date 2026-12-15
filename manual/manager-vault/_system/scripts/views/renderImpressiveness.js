const team = new Set(["report", "teammate", "self"])
const factors = ["architecture_decisions", "surface_areas", "risks", "operational_load", "cross_teams"]
const list = value => value == null ? [] : dv.array(value).array()
const round = value => Math.round(value * 100) / 100
const periodOf = note => String(note.period || "Unassigned")
const profile = link => link?.path ? dv.page(link.path) : null

// Bases formulas are local to phases.base. Round each share before summing, as on profiles.
function contributions(phase) {
  const count = factors.reduce((sum, field) => sum + list(phase[field]).length, 0)
  const multiplier = 1 + list(phase.intensity_reasons).length / 10
  const completeness = phase.status === "Done" ? 1 : phase.status === "Doing" ? 0.5 : 0
  const score = round(count * multiplier * completeness)
  const leads = list(phase.lead).filter(link => profile(link)?.role !== "Product Lead")
  const contributors = list(phase.contributors)
  const support = [...list(phase.minor_contributors), ...list(phase.reviewers)]
  const leadWeight = 4 + score / 4
  const weight = Math.max(leads.length, 1) * leadWeight + contributors.length * 2 + support.length

  // Match the profile's role precedence if someone appears in multiple fields.
  const shares = new Map()
  function credit(links, role, units) {
    for (const link of links) {
      const person = profile(link)
      if (person?.type !== "person" || !team.has(person.relation)) continue
      if (shares.has(person.file.path)) continue
      shares.set(person.file.path, { person, phase, role, share: round(score * units / weight) })
    }
  }
  credit(leads, "Lead", leadWeight)
  credit(contributors, "Contributor", 2)
  credit(support, "Support", 1)
  return [...shares.values()]
}

function renderPeriod(title, shares, bumps) {
  const rows = new Map()
  for (const { person, phase, role, share } of shares) {
    const path = person.file.path
    if (!rows.has(path)) {
      rows.set(path, { person, Lead: 0, Contributor: 0, Support: 0, phases: [], bumps: [], penalty: 0 })
    }
    const row = rows.get(path)
    row[role] += share
    row.phases.push(phase.file.link)
  }
  for (const bump of bumps) {
    const row = rows.get(profile(bump.person)?.file.path)
    if (!row) continue
    row.bumps.push(bump.file.link)
    row.penalty += bump.size === "major" ? 0.1 : bump.size === "minor" ? 0.025 : 0
  }

  const results = [...rows.values()].map(row => {
    const gross = round(row.Lead + row.Contributor + row.Support)
    const score = round(gross * (1 - Math.min(row.penalty, 0.5)))
    return [row.person.file.link, row.person.role, score, gross, round(gross - score),
      round(row.Lead), round(row.Contributor), round(row.Support), row.phases, row.bumps]
  })
  dv.header(2, title)
  dv.table(
    ["Person", "Role", "Impressiveness", "Gross", "Penalty", "Lead", "Contributor", "Support", "Phases", "Bumps"],
    results.sort((a, b) => b[2] - a[2] || b[3] - a[3])
  )
}

const shares = dv.pages('"projects"').where(page => page.type === "phase").array().flatMap(contributions)
const bumps = dv.pages('"records/people"').where(page => page.type === "bump").array()
if (!shares.length) {
  dv.paragraph("No phases linked to reports, teammates, or yourself yet.")
} else {
  const periods = new Set(shares.map(entry => periodOf(entry.phase)))
  for (const period of [...periods].sort().reverse()) {
    renderPeriod(period, shares.filter(entry => periodOf(entry.phase) === period),
      bumps.filter(bump => periodOf(bump) === period))
  }
  renderPeriod("All periods", shares, bumps)
}
