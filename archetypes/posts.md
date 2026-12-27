---
title: "{{ replace (replaceRE "^\\d{4}-\\d{2}-\\d{2}-" "" .TranslationBaseName) "-" " " | humanize }}?"
date: {{ .Date }}
draft: true
featured: false
description: ""
tags: []
# japanese:
#   - title: "English title of the Japanese walkthrough"
#     url: "https://..."
---
<!-- Open with the moment that raised the question. What surprised you? -->

<!-- Show the example, what you tried, and why you took this approach. -->

<!-- Give the reader an answer they can apply without leaving this page. -->
