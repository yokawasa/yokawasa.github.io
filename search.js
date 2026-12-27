const input = document.querySelector('#query');
const results = document.querySelector('#results');
const message = document.querySelector('#status');
const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

async function setup() {
  const response = await fetch('/index.json');
  if (!response.ok) throw new Error('Search index unavailable');
  const pages = (await response.json()).map(page => ({
    ...page,
    heading: normalize(page.title + ' ' + page.short),
    body: normalize([page.title, page.short, page.summary, page.english, page.content, page.tags].join(' '))
  }));
  function render() {
    results.replaceChildren();
    const query = normalize(input.value);
    if (!query) {
      message.textContent = '';
      return;
    }
    const words = query.split(' ');
    const matches = pages.filter(page => words.every(word => page.body.includes(word)))
      .sort((a, b) => Number(b.heading.includes(query)) - Number(a.heading.includes(query)));
    message.textContent = matches.length === 1 ? '1 result' : matches.length + ' results';
    for (const page of matches) {
      const link = document.createElement('a');
      link.href = page.permalink;
      link.textContent = page.short;
      link.className = 'entry result';
      results.append(link);
    }
  }
  input.addEventListener('input', render);
  render();
}
setup().catch(() => { message.textContent = 'Search is unavailable. You can still browse Writing.'; });
