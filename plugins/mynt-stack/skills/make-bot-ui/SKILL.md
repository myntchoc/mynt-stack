---
name: make-bot-ui
description: >-
  Use when building a custom UI (page, dashboard, buttons) that should wake a
  Grok Bot over a webhook, when the user must provide a webhook sender key, or
  when exposing that UI on Tailscale.
---

Follow the user's scope and host permissions throughout. Get authorization for destructive actions, external writes and messages. Respect the active worktree and approval policy. Delegate only when permitted and available. Otherwise work locally and report missing independent checks.
# How to make a bot UI

Build a page the user clicks. A server on this computer POSTs JSON to a webhook routine. The bot wakes with that JSON. Keep the sender key on the server. Do not put the sender key in the browser, in chat, or in this skill.

## Verify the integration

Codex has no built-in Grok routine provisioning or secret-request card. Use an authorized webhook provider only when its documented contract, endpoint and server-side secret store are available. Otherwise report the gap and stop before connecting. Never request credentials in chat.

Serve the UI on loopback by default. Authenticate actions and validate input on the server. Keep credentials out of client code, logs and Git. Only expose the UI to approved peers on request. Verify with an authorized harmless event, check that failures are visible, and report the observed result.
