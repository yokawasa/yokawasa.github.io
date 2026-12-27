---
author: Yoichi Kawasaki
date: "2026-12-26T00:00:00Z"
published: true
images: ['/assets/20261226-claude-cross-review-ogp.png']
status: publish
tags:
- agent-skills
- claude
- codex
- code-review
featured: true
linkTitle: "Why I ask Claude to review Codex’s work"
description: "Even when the tests pass, I want a second opinion on the assumptions behind a change. Then I want to check that opinion against the code."
title: "claude-cross-review: An Agent Skill that asks Claude Code to review your work from Codex"
---

![](/assets/20261226-claude-cross-review-ogp.png)

I built an Agent Skill, [claude-cross-review](https://github.com/yokawasa/agent-skills/tree/main/skills/claude-cross-review), that lets Codex ask Claude Code for a code review.
Claude Code reads the diff you select and returns its findings. Codex then checks those findings against your local code and tests.
You can read the results in chat, or leave them as review comments on a pull request.

## What it does and why it helps

After Codex implements a change, I sometimes want a different model to look at the diff.
I'm especially interested in assumptions that slipped in during implementation, and in oversights that passing tests won't reveal.
With this Skill installed, you can ask for that from your Codex conversation.

```text
$claude-cross-review
Ask Claude Code to review this branch against origin/main.
Check its findings against the code and summarize them here.
Don't edit files or post to GitHub.
```

It helps in four ways.

- You don't have to open another terminal, explain the branch and paste the results back.
- Codex verifies Claude Code's findings and reports what it confirmed separately from what is still a guess. That makes it easier to decide what to fix.
- In `github` mode, the review comments, the fixes and the commit SHAs stay in the PR threads. Someone who opens the PR days later can follow what happened.
- You can preview the diff before it's sent to Claude Code.

## Install

You'll need Git, Python 3.9 or later, an authenticated Claude Code CLI and an environment where `npx` works.
If you use Codex across several projects, this command installs the Skill at the user level.

```bash
npx skills add yokawasa/agent-skills --skill claude-cross-review -a codex -g
```

Drop `-g` for a project-level install.
If you'd rather choose the target agent during installation, start with this form.

```bash
npx skills add yokawasa/agent-skills --skill claude-cross-review
```

To post to GitHub, you'll also need a GitHub connection that can comment on the target PR.
There's no GitHub Actions workflow to add to each repository.

## Read it in chat or keep it on the PR

In the default `local` mode, the results come back in chat.
Giving Codex a PR URL doesn't make it post anything to GitHub. That's handy when you want feedback on work in progress.

When you want the team to discuss the findings, ask for `github` mode.
For example, to request a review-only pass on PR #123 from inside the target repository:

```text
$claude-cross-review github
Review PR #123 and leave inline comments in English on the relevant lines.
Don't change the code this time.
```

The review is recorded as a GitHub `COMMENT` review.
Findings that map to a specific line become inline comments. Findings that don't tie to a particular line go in the summary.
The posts use your connected GitHub account, so they're labeled to make clear that Codex posted Claude Code's findings on its behalf.

If you want Codex to handle the fixes too, say how far it may go.

```text
$claude-cross-review github
Have Claude Code review PR #123 and fix the findings that hold up.
After the tests pass, commit and push to the PR branch, then reply in
each thread with what changed and the commit SHA.
Have Claude Code review the updated diff once more and post the result
on the PR. I'll resolve the threads and merge.
```

You can also say, "Fix it locally, but don't push yet."
The changed diff still gets a second review. The details of the local fixes, the test results and the follow-up review stay in chat, and the PR gets a note saying the fixes haven't been pushed.

## Trying it on the Skill's own pull request

I used the Skill to review [PR #3 in agent-skills](https://github.com/yokawasa/agent-skills/pull/3), which added `github` mode.

The first review [asked a question](https://github.com/yokawasa/agent-skills/pull/3#issuecomment-8085977756): if the same finding gets a different number each time, how do you tell duplicates apart?
We changed the instructions to match findings by file path and substance. A fix that moves the line keeps the same ID and the same thread.

Then [Claude Code's re-review](https://github.com/yokawasa/agent-skills/pull/3#discussion_r5059133961) raised a timeout problem.
Suppose the connection times out right after a post. GitHub may have saved the review even though the response never arrived.
If the agent posts again, the author gets the same comments twice. And without a response there's no review ID, so instructions that only say "fetch the comments by review ID" can't confirm whether the post succeeded.

The final fix reads all pages of reviews and inline comments, then compares the account, commit, thread and text against what the agent meant to post.
If it still can't tell whether the post went through, it stops.
[The reply describing the fix](https://github.com/yokawasa/agent-skills/pull/3#discussion_r5059136233) is in the same thread.

Across two rounds, Claude Code raised seven inline findings, and Codex replied to each thread.
The [closing summary](https://github.com/yokawasa/agent-skills/pull/3#issuecomment-8086217743) also records how far Claude Code reviewed and where Codex's own verification took over.
Someone who opens the PR days later can find out why the agent stops instead of retrying, right where the decision was made.

## What to know before you use it

**`local` mode only controls where the results appear. It doesn't stop the diff from being sent.**
In either mode, asking Claude Code for a review sends the selected diff to the model provider. Depending on your plan, that can cost money or use up your quota.
To stop before anything leaves your machine, say so explicitly: "Preview the diff only this time. Don't send it to Claude Code."

The bundled [Python helper](https://github.com/yokawasa/agent-skills/blob/main/skills/claude-cross-review/scripts/review.py) checks that the SHA-256 digest of the diff you previewed matches the one about to be sent.
That tells you whether the diff changed after you inspected it. It doesn't tell you the diff is safe to share.
Detection of sensitive data has limits. Deleted lines and surrounding context can still contain credentials or personal information, so keep the diff you send as narrow as you can.

Tools are disabled on the Claude Code side.
It can miss code outside the diff and behavior that only shows up at runtime, so the calling agent has to verify those.
The steps for posting and replying on GitHub live in the [Skill's instructions](https://github.com/yokawasa/agent-skills/blob/main/skills/claude-cross-review/references/github_review.md), and the calling agent follows them when you ask.
There's no bot watching your PRs in the background.

To start, pick one small change and ask, "How could these tests miss a break?"
When an interesting finding comes back, ask Codex to try to reproduce the failure.
