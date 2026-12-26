---
author: Yoichi Kawasaki
date: "2026-12-26T00:00:00Z"
published: true
status: publish
tags:
- agent-skills
- claude
- codex
- code-review
title: How I get Claude Code to review my work in Codex and keep the conversation on GitHub
---

You submit a pull request review. The request times out before GitHub sends back a review ID. Do you try again?

That question came up when I asked Claude Code to review [claude-cross-review](https://github.com/yokawasa/agent-skills/tree/main/skills/claude-cross-review), an Agent Skill I built to bring a second reviewer into my Codex workflow.

GitHub may have saved the review even though the response never arrived. If you retry immediately, the author could get the same comments twice. And if your recovery instructions start with “look up the comments by review ID,” you're stuck.

I’ll come back to how we fixed that. First, here’s what it takes to get a second opinion inside Codex.

## A second review without the copy and paste

After Codex implements a change, I sometimes want Claude Code to take a fresh look. I’m especially interested in assumptions that slipped into the implementation and tests that might pass for the wrong reason.

I used to have to explain the branch in another terminal, bring the findings back to Codex, then reconstruct the discussion on GitHub if I wanted anyone else to see it. I wanted to start that whole process with a prompt like this one.

```text
$claude-cross-review
Ask Claude Code to review this branch against origin/main.
Check its findings against the code and summarize them here.
Don't edit files or post to GitHub.
```

Claude Code gets the selected diff and returns a static review. Codex can then open the surrounding code, try to reproduce a failure and run the relevant tests. That division of work is useful when a plausible finding depends on a detail outside the patch.

## Install the skill

You’ll need Git, Python 3.9 or later, an authenticated Claude Code CLI and an environment with `npx`. I use the skill across projects, so I install it globally for Codex.

```bash
npx skills add yokawasa/agent-skills --skill claude-cross-review -a codex -g
```

Drop `-g` for a project-level install. To choose the agent during installation, use the shorter command.

```bash
npx skills add yokawasa/agent-skills --skill claude-cross-review
```

To publish a review, you’ll also need a GitHub connection with permission to comment on the target PR. There’s no GitHub Actions workflow to set up in each repository.

## Decide where the review belongs

The default mode, `local`, keeps the findings in chat. You can give Codex a PR URL to identify the change without granting permission to post. That’s how I’d start with a work in progress.

When I want the discussion on the PR, I ask for `github` mode. Here’s a review-only request from inside the target repository.

```text
$claude-cross-review github
Review PR #123. Leave inline comments where you can identify
the relevant lines. Don't change the code.
```

The calling agent submits a GitHub `COMMENT` review. Findings that map to specific lines get inline comments. Anything that can’t be anchored reliably goes in the summary. The posts appear under the connected GitHub account, with labels identifying Claude Code’s findings and Codex’s own verification.

For a full round of fixes, I spell out what Codex may change and publish.

```text
$claude-cross-review github
Have Claude Code review PR #123. Fix confirmed issues and run the tests.
Commit and push the fixes to the PR branch. Reply in each thread with
what changed and the commit SHA. Ask Claude Code to review the updated
patch once more and post the results. Leave resolution and merging to me.
```

You can also ask for fixes without a push. In that case, Claude Code reviews the changed local patch once. Details of the unpublished changes, test results and follow-up review stay in chat. The PR gets a note that the fixes haven’t been pushed. Someone reading the PR can tell what’s actually in the branch.

## What happened when we used it on its own pull request

[PR #3 in agent-skills](https://github.com/yokawasa/agent-skills/pull/3) added GitHub mode. The [first review](https://github.com/yokawasa/agent-skills/pull/3#issuecomment-8085977756) raised a practical problem with numbering findings. If a reviewer assigns IDs in the order it spots issues, the same bug might be called `F1` today and `F3` tomorrow.

We changed the instructions to match findings by file path and substance. If a fix moves the relevant line, keep the original ID and discussion thread.

Then [Claude Code pointed out the timeout problem](https://github.com/yokawasa/agent-skills/pull/3#discussion_r5059133961). The instructions explained how to fetch comments for a known review. They didn’t explain how to recover when the write might have succeeded but the review ID was missing.

The fix was to read all pages of reviews and inline comments before retrying. The agent can compare the account, commit, thread and text against what it meant to post. If it still can’t tell whether the write succeeded, it stops. You can see [the response describing the fix](https://github.com/yokawasa/agent-skills/pull/3#discussion_r5059136233) in the same thread.

Across two rounds, Claude Code raised seven inline findings. Codex replied to each one. The [closing summary](https://github.com/yokawasa/agent-skills/pull/3#issuecomment-8086217743) also records exactly which revision Claude Code reviewed and which final edits Codex checked separately.

That thread is the part I’d most want to keep. The next person tempted to simplify the retry logic can find the failure scenario right next to the decision.

## What leaves your machine?

**Local mode controls where the review is published.** Asking Claude Code for a review sends the selected patch to the model provider and can consume paid usage or quota. To inspect the patch without sending it, ask for “a local preview only, with no Claude request.”

The bundled [Python helper](https://github.com/yokawasa/agent-skills/blob/main/skills/claude-cross-review/scripts/review.py) checks that the SHA-256 digest of the bytes about to be sent matches the preview. That tells you whether the patch changed after inspection. It can’t tell you whether the patch is safe to share. The helper catches some common sensitive patterns, but you still need to check filenames, deleted lines and surrounding context.

Claude Code runs with tools disabled for the review. It can miss behavior that depends on code outside the diff or on a running system. The calling agent handles verification and follows the [GitHub posting instructions](https://github.com/yokawasa/agent-skills/blob/main/skills/claude-cross-review/references/github_review.md) on demand. There’s no background bot watching the PR.

If you’re trying the skill for the first time, pick one small change and ask, “What could break while these tests still pass?” Then ask Codex to reproduce the most interesting answer.
