---
name: architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for $mynt-stack:architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
---

Follow the user's scope and host permissions throughout. Get authorization for destructive actions, external writes and messages. Respect the active worktree and approval policy. Delegate only when permitted and available. Otherwise work locally and report missing independent checks.

# Architect

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign instead of patching if workarounds repeat.

For a large or contested design, run the **arena** skill instead of sketching alone.
