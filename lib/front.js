// Acts on the front Rex window (index 0 of System Events' windows()), which
// is the one a tab was just torn into. argv: action, then its numbers.
//   size W H   set the size until it holds twice in a row
//   raise      bring it in front of the other windows
//   list       every Rex window as System Events sees it
function run(argv) {
  const rex = Application("System Events").processes.byName("Rex")
  const windows = rex.windows()
  if (argv[0] === "list") return windows.map((w, i) => i + "\t" + w.name() + "\t" + w.position() + "\t" + w.size()).join("\n")
  if (windows.length === 0) return "no Rex window"
  const win = windows[0]
  if (argv[0] === "raise") {
    win.actions["AXRaise"].perform()
    return "raised " + win.name()
  }
  if (argv[0] === "size") {
    const w = Number(argv[1]), h = Number(argv[2])
    let held = 0
    for (let j = 0; j < 30 && held < 2; j++) {
      const now = win.size()
      if (Math.abs(now[0] - w) < 2 && Math.abs(now[1] - h) < 2) held++
      else { held = 0; win.size = [w, h] }
      delay(0.2)
    }
    return "size " + win.size()
  }
  return "unknown action " + argv[0]
}
