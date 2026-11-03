import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * UI Scan Test for Event and Development-Process Wording.
 * Ensures client/index.html and all files under client/src do not contain
 * hackathon, event, judge, or demo-specific wording.
 */

const FORBIDDEN_PATTERNS = [
  { label: 'hackathon', regex: /\bhackathon\b/i },
  { label: 'HackSprint', regex: /\bhacksprint\b/i },
  { label: 'Axis', regex: /\baxis\b/i },
  { label: 'finale', regex: /\bfinale\b/i },
  { label: 'round', regex: /\bround\b/i },
  { label: 'judge', regex: /\bjudges?\b/i },
  { label: 'demo', regex: /\bdemo\b/i },
  { label: 'MVP', regex: /\bmvp\b/i },
  { label: 'prototype', regex: /\bprototype\b/i },
  { label: '12-hour', regex: /\b12-hour\b/i },
  { label: 'Step 6', regex: /\bstep\s*6\b/i },
  { label: 'Step 9', regex: /\bstep\s*9\b/i },
  { label: 'Step 5', regex: /\bstep\s*5\b/i },
  { label: 'Built for', regex: /\bbuilt\s+for\b/i },
];

function getAllFiles(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllFiles(fullPath, fileList);
    } else if (entry.isFile()) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

describe('UI Event Wording Scan (TDD)', () => {
  it('client files contain no forbidden event or hackathon wording', () => {
    const clientDir = path.resolve(__dirname, '..');
    const srcDir = path.join(clientDir, 'src');
    const indexHtml = path.join(clientDir, 'index.html');

    const filesToScan = [indexHtml, ...getAllFiles(srcDir)];
    const violations = [];

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Strip legitimate SVG attributes like strokeLinecap="round" or strokeLinejoin="round"
        const sanitized = line.replace(/strokeLine(cap|join)="round"/g, '');

        for (const { label, regex } of FORBIDDEN_PATTERNS) {
          if (regex.test(sanitized)) {
            const relPath = path.relative(clientDir, filePath).replace(/\\/g, '/');
            violations.push({
              file: relPath,
              line: index + 1,
              word: label,
              text: line.trim(),
            });
          }
        }
      });
    }

    if (violations.length > 0) {
      const formatted = violations
        .map((v) => `[${v.word}] ${v.file}:${v.line} -> ${v.text}`)
        .join('\n');
      expect.fail(`Found ${violations.length} forbidden event wording hits:\n${formatted}`);
    }

    expect(violations).toEqual([]);
  });
});

