#!/usr/bin/env bash

set-strict-mode() {
  # exit immediately on non-zero exit code
  set -e
  # no silent errors
  set -u
  # don't mask errors in pipeline
  set -o pipefail
  # print executed commands
  # set -x
}

# wait-until <seconds> <command> [args...]: retry once a second until success.
wait-until() {
  local deadline=$((SECONDS + $1))
  shift
  until "$@"; do
    (( SECONDS < deadline )) || return 1
    sleep 1
  done
}

# Print non-empty lines in the first list absent from the second, in input order.
list-difference() {
  local line excluded=$'\n'"$2"$'\n'
  while IFS= read -r line; do
    if [[ -n "$line" && "$excluded" != *$'\n'"$line"$'\n'* ]]; then
      printf '%s\n' "$line"
    fi
  done <<< "$1"
}

# Return compact JSON so strings containing whitespace round-trip unchanged.
read-json-string-array() {
  jq -sce --arg file "$1" '
    if length != 1 or (.[0] | type) != "array" then
      error("\($file): expected one array of strings")
    else .[0] end
    | to_entries | map(
        if (.value | type == "string" and length > 0) then .value
        else error("\($file)[\(.key)]: expected a non-empty string") end
      )
  ' "$1"
}

# Install a proto tool at its globally pinned version, or latest if unpinned.
# A bare `proto install <tool>` always installs latest, which leaves the shim
# resolving to a pinned version that was never installed.
proto-install() {
  local tool="$1"
  local config="${PROTO_HOME:-$HOME/.proto}/.prototools"
  local pinned=""
  if [[ -e "$config" ]]; then
    pinned="$(python3.12 - "$config" "$tool" <<'PY'
import sys
import tomllib

config_path, tool = sys.argv[1:]
with open(config_path, "rb") as config:
    pin = tomllib.load(config).get(tool, "")
if not isinstance(pin, str):
    sys.exit(f"{config_path}: expected a version string for {tool}")
print(pin)
PY
    )" || return
  fi
  proto install "$tool" ${pinned:+"$pinned"}
}

p-header() {
  local color="$1"
  local message="$2"
  case "$color" in
    "red") printf "\n\e[31m%s\n\e[0m" "$message" ;;
    "green") printf "\n\e[32m%s\n\e[0m" "$message" ;;
    "purple") printf "\n\e[35m%s\n\e[0m" "$message" ;;
    "amber") printf "\n\e[33m%s\n\e[0m" "$message" ;;
    "blue") printf "\n\e[34m%s\n\e[0m" "$message" ;;
    "white") printf "\n\e[37m%s\n\e[0m" "$message" ;;
    *) printf "\n%s\n" "$message" ;;
  esac
}
