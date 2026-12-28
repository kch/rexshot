-- Moves the tab the app is showing into a window of its own.
-- rex.args: app, session, block.
local _, problem = rex.call("client.perform", {
  client_id = rex.args.app,
  action = "client.tab.move_to_new_window",
  session_id = rex.args.session,
  block_id = rex.args.block,
})
print(problem and ("tear off failed: " .. tostring(problem)) or "torn off")
