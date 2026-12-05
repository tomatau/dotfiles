#!/usr/bin/env zsh

# Copy and cut the shift-select selection with Cmd+C and Cmd+X. Terminals don't
# send Cmd keys to programs, so Rex is set to send them to zsh as kitty-style
# key codes: CSI 99;9u for Cmd+C and CSI 120;9u for Cmd+X (~/.config/rex).

[[ "$OSTYPE" == darwin* ]] || return

# Both widgets leave the selected text in $CUTBUFFER.
function shift-select::copy() {
  zle copy-region-as-kill -w
  print -rn -- "$CUTBUFFER" | pbcopy
}
zle -N shift-select::copy

function shift-select::cut() {
  zle shift-select::kill-region
  print -rn -- "$CUTBUFFER" | pbcopy
}
zle -N shift-select::cut

# Without a selection the keys do nothing, rather than typing their codes.
function shift-select::ignore() {}
zle -N shift-select::ignore

bindkey -M shift-select '^[[99;9u' shift-select::copy
bindkey -M shift-select '^[[120;9u' shift-select::cut
bindkey -M emacs '^[[99;9u' shift-select::ignore
bindkey -M emacs '^[[120;9u' shift-select::ignore
