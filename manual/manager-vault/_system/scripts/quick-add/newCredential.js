module.exports = async ({ app, quickAddApi, obsidian }) => {
  const { commands, vault, workspace } = app
  const encrypt = "meld-encrypt:in-place-encrypt"
  if (!commands.commands[encrypt]) return new obsidian.Notice("Enable Meld Encrypt first.")

  const { categories } = obsidian.parseYaml(
    await vault.adapter.read("_system/config/vocabularies/credential-types.yml")
  )
  const fields = await quickAddApi.requestInputs([
    { id: "service", label: "Service", type: "text" },
    { id: "credential_type", label: "Credential type", type: "dropdown", options: Object.keys(categories) },
    { id: "used_by", label: "Used by", type: "text" },
    { id: "provider", label: "Provider", type: "text" },
    { id: "expires", label: "Expires", type: "text", placeholder: "YYYY-MM-DD (optional)" },
  ], {
    title: "New credential",
    description: "These fields are public within the vault. Enter the secret only in the next Meld Encrypt dialog.",
  })

  const service = fields.service.trim()
  const usedBy = fields.used_by.trim()
  const expires = fields.expires.trim()
  if (!service || !Object.hasOwn(categories, fields.credential_type)) {
    return new obsidian.Notice("Choose a service and credential type.")
  }
  if (expires && !obsidian.moment(expires, "YYYY-MM-DD", true).isValid()) {
    return new obsidian.Notice("Use YYYY-MM-DD for the expiry date.")
  }
  const title = [service, usedBy].filter(Boolean).join(" — ")
  if (/[\\/:*?"<>|#^[\]]/.test(title) || title.startsWith(".")) {
    return new obsidian.Notice("Use filename-safe names for Service and Used by.")
  }
  const path = `records/credentials/${title}.md`
  if (vault.getAbstractFileByPath(path)) return new obsidian.Notice(`${title} already exists.`)

  const metadata = obsidian.stringifyYaml({
    type: "credential",
    date_created: obsidian.moment().format("YYYY-MM-DDTHH:mm"),
    service,
    credential_type: fields.credential_type,
    used_by: usedBy || null,
    provider: fields.provider.trim() || null,
    expires: expires || null,
    aliases: null,
    tags: ["records", "credential"],
  })
  const file = await vault.create(path, `---\n${metadata.trimEnd()}\n---\n# [[${title}]]\n\n`)
  const leaf = workspace.getLeaf("tab")
  await leaf.openFile(file, { active: true, state: { mode: "source" } })

  // On an empty line Meld prompts for text and inserts only the encrypted block.
  const view = workspace.getActiveViewOfType(obsidian.MarkdownView)
  if (view?.file !== file || view.getMode() !== "source" || view.editor.getLine(view.editor.lastLine()) !== "") {
    return new obsidian.Notice("Metadata saved. Run Meld Encrypt on a blank line before entering the secret.")
  }
  view.editor.focus()
  view.editor.setCursor({ line: view.editor.lastLine(), ch: 0 })
  commands.executeCommandById(encrypt)
}
