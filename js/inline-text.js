export function formatInlineText(node, text = '') {
  let end = 0;
  const markup = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^\s)]+)\)/g;
  for (const match of text.matchAll(markup)) {
    const [, emphasis, label, href] = match;
    const inline = document.createElement(emphasis ? 'strong' : 'a');
    if (href) {
      const url = URL.parse(href, document.baseURI);
      if (!url || !['http:', 'https:'].includes(url.protocol)) continue;
      inline.href = url.href;
    }
    inline.textContent = emphasis ?? label;
    node.append(text.slice(end, match.index), inline);
    end = match.index + match[0].length;
  }
  node.append(text.slice(end));
  return node;
}
