---
title: Projects
description: The problems behind a few of my open source projects.
---
## dtx

I wanted to run a test with my staging API key without exporting it to my shell. I built dtx on top of dotenvx so I could choose an environment and pass its secrets to a single command.

[Source code](https://github.com/yokawasa/dtx) · [Why I built it](/posts/dtx/)

## Claude cross-review

After Codex writes a change, I sometimes want a second model to question its assumptions. This skill sends a selected diff to Claude Code and lets Codex check the findings against the code and tests.

[Source code](https://github.com/yokawasa/agent-skills/tree/main/skills/claude-cross-review) · [How I use it](/posts/claude-cross-review-en/)

## Postman CLI completion

I kept running `postman --help` to look up commands I’d used before. I wrote completion scripts for zsh, bash, and fish so I could find the next argument without leaving the command line. This is an unofficial personal project.

[Source code](https://github.com/yokawasa/postman-cli-completion) · [Why I built it](/posts/postman-cli-completion/)

## Finched Rails CLI

I wanted to try Rails on a Mac where I already ran containers with Finch. A small fork of Docked Rails CLI let me use the tools I had.

[Source code](https://github.com/yokawasa/finched-rails-cli) · [Getting started](/posts/finched-rails-cli/)

[More projects on GitHub](https://github.com/yokawasa?tab=repositories)
