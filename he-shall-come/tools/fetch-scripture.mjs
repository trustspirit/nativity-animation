// Fetches official Korean scripture text from churchofjesuschrist.org and prints it as JSON.
// Usage: node tools/fetch-scripture.mjs "ot/isa/7:14" "bofm/3-ne/1:13" ...
const BASE = 'https://www.churchofjesuschrist.org/study/scriptures/';

const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function verseText(page, verse) {
  const m = page.match(new RegExp(`<p[^>]*id="p${verse}"[^>]*>([\\s\\S]*?)</p>`));
  if (!m) return null;
  const body = m[1]
    .replace(/<sup[\s\S]*?<\/sup>/g, '')
    .replace(/<span class="verse-number">[\s\S]*?<\/span>/g, '')
    .replace(/<[^>]+>/g, '');
  return decode(body).replace(/\s+/g, ' ').trim();
}

const pages = new Map();
const out = {};
for (const ref of process.argv.slice(2)) {
  const [chapter, verses] = ref.split(':');
  if (!pages.has(chapter)) {
    const res = await fetch(`${BASE}${chapter}?lang=kor`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    pages.set(chapter, await res.text());
  }
  for (const v of verses.split(',')) out[`${chapter}:${v}`] = verseText(pages.get(chapter), v);
}
console.log(JSON.stringify(out, null, 2));
