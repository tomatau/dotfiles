-- Rex config, migrated from Ghostty and iTerm2.

-- cmd+k clears the terminal; the session picker moves to shift+cmd+k.
rex.bind("cmd+k", "com.superlogical.terminal.clear")
rex.bind("shift+cmd+k", "session.switch")

-- Ghostty: ~/Library/Application Support/com.mitchellh.ghostty/config
rex.bind("ctrl+shift+enter", "pane.zoom")

-- iTerm2: Zsh profile Keyboard Map
rex.bind("cmd+left", "pane.send_key", { key = "ctrl+a" })
rex.bind("cmd+right", "pane.send_key", { key = "ctrl+e" })

-- shift+cmd+left and right select to the start and end of the line, which
-- zsh's shift-select reads as shift+home and shift+end.
rex.bind("shift+cmd+left", "pane.send_key", { key = "shift+home" })
rex.bind("shift+cmd+right", "pane.send_key", { key = "shift+end" })
rex.bind("cmd+backspace", "pane.send_key", { key = "ctrl+u" })
rex.bind("delete", "pane.send_key", { key = "ctrl+d" })

-- cmd+c copies the pane's selection as usual. While zsh is in the foreground,
-- cmd+c and cmd+x also reach it as kitty-style key codes, so it copies or cuts
-- its own shift-select selection (~/.shell/zsh_shift_select_clipboard.sh).
local terminal = "com.superlogical.terminal"

local function send_to_zsh(ctx, code)
  local process = rex.block.call(terminal, "process", { block_id = ctx.block_id })
  if process and process.foreground and process.foreground.name == "zsh" then
    rex.block.call(terminal, "write", { block_id = ctx.block_id, data = code })
  end
end

rex.action{
  name = "copy_with_zsh",
  title = "Copy, Including the zsh Selection",
  run = function(ctx)
    rex.client.queue("pane.copy")
    send_to_zsh(ctx, "\27[99;9u")
  end,
}
rex.action{
  name = "cut_zsh_selection",
  title = "Cut the zsh Selection",
  run = function(ctx) send_to_zsh(ctx, "\27[120;9u") end,
}
rex.bind("cmd+c", "copy_with_zsh")
rex.bind("cmd+x", "cut_zsh_selection")

-- Panes beside a caller that run commands, for agents and scripts. Last, so
-- a broken module leaves the bindings above in place.
require("slots")
