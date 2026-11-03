// CSV stays in the browser. Only extracted links are sent for analysis.
export const BULK_CSV_MAX_BYTES = 1024 * 1024;
export const BULK_CSV_MAX_LINKS = 500;
export const BULK_CSV_MAX_URL_LENGTH = 2048;

const PRIMARY_COLUMNS = new Set(['text', 'message', 'message_text', 'url', 'urls', 'link', 'links', 'website', 'websites']);
const normalizeHeader = (value) => value.trim().toLowerCase().replace(/[\s-]+/g, '_');

function csvError(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

// A small strict CSV reader: quoted commas/newlines and doubled quotes are legal;
// quotes inside unquoted fields and characters after a closing quote are not.
function readRecords(input) {
  const records = [];
  let fields = [];
  let field = '';
  let state = 'start';
  let pending = false;
  const finishField = () => { fields.push(field); field = ''; state = 'start'; };
  const finishRecord = () => {
    finishField();
    records.push({ fields, number: records.length + 1 });
    fields = [];
    pending = false;
  };

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    pending = true;
    if (state === 'quoted') {
      if (char === '"') {
        if (input[i + 1] === '"') { field += '"'; i++; }
        else state = 'closed';
      } else field += char;
      continue;
    }
    if (char === ',') { finishField(); continue; }
    if (char === '\r' || char === '\n') {
      if (char === '\r' && input[i + 1] === '\n') i++;
      finishRecord();
      continue;
    }
    if (state === 'closed') throw csvError('malformed_csv');
    if (char === '"') {
      if (state !== 'start') throw csvError('malformed_csv');
      state = 'quoted';
    } else { field += char; state = 'unquoted'; }
  }
  if (state === 'quoted') throw csvError('malformed_csv');
  if (pending) finishRecord();
  return records;
}

function trimSentencePunctuation(value) {
  let result = value.replace(/[.,;:!\u0964]+$/u, '');
  // Keep balanced parentheses in paths, but remove a surrounding sentence bracket.
  for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']]) {
    while (result.endsWith(close) && result.split(close).length > result.split(open).length) {
      result = result.slice(0, -1).replace(/[.,;:!\u0964]+$/u, '');
    }
  }
  return result;
}

function normalizeUrl(candidate) {
  const value = trimSentencePunctuation(candidate.trim());
  if (value.length > BULK_CSV_MAX_URL_LENGTH) throw csvError('url_too_long');
  if (!value || /\s/u.test(value)) return null;
  const explicit = /^https?:\/\//i.test(value);
  if (!explicit && /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^:]+:\d+(?:[/?#]|$)/.test(value)) return null;
  let parsed;
  try { parsed = new URL(explicit ? value : `http://${value}`); }
  catch { return null; }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) return null;
  // Bare emails are not links. Explicit HTTP URLs may legitimately contain user info.
  if (!explicit && (parsed.username || parsed.password)) return null;
  const host = parsed.hostname.replace(/\.$/, '');
  const domain = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)$/i.test(host);
  const ip = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || /^\[[0-9a-f:]+\]$/i.test(host);
  if (!domain && !(explicit && ip)) return null;
  if (parsed.href.length > BULK_CSV_MAX_URL_LENGTH) throw csvError('url_too_long');
  return parsed.href;
}

function extractLinks(value) {
  // The left boundary prevents extracting a domain from an email, ftp URL,
  // javascript value, or from the middle of another domain/path.
  const pattern = /(?<![\w@/:.\-])(?:https?:\/\/[^\s<>"'|]+|(?:www\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z](?:[a-z0-9-]*[a-z0-9])?(?::\d+)?(?:[/?#][^\s<>"'|]*)?(?![\w:-]|\.[a-z0-9_]))/gi;
  const found = [];
  for (const match of value.matchAll(pattern)) {
    const url = normalizeUrl(match[0]);
    if (url) found.push(url);
  }
  return found;
}

/**
 * Import URL columns or message datasets without trusting labels/stored verdicts.
 * rows in each link are 1-based CSV record numbers (including a header record).
 * Duplicate occurrences count toward duplicates, but each source row appears once.
 */
export function parseLinkCsv(input) {
  if (typeof input !== 'string') throw csvError('invalid_csv');
  if (new TextEncoder().encode(input).byteLength > BULK_CSV_MAX_BYTES) throw csvError('file_too_large');
  const records = readRecords(input.replace(/^\uFEFF/, ''));
  const firstIndex = records.findIndex(({ fields }) => fields.some((value) => value.trim()));
  if (firstIndex === -1) throw csvError('no_links');
  const first = records[firstIndex];
  const headers = first.fields.map(normalizeHeader);
  let selected = headers.flatMap((header, index) => PRIMARY_COLUMNS.has(header) ? [index] : []);
  if (selected.length === 0) selected = headers.flatMap((header, index) => header === 'detected_urls' ? [index] : []);
  const hasHeader = selected.length > 0;
  if (hasHeader && (headers.some((header) => !header) || new Set(headers).size !== headers.length)) {
    throw csvError('invalid_headers');
  }
  if (!hasHeader) {
    // Headerless imports must begin with a single URL, not an arbitrary message.
    if (first.fields.length !== 1 || !normalizeUrl(first.fields[0])) throw csvError('unsupported_columns');
    selected = [0];
  }
  const data = records.filter((_, index) => !hasHeader || index !== firstIndex);
  const links = [];
  const byUrl = new Map();
  let skippedRows = 0;
  let duplicates = 0;
  for (const record of data) {
    if (record.fields.length === 1 && !record.fields[0].trim()) { skippedRows++; continue; }
    if (record.fields.length !== first.fields.length) throw csvError('malformed_csv');
    if (record.fields.every((value) => !value.trim())) { skippedRows++; continue; }
    const urls = selected.flatMap((index) => extractLinks(record.fields[index]));
    if (urls.length === 0) { skippedRows++; continue; }
    for (const url of urls) {
      const existing = byUrl.get(url);
      if (existing) {
        duplicates++;
        if (!existing.rows.includes(record.number)) existing.rows.push(record.number);
      } else {
        if (links.length === BULK_CSV_MAX_LINKS) throw csvError('too_many_links');
        const link = { url, rows: [record.number] };
        byUrl.set(url, link);
        links.push(link);
      }
    }
  }
  if (links.length === 0) throw csvError('no_links');
  return { rows: data.length, links, skippedRows, duplicates };
}
