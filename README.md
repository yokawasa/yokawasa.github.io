# Yoichi Kawasaki

The source for [yokawasa.github.io](https://yokawasa.github.io/). The writing archive is called *unofficialism*. Every article comes from this repository. There is no external feed import.

## Publish an essay

Create a Markdown file in [content/posts](content/posts) in the GitHub editor or run the following command with Hugo 0.125.3.

```sh
hugo new content posts/2026-12-27-example.md
```

Use a publication date and a stable slug in the filename. The filename above produces `/posts/example/`. The filename date takes precedence over the date in the header.

```yaml
---
title: "What made this test worth writing?"
description: "The concrete problem and the decision it led to, in one or two sentences."
draft: true
featured: false
tags: [testing]
---
```

Write the English article below the header. Start with the problem, show the decision and its trade-offs, and give the reader a conclusion they can use. For an optional link to a Japanese walkthrough, add the following inside the header.

```yaml
japanese:
  - title: "Step-by-step example"
    url: "https://example.com/ja/guide"
```

Set `draft: false` when ready. Changes on pull requests build without deploying. A push or merge to `master` builds and publishes the site to `gh-pages` through [GitHub Actions](.github/workflows/gh-page.yml). Future dates require another build after that date. Drafts are excluded from the site but the repository itself is public.

Use `featured: true` to choose the essay on the front page. The newest featured essay wins. Without a selection the latest published essay appears. The next three entries update automatically. An optional `linkTitle` gives a shorter display title while retaining the original title in metadata and feeds.

For Japanese articles already in the archive, `description` and `english` form a two-paragraph English reading note. The original Markdown remains available in a disclosure on the same URL. Use the main Markdown body for new English essays.

## Edit other pages

Edit [About](content/about.md) to update both the About page and “About the author” on the home page. Keep `<!--more-->` on its own line between paragraphs. Hugo displays everything above it on the home page and the full text on About. Move the marker to change the length of the introduction.

Edit [Talks and publications](content/works.md) and [Projects](content/projects.md) directly.

## Preview and check

```sh
hugo server -D
# In another terminal, build the public version
hugo --minify
```

The layouts in `layouts/` and `assets/manuscript.css` control the design. The bundled PaperMod files still provide RSS and Markdown image rendering. Newsreader is served locally under the [SIL Open Font License](static/fonts/Newsreader-LICENSE.txt). The manuscript illustration was generated for this design.
