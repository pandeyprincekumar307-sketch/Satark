import { splitByIndicators } from './highlight.js';
import { localeResources, translateReference } from './referenceLanguage.js';

const node = (tag, text, className = '') => {
  const element = document.createElement(tag);
  element.textContent = text; element.className = className;
  return element;
};
const set = (root, selector, text) => { const el = root.querySelector(selector); if (el) el.textContent = text; };

// Replace the reference example with the validated API response after a real scan.
// Submitted messages and response strings are always inserted as text nodes.
export function populateResult(root, { text, url, result, timestamp }, language = 'en') {
  const translations = localeResources[language];
  const tr = value => translateReference(value, language);
  const label = (id, fallback = 'Security Check') => translations.ledger?.checks?.[id] || (id ? id.replaceAll('_', ' ') : fallback);
  const flagLabel = id => translations.ledger?.urlFlags?.[id] || id.replaceAll('_', ' ');
  const articles = [...root.querySelectorAll('main article')];
  const [message, domain, reasons, ledger, actions, dossier] = articles;
  const verdict = root.querySelector('main section:nth-child(2)');
  const triggered = result.ledger.filter(item => item.status === 'triggered').length;
  const category = result.category.toUpperCase();
  const explanation = result.explanation[language]?.length ? result.explanation[language] : result.explanation.en || [];
  const explanations = Array.isArray(explanation) ? explanation : [explanation];
  const hasMessage = Boolean(text.trim());
  const hasLinks = result.urlEvidence.length > 0;
  const coverage = tr(!hasMessage
    ? 'Link-only check: offline URL patterns checked. Website contents, ownership, and live reputation have not been verified.'
    : !hasLinks
      ? 'Text-only check: scam language patterns checked. Sender identity and the truth of the message have not been verified.'
      : 'Text and link check: local scam patterns checked. Sender identity, website contents, and live reputation have not been verified.');
  const notice = node('p', coverage, 'input-help');
  notice.dataset.inputCoverage = !hasMessage ? 'link' : !hasLinks ? 'text' : 'both';
  root.querySelector('main')?.prepend(notice);
  if (verdict) {
    verdict.dataset.verdict = result.category === 'Suspicious' ? 'suspicious' : result.category === 'Caution' ? 'caution' : 'clear';
    set(verdict, '.uppercase.font-bold', `VERDICT: ${category}`);
    const severity = [...verdict.querySelectorAll('span')].find(el => el.textContent.includes('Severity:'));
    if (severity) severity.textContent = `Severity: ${result.category === 'Suspicious' ? 'High' : result.category === 'Caution' ? 'Caution' : 'Low'}`;
    set(verdict, 'p', result.category === 'Suspicious' ? 'Suspicious indicators detected in the submitted content' : result.category === 'Caution' ? 'Review the detected indicators before proceeding' : 'No known red flags found in the submitted content');
    const directive = verdict.querySelector('.items-start > span:last-child');
    if (directive) directive.textContent = result.category === 'No known red flags found' ? 'Red-flag guidance, not a guarantee of safety. Always verify unexpected banking messages through official channels.' : 'Do not disclose credentials or send payments. Verify the sender through official channels.';
    const score = [...verdict.querySelectorAll('span')].find(el => el.textContent.trim() === '9 / 12');
    if (score) score.textContent = `${result.score} points`;
    const calculated = [...verdict.querySelectorAll('span')].find(el => el.textContent.includes('Calculated:'));
    if (calculated) calculated.textContent = 'Heuristic points, not a probability';
    const threshold = [...verdict.querySelectorAll('span')].find(el => el.textContent.includes('Threshold:'));
    if (threshold) threshold.textContent = `${triggered} rules triggered`;
    verdict.querySelectorAll('.grid-cols-12 > div').forEach((el, index) => { el.style.backgroundColor = index < Math.ceil(triggered * 12 / Math.max(1, result.ledger.length)) ? (result.category === 'Suspicious' ? '#ef4444' : '#d97706') : '#cbd5e1'; });
    const scoreLabel = [...verdict.querySelectorAll('span')].find(el => el.textContent.trim() === 'FLAGS');
    if (scoreLabel) scoreLabel.textContent = 'HEURISTIC SCORE';
    const reference = [...verdict.querySelectorAll('span')].find(el => el.textContent.includes('Ref:'));
    if (reference) reference.textContent = `Scan: ${timestamp}`;
    const icon = verdict.querySelector('.material-symbols-outlined');
    if (icon) icon.textContent = result.category === 'No known red flags found' ? 'verified_user' : 'warning';
  }
  if (message) {
    set(message, 'header > span', `RAW_LEN: ${text.length} CHR`);
    const box = message.querySelector('header + div');
    box.dataset.originalEvidence = 'true';
    box.replaceChildren(...splitByIndicators(text, result.indicators).map(segment => {
      const el = node(segment.marked ? 'mark' : 'span', segment.text, segment.marked ? 'px-1 py-0.5 font-bold' : '');
      if (segment.marked) el.title = segment.ruleIds.join(', ');
      return el;
    }));
    if (!hasMessage) box.textContent = tr('No message provided — link-only analysis.');
    const tbody = message.querySelector('tbody');
    tbody.dataset.originalEvidence = 'true';
    tbody.replaceChildren(...result.indicators.map(indicator => {
      const row = document.createElement('tr');
      [`[${indicator.start}:${indicator.end}]`, indicator.text, indicator.ruleId, 'Detected'].forEach(value => row.append(node('td', value, 'p-2')));
      return row;
    }));
    if (!result.indicators.length) { const row = document.createElement('tr'); const cell = node('td', 'No lexical indicators detected.', 'p-2'); cell.colSpan = 4; row.append(cell); tbody.append(row); }
  }
  if (domain) {
    const body = document.createElement('div'); body.className = 'space-y-4 font-mono text-sm';
    body.append(node('p', `TARGET DOMAIN: ${url || 'No separate link submitted'}`));
    result.urlEvidence.forEach(item => {
      body.append(node('p', item.url, 'font-bold'));
      body.append(node('p', item.status !== 'checked' ? 'Unavailable — link evidence was not checked.' : item.flags.length ? item.flags.map(flagLabel).join(' • ') : 'No offline URL anomalies detected.'));
    });
    body.append(node('p', 'Live WHOIS and cloud reputation: unavailable. Unavailable evidence is never treated as safe.'));
    while (domain.children.length > 1) domain.lastElementChild.remove();
    domain.append(body);
  }
  if (reasons) {
    set(reasons, 'header > span', `${result.indicators.length} VECTORS ACTIVE`);
    const content = reasons.lastElementChild; content.replaceChildren(...explanations.map(value => node('p', value, 'p-4')));
  }
  if (ledger) {
    set(ledger, 'header > span', `${triggered} / ${result.ledger.length} TRIGGERED`);
    set(ledger, 'header p', `${result.ledger.length} standardized inspection points`);
    const list = ledger.lastElementChild;
    list.replaceChildren(...result.ledger.map((item, index) => {
      const row = node('div', '', 'flex items-start justify-between gap-3 p-2 font-mono text-xs');
      row.append(node('span', `${index + 1}. ${label(item.id, item.check)}`), node('span', `[${item.status.replaceAll('_', ' ').toUpperCase()}]`, 'shrink-0'));
      return row;
    }));
  }
  if (actions) {
    const content = actions.lastElementChild;
    content.replaceChildren(...result.actions.map((action, index) => node('p', `${index + 1}. ${translations.dynamic.actions[result.actionIds?.[index]] || action}`, 'p-4')));
  }
  if (dossier) {
    const categoryLabel = category === 'NO KNOWN RED FLAGS FOUND' ? tr('No Known Red Flags Found') : tr(category);
    const report = [`[${tr('SATARK FORENSIC AUDIT REPORT')}]`, `${tr('Timestamp')}: ${timestamp}`, `${tr('Verdict')}: ${categoryLabel}`, `${tr('Risk Score')}: ${result.score} points`, tr('Heuristic points, not a probability'), coverage, `${tr('Target URL')}: ${url || tr('None')}`, '', `${tr('Message')}:`, text || tr('No message provided — link-only analysis.'), '', `${tr('Triggered indicators')}:`, ...result.indicators.map(i => `${i.ruleId}: ${i.text} [${i.start}:${i.end}]`), '', `${tr('Evidence ledger')}:`, ...result.ledger.map(i => `${label(i.id, i.check)}: ${translations.ledger[i.status] || i.status}`), '', tr('Red-flag guidance, not a guarantee of safety.')].join('\n');
    dossier.querySelector('textarea').value = report;
    const seal = dossier.querySelector('textarea + div');
    if (seal) seal.replaceChildren(node('span', `Generated: ${timestamp}`));
  }
}
