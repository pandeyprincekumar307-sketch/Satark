import catalog from '../locales/reference.json';
import en from '../locales/en/translation.json';
import hi from '../locales/hi/translation.json';
import hinglish from '../locales/hinglish/translation.json';

export const localeResources = { en, hi, hinglish };
const normalize = value => value.trim().replace(/\s+/g, ' ');
const dictionaries = { hi: new Map(), hinglish: new Map() };
function indexExisting(english, hindi, mixed) {
  if (typeof english === 'string') {
    if (typeof hindi === 'string') dictionaries.hi.set(normalize(english), hindi);
    if (typeof mixed === 'string') dictionaries.hinglish.set(normalize(english), mixed);
  } else if (english && typeof english === 'object') {
    Object.entries(english).forEach(([key, value]) => indexExisting(value, hindi?.[key], mixed?.[key]));
  }
}
indexExisting(en, hi, hinglish);
catalog.forEach(([english, hindi, mixed]) => {
  dictionaries.hi.set(english, hindi); dictionaries.hinglish.set(english, mixed);
});

export function translateReference(value, language = 'en') {
  const text = normalize(value).replace('How It Works / Validation Benchmark', 'User Guide');
  if (language === 'en') return text;
  const translated = dictionaries[language]?.get(text);
  if (translated) return translated;
  const patterns = [
    [/^(\d+) \/ 2000 chars$/, n => language === 'hi' ? `${n} / 2000 अक्षर` : `${n} / 2000 characters`],
    [/^(\d+) rules triggered$/, n => language === 'hi' ? `${n} नियमों के संकेत मिले` : `${n} Niyamon Ke Sanket Mile`],
    [/^(\d+) VECTORS ACTIVE$/, n => language === 'hi' ? `${n} संकेत सक्रिय` : `${n} SANKET ACTIVE`],
    [/^(\d+) \/ (\d+) TRIGGERED$/, (n, total) => language === 'hi' ? `${n} / ${total} संकेत मिले` : `${n} / ${total} SANKET MILE`],
    [/^(\d+) standardized inspection points$/, n => language === 'hi' ? `${n} मानक जाँच बिंदु` : `${n} Standard Check Points`],
    [/^RAW_LEN: (\d+) CHR$/, n => language === 'hi' ? `लंबाई: ${n} अक्षर` : `LENGTH: ${n} CHARACTERS`],
    [/^Calculated: ([\d.]+)% Risk$/, n => language === 'hi' ? `गणना: ${n}% खतरा` : `Hisab: ${n}% Khatra`],
    [/^VERDICT: (.+)$/, category => `${language === 'hi' ? 'परिणाम' : 'RESULT'}: ${translateReference(category === 'NO KNOWN RED FLAGS FOUND' ? 'No Known Red Flags Found' : category === 'CAUTION' ? 'Caution' : category, language)}`],
    [/^Generated: (.+)$/, date => `${language === 'hi' ? 'तैयार किया' : 'Taiyar Kiya'}: ${date}`],
    [/^TARGET DOMAIN: (.+)$/, domain => `${translateReference('TARGET DOMAIN:', language)} ${translateReference(domain, language)}`],
    [/^\[(NOT_TRIGGERED|NOT_USED|UNAVAILABLE)\]$/, status => translateReference(`[${status.replaceAll('_', ' ')}]`, language)],
  ];
  for (const [pattern, render] of patterns) { const match = text.match(pattern); if (match) return render(...match.slice(1)); }
  return text;
}

export function localizeReference(root, language) {
  const walker = document.createTreeWalker(root, 4);
  while (walker.nextNode()) {
    const text = walker.currentNode;
    // Evidence and original message text must retain exact characters and offsets.
    if (text.parentElement.closest('.material-symbols-outlined, textarea, [data-original-evidence]')) continue;
    const original = text.nodeValue;
    const translated = translateReference(original, language);
    if (translated !== normalize(original)) text.nodeValue = `${original.match(/^\s*/)[0]}${translated}${original.match(/\s*$/)[0]}`;
  }
  root.querySelectorAll('[title], [placeholder], [aria-label]').forEach(element => {
    if (element.closest('[data-original-evidence]')) return;
    ['title', 'placeholder', 'aria-label'].forEach(name => {
      const value = element.getAttribute(name);
      if (value) element.setAttribute(name, translateReference(value, language));
    });
  });
}
