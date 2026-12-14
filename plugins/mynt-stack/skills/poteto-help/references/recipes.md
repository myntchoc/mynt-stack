# Prompts worth copying

Swap in the real paths, skills, and done checks. Informal wording works.

## Understand

- `$mynt-stack:poteto-mode read <thread>. restate the underlying issue in your own words, in plain english.`
- `$mynt-stack:in-your-own-words <long or messy ask>`
- `$mynt-stack:sharpen <the prompt you're about to send>`
- `$mynt-stack:reframe <what you're building, in your own words>`
- `$mynt-stack:poteto-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- `use $mynt-stack:how to understand <subsystem>. then use $mynt-stack:why to find out why it broke recently.`
- `$mynt-stack:recall my work on <topic> from last week, then read <issue>.`
- `$mynt-stack:teach me why you implemented it this way and not <other way>. what did you trade off?`
- `$mynt-stack:poteto-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`

## Build

- Bug: `$mynt-stack:poteto-mode <symptom>. repro first, then fix and verify.`
- Bug in an app: `$mynt-stack:poteto-mode repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.`
- Bug with a cheap test: `$mynt-stack:poteto-mode repro <bug> first. if there's a cheap test path, $mynt-stack:tdd it. then fix and rerun.`
- Feature: `$mynt-stack:poteto-mode add <behavior>. <current output> stays byte-identical. verify both.`
- Refactor: `$mynt-stack:poteto-mode move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`
- Perf: `$mynt-stack:poteto-mode <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`

## Design and plan

- `$mynt-stack:poteto-mode prototype a few options for <feature>. take screenshots or videos for me to compare.`
- `$mynt-stack:poteto-mode we need <feature>. $mynt-stack:architect it first, and answer open questions with prototypes. let me review before proceeding.`
- `$mynt-stack:poteto-mode write a tutorial for how i would use <new package> first. then $mynt-stack:teach me why it beats the current one.`
- `ask $mynt-stack:arena for a second opinion on this thread and our approach.`
- `$mynt-stack:poteto-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.`
- `$mynt-stack:poteto-mode plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`

## Review and ship

- `$mynt-stack:interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.` Read the Dropped list too.
- `$mynt-stack:no-prose <dir or repo>` audits agent-facing markdown, encodes enforceable rules in code and lints, and prunes the rest by blinded ablation.
- `$mynt-stack:create-formal-verification-skill prove <property> holds in <module>, even when <steps> interleave or retry.` After merges or refactors in that code: `$mynt-stack:maintain-formal-verification-skill`.
- `$mynt-stack:swarm check every package under <dir> against its check script. one worker per package. one report.`
- `$mynt-stack:poteto-mode open the pr. small ordered commits, evidence in the description.`
- `$mynt-stack:poteto-mode babysit this pr. get it green.` For status only: `$mynt-stack:poteto-mode check on pr <number>. anything outstanding?`
- `$mynt-stack:poteto-mode land the stack.`

## Away and back

- `$mynt-stack:poteto-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. /loop until done. if you're truly stuck after a few hours, stop and write up why.`
- `$mynt-stack:show-me-your-work catch me up on what you did last night.` Read its Attention section first.
- `$mynt-stack:ketchup` catches you up on this chat since your last message and lists every call that waits on you.
- `$mynt-stack:poteto-mode full autopilot on this queue. each item is independent.`
- `$mynt-stack:poteto-mode autopilot these changes, but don't merge. i'll land them.`
- `$mynt-stack:reflect capture what we learned so the next run doesn't repeat it.` Approve only edits that change a future decision.
- `$mynt-stack:bro` restates the last reply in plain words.
