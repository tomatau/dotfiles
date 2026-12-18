const CREDENTIAL_DEFINITION = '_system/config/content-types/credential.yml'
const MELD_PLUGIN = 'meld-encrypt'
const MELD_ENCRYPT_COMMAND = `${MELD_PLUGIN}:in-place-encrypt`

module.exports = async ({ app, quickAddApi, obsidian }) => {
  const { commands, metadataCache, vault, workspace } = app
  if (!commands.commands[MELD_ENCRYPT_COMMAND]) {
    return new obsidian.Notice('Enable Meld Encrypt first.')
  }
  const meld = app.plugins.getPlugin(MELD_PLUGIN)
  if (!meld?.pluginSettings?.featureInplaceEncrypt?.expandToWholeLines) {
    return new obsidian.Notice(
      'Enable “Expand selection to whole line” in Meld Encrypt settings.',
    )
  }

  const {
    collection,
    content_type: contentType,
    resources,
  } = obsidian.parseYaml(await vault.adapter.read(CREDENTIAL_DEFINITION))
  const vocabulary = resources['credential-types']
  const values = obsidian.parseYaml(await vault.adapter.read(vocabulary.path))
  const categories = values[vocabulary.values_key]
  const records = vault
    .getMarkdownFiles()
    .filter(file => file.path.startsWith(`${collection}/`))
    .map(file => metadataCache.getFileCache(file)?.frontmatter)
    .filter(frontmatter => frontmatter?.type === contentType)
  const fields = await quickAddApi.requestInputs([
    suggestFrom(records, {
      id: 'service',
      label: 'Service',
      description: 'These fields are public within the vault. Enter the secret only in the next Meld Encrypt dialog.',
    }),
    {
      id: 'credential_type',
      label: 'Credential type',
      type: 'dropdown',
      options: Object.keys(categories),
    },
    suggestFrom(records, { id: 'used_by', label: 'Used by', optional: true }),
    suggestFrom(records, { id: 'provider', label: 'Provider', optional: true }),
    {
      id: 'expires',
      label: 'Expires',
      type: 'text',
      placeholder: 'YYYY-MM-DD',
      optional: true,
    },
  ])

  const service = fields.service.trim()
  const usedBy = fields.used_by.trim()
  const expires = fields.expires.trim()
  if (!service || !Object.hasOwn(categories, fields.credential_type)) {
    return new obsidian.Notice('Choose a service and credential type.')
  }
  if (expires && !obsidian.moment(expires, 'YYYY-MM-DD', true).isValid()) {
    return new obsidian.Notice('Use YYYY-MM-DD for the expiry date.')
  }
  const title = [service, usedBy].filter(Boolean).join(' — ')
  if (/[\\/:*?"<>|#^[\]]/.test(title) || title.startsWith('.')) {
    return new obsidian.Notice(
      'Use filename-safe names for Service and Used by.',
    )
  }
  const path = `${collection}/${title}.md`
  if (vault.getAbstractFileByPath(path))
    return new obsidian.Notice(`${title} already exists.`)

  const metadata = obsidian.stringifyYaml({
    type: contentType,
    date_created: obsidian.moment().format('YYYY-MM-DDTHH:mm'),
    service,
    credential_type: fields.credential_type,
    used_by: usedBy || null,
    provider: fields.provider.trim() || null,
    expires: expires || null,
    aliases: null,
    tags: ['records', 'credential'],
  })
  const file = await vault.create(
    path,
    `---\n${metadata.trimEnd()}\n---\n# [[${title}]]\n\n`,
  )
  const leaf = workspace.getLeaf('tab')
  await leaf.openFile(file, { active: true, state: { mode: 'source' } })

  // On an empty line Meld prompts for text and inserts only the encrypted block.
  const view = workspace.getActiveViewOfType(obsidian.MarkdownView)
  if (
    view?.file !== file ||
    view.getMode() !== 'source' ||
    view.editor.getLine(view.editor.lastLine()) !== ''
  ) {
    return new obsidian.Notice(
      'Metadata saved. Run Meld Encrypt on a blank line before entering the secret.',
    )
  }
  view.editor.focus()
  view.editor.setCursor({ line: view.editor.lastLine(), ch: 0 })
  commands.executeCommandById(MELD_ENCRYPT_COMMAND)
}

function suggestFrom(records, field) {
  const values = records
    .map(record => record[field.id])
    .filter(value => typeof value === 'string' && value.trim())
    .map(value => value.trim())
  return {
    ...field,
    type: 'suggester',
    options: [...new Set(values)].sort((a, b) => a.localeCompare(b)),
    suggesterConfig: { allowCustomInput: true },
  }
}
