-- Runs lib/front.js inside the Rex server, which has Accessibility.
-- rex.args: script (path to front.js), action, a, b.
local js = io.open(rex.args.script):read("*a")
local argv = { "osascript", "-l", "JavaScript", "-e", js, rex.args.action }
if rex.args.a then argv[#argv + 1] = tostring(rex.args.a) end
if rex.args.b then argv[#argv + 1] = tostring(rex.args.b) end
local r = rex.exec(argv)
io.write(tostring(r and r.stdout or ""), tostring(r and r.stderr or ""))
