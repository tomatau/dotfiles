--[[
Slots: panes beside a caller's pane, each labelled with its name, that run one
command at a time.

  rex do -s "$REX_BLOCK" -b "$REX_BLOCK" slots_start --args '{"slots":[
    {"name":"tests","cwd":"/path/to/repo","command":["make","test"]}]}'
  rex wait tests -s "$REX_BLOCK" --for 30m --json

Each command starts in a fresh pane. In a slot that exists, the pane takes the
old one's place and the old one closes, so the layout stays put. A new slot
joins a column to the right of the caller's pane, opening it if needed, and new
slots share their space evenly. Start slots that begin together in one call:
separate calls run at once and could each open a column.

The command runs as given, found on the PATH your login shell sets, from cwd,
which must exist. The pane stays open after the command exits, for reading,
so rex wait returns its exit code even when it has already exited. Starts
nothing if a slot is malformed or still running.

Returns each started slot's pane id.
]]

local SHELL = "com.superlogical.terminal.shell"

-- Each slot's name and pane id, leaving out the caller's pane.
local function placed(caller)
  local listed = assert(rex.session.list_blocks({}))
  local found = {}
  for _, block in ipairs(listed.blocks) do
    if block.placement == "placed" and block.label
      and block.block_id ~= caller then
      found[block.label] = block.block_id
    end
  end
  return found
end

-- Each start makes a fresh pane, so a pane that has not exited is still
-- running.
local function finished(session, block)
  return assert(rex.call("block.method", {
    session_id = session, block_id = block, method = "process",
  })).last_exit
end

local function start(ctx, args)
  local wanted = args.slots
  if type(wanted) ~= "table" or #wanted == 0 then
    error([[pass the slots: --args '{"slots":[{"name":...}]}']], 0)
  end
  if not ctx.block_id or not ctx.session_id then
    error([[pass your pane: -s "$REX_BLOCK" -b "$REX_BLOCK"]], 0)
  end

  local slots = placed(ctx.block_id)
  local named, unplaced = {}, 0
  for _, slot in ipairs(wanted) do
    if type(slot.name) ~= "string" then error("give each slot a name", 0) end
    if named[slot.name] then
      error("slot " .. slot.name .. " given twice", 0)
    end
    named[slot.name] = true
    if type(slot.command) ~= "table" or #slot.command == 0 then
      error("give " .. slot.name .. " a command list: [program, args...]", 0)
    end
    local cwd = type(slot.cwd) == "string" and io.open(slot.cwd)
    if not cwd then error("give " .. slot.name .. " an existing cwd", 0) end
    cwd:close()
    local old = slots[slot.name]
    if old and not finished(ctx.session_id, old) then
      error("slot " .. slot.name .. " is still running", 0)
    end
    if not old then unplaced = unplaced + 1 end
  end

  local function move(block, place)
    place.block_id = block
    assert(rex.session.move_block(place))
  end

  -- A new slot splits the one above it, the last new slot or any slot in the
  -- column, keeping for it 1/(n+1) of the space, where n counts the new slots
  -- still to place.
  local last
  local started = {}
  for _, slot in ipairs(wanted) do
    local block = assert(rex.session.new_block({
      flavor = SHELL,
      label = slot.name,
      options = {
        command = slot.command,
        cwd = slot.cwd,
        exit = { on_completion = false },
      },
    })).block_id
    local old = slots[slot.name]
    if old then
      move(block, { anchor_block_id = old })
      assert(rex.call("block.close", {
        session_id = ctx.session_id, block_id = old,
      }))
      slots[slot.name] = block
    else
      local _, any_slot = next(slots)
      local above = last or any_slot
      if above then
        move(block, { anchor_block_id = above, direction = "vertical",
          ratio = 1 / (unplaced + 1), side = "after" })
      else
        move(block, { anchor_block_id = ctx.block_id,
          direction = "horizontal", ratio = 0.4, side = "after" })
      end
      last, unplaced = block, unplaced - 1
    end
    started[slot.name] = block
  end
  return started
end

rex.action{
  name = "slots_start",
  title = "Start Commands in Slots",
  args = { slots = "array" },
  run = start,
}
