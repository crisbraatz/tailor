---
name: tailor-resume-session
description: Resumes a Tailor command that stopped before finishing — an interview halfway through, a plan, or execution — in the same or another AI tool on this computer (for example after a usage limit). Use when the user wants to continue where Tailor stopped.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-resume-session

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

1. Read `~/.tailor/app/core/README.md`, every file it lists, and the policies skill.
2. Identify the running tool ([tiers](~/.tailor/app/core/tiers.md)).
3. No `.tailor/session/lock.json` → tell the user there is nothing to resume and run the `tailor` entry
   point logic. Stop.
4. Follow [resume](~/.tailor/app/core/resume.md): read the lock, checkpoint, interview and plan; tell the user
   in one or two sentences where it stopped; set `lock.json` → `tool` to the current tool.
5. Load the skill of the interrupted command (`checkpoint.json` → `command`) from
   `~/.tailor/app/commands/<command>/SKILL.md` and continue from `checkpoint.json` → `next`:
   - Interview: re-read the answers already given; never ask them again; ask the next question.
   - Plan: if `plan.md` is complete, go to execution; otherwise finish it.
   - Execution: tasks with status `done` stay done; re-check the gates for `doing` tasks before continuing;
     respect the attempt counters in `checkpoint.json` → `attempts`.
6. From here on, the original command's rules apply until it saves and deletes the session.
