---
name: rexshot
description: Screenshot a Rex window, one window only, or stage one command in a torn-off Rex window of its own for a clean screenshot (README images, demos). Use whenever a picture of a Rex pane, tab or window is needed, instead of a full-screen capture.
---

# rexshot

    rexshot                         # list Rex windows: id, title, bounds
    rexshot capture 3346 out.png    # one window by id, no shadow
    rexshot capture tags out.png    # or by a title substring, if only one matches

Listing and capturing need no permission: the window list comes from
CoreGraphics and the picture from `screencapture -l`. Capture one window,
never the whole screen, and look at the picture before showing it to anyone.

## Setup, once

Link the repo as a skill and the script onto the PATH:

    ln -s ~/src/rexshot ~/.claude/skills/rexshot
    ln -s ~/src/rexshot/rexshot ~/bin/rexshot

Moving, sizing and raising windows goes through System Events, which only
answers a process with Accessibility. Claude's shell doesn't have it, and
shouldn't. The Rex server does: in System Settings, Privacy & Security,
Accessibility, `Rex Server.app` is on, the one in
`~/Library/Application Support/com.superlogical.rex/RexServer/Versions/Current/`.
So rexshot runs its window scripts inside the server: `rex do` a Lua script
that calls `rex.exec({ "osascript", "-l", "JavaScript", ... })`. An osascript
run straight from the shell fails or sees nothing.

A Rex update installs a new `Versions/NNNN/Rex Server.app`; if window steps
start failing after one, check the Accessibility entry still points at it.

## A command in a window of its own

For a README shot: a fresh tab, a bare `$` prompt, one command, a window
sized to fit. Check every step before taking the next; each one has gone
wrong at least once.

1. **New tab.** `rexshot new LABEL DIR` prints `WINDOW BLOCK`. It starts
   `bash --norc --noprofile -i` with `PS1='$ '`, so no prompt theme, no
   history, no rc noise. Put the tools the command needs on
   `REXSHOT_PATH`. Check: `rex window ls --json` has the new window as
   `active_window_id`.

2. **Show it.** `rexshot show WINDOW`. The server marking the tab active is
   not the app showing it, and the app's tab actions work on the tab it
   shows. Check by capturing the main window and looking: the new tab must
   be the one in view, highlighted in the sidebar.

3. **Title.** `new` already titled the block LABEL; `rex window new` alone
   names only the tab, and the title bar would read "bash /the/whole/cwd".
   `rexshot name BLOCK LABEL` retitles one later.

4. **Tear it off.** `rexshot tearoff BLOCK`. Check: `rexshot` lists a new
   window, and a capture of the main window says "LABEL is open in another
   window".

5. **Size it.** `rexshot size W H`, in points (the capture is twice that on
   a Retina screen). It sizes the front window, which right after the tear-off
   is the new one. Check with `rexshot`: the new window has the size and the
   main window kept its own. Rex won't go below 480 points high. Checking
   the front window's title first proves nothing: right after a tear-off the
   main window carries the same title.

6. **Raise it.** `rexshot raise`. Rex doesn't draw a covered window.

7. **Run.** `rexshot run BLOCK 'command'` clears the screen with Ctrl-L,
   which keeps the prompt, and types the command. Wait for it to finish.
   Run it after sizing: the output wraps and pictures scale to the size the
   terminal has when it runs.

8. **Capture.** `rexshot capture ID out.png`, look at it, then
   `open -g -a Preview out.png` for the person.

Leave the window open for a retake: run, raise, capture again. Closing the
torn-off window sends the tab back into its session.

## Ways it goes wrong

- **Tearing off the wrong tab.** `client.tab.move_to_new_window` moves
  whatever tab the app shows, whatever `block_id` you pass. With step 2
  skipped, that was my own session tab, torn into a window and then shrunk.
  Never run tab or window actions without having looked at what's in front.
- **Trusting the server's idea of focus.** `active_window_id` changed; the
  app kept showing the old tab. Only a capture tells you what's in view.
- **Telling windows apart by title.** A Rex window's title is the session's
  active tab and host ("tags - hidden-summit"), so after a tear-off two
  windows often share one title. Use the window id from `rexshot`;
  `capture` refuses a title that matches more than one window.
- **Telling windows apart by System Events position.** System Events
  reported the same position for two windows that the window server put 22
  points apart. Pick the front window, then check the result with `rexshot`.
- **Capturing a covered window.** The picture came out as a bare prompt
  although the terminal held the output: Rex hadn't drawn it. Raise first.
- **Clearing with `clear;` in the command.** It wipes the command line too.
  Ctrl-L before typing keeps the prompt and the command on screen.
- **A stray keystroke on the prompt.** A fresh tab once had a letter on its
  line. Ctrl-L doesn't clear the line; send Ctrl-U first if one is there.
- **`rex send BLOCK text`.** `rex send` takes the block as `-b BLOCK`. A
  bare argument is text, and with no `-b` it goes to `REX_BLOCK`: your own
  pane.
- **`rex block rename -b`.** That one takes the block as a plain argument.
- **Lua's `read("a")`.** The server's Lua wants `read("*a")`.
- **Sizing before the window exists.** Right after a tear-off Rex is still
  laying the window out and resets the size; `size` sets it until it holds
  twice in a row.
- **Running before sizing.** New panes report 80x24 for about half a second,
  and a command run then wraps early and draws pictures at the wrong size.
- **A full-screen capture.** It catches everything else on screen,
  including whatever the person has open. One window, always.

## Files

- `rexshot`: the commands above.
- `lib/front.js`: size, raise and list the front Rex window (JXA).
- `lib/osa.lua`: runs `front.js` inside the Rex server.
- `lib/tearoff.lua`: the tear-off, as a call to the app client.
