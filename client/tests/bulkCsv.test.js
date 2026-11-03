import { describe, expect, it } from 'vitest';
import { BULK_CSV_MAX_BYTES, parseLinkCsv } from '../src/lib/bulkCsv.js';

describe('bulk CSV link import', () => {
  it('reads message CSVs with Hindi, quoted commas/newlines, escaped quotes and BOM', () => {
    const csv = '\uFEFFid,text,label\r\n1,"नमस्ते, देखें bank.example/kyc\nHe said ""check"" https://other.example/a.",scam\r\n2,No link here,genuine\r\n';
    expect(parseLinkCsv(csv)).toEqual({
      rows: 2, skippedRows: 1, duplicates: 0,
      links: [{ url: 'http://bank.example/kyc', rows: [2] }, { url: 'https://other.example/a', rows: [2] }],
    });
  });

  it('deduplicates canonical URLs while retaining source rows and duplicate counts', () => {
    const csv = 'url,text\nHTTP://EXAMPLE.COM,http://example.com/\nexample.com,Visit example.com\n,\n';
    expect(parseLinkCsv(csv)).toEqual({
      rows: 3, skippedRows: 1, duplicates: 3,
      links: [{ url: 'http://example.com/', rows: [2, 3] }],
    });
  });

  it('supports headerless URL lists and records blank rows as skipped', () => {
    expect(parseLinkCsv('www.example.com\r\n\r\nhttps://second.example/a?x=1&y=2\r\n')).toEqual({
      rows: 3, skippedRows: 1, duplicates: 0,
      links: [{ url: 'http://www.example.com/', rows: [1] }, { url: 'https://second.example/a?x=1&y=2', rows: [3] }],
    });
  });

  it('uses current text instead of stored detected_urls, notes or metadata', () => {
    expect(parseLinkCsv('text,detected_urls,notes,source_dataset\ncurrent.example,stale.example,note.example,file.csv').links)
      .toEqual([{ url: 'http://current.example/', rows: [2] }]);
  });

  it('uses pipe-separated detected_urls only when primary source columns do not exist', () => {
    expect(parseLinkCsv('id,detected_urls\n1,one.example|https://two.example').links)
      .toEqual([{ url: 'http://one.example/', rows: [2] }, { url: 'https://two.example/', rows: [2] }]);
  });

  it('does not extract emails, non-web schemes, junk or partial domains', () => {
    const result = parseLinkCsv('message\n"user@example.com ftp://files.example/a javascript:evil.example mailto:test@example.com foo.invalid_domain nonsense"\nhttps://valid.example');
    expect(result.links).toEqual([{ url: 'https://valid.example/', rows: [3] }]);
    expect(result.skippedRows).toBe(1);
  });

  it('keeps a balanced path parenthesis and removes surrounding sentence punctuation', () => {
    expect(parseLinkCsv('text\n"See (https://example.com/a(b))."').links[0].url).toBe('https://example.com/a(b)');
    expect(parseLinkCsv('text\n"Details: example.gov.in. Visit www.other.example।"').links.map((link) => link.url))
      .toEqual(['http://example.gov.in/', 'http://www.other.example/']);
  });

  it.each([
    ['text\n"unclosed', 'malformed_csv'],
    ['text\n"closed"junk', 'malformed_csv'],
    ['text\nbad"quote', 'malformed_csv'],
    ['url,id\nexample.com', 'malformed_csv'],
    ['url,id\n,,', 'malformed_csv'],
    ['url, URL\nexample.com,other.example', 'invalid_headers'],
    ['url,\nexample.com,x', 'invalid_headers'],
    ['id,notes\n1,example.com', 'unsupported_columns'],
    ['text\nNo links here', 'no_links'],
    ['', 'no_links'],
    ['url\nhttps://example.com/' + 'a'.repeat(2048), 'url_too_long'],
    ['text\n' + 'a'.repeat(BULK_CSV_MAX_BYTES), 'file_too_large'],
  ])('rejects unusable input without silently dropping it (case %#)', (input, code) => {
    expect(() => parseLinkCsv(input)).toThrow(expect.objectContaining({ code }));
  });

  it('enforces the unique URL limit, not the number of duplicate rows', () => {
    expect(parseLinkCsv('url\n' + Array(501).fill('example.com').join('\n')).links).toHaveLength(1);
    expect(() => parseLinkCsv('url\n' + Array.from({ length: 501 }, (_, i) => `site${i}.example`).join('\n')))
      .toThrow(expect.objectContaining({ code: 'too_many_links' }));
  });
});
