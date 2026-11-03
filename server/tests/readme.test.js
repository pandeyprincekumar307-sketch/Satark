import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { RULE_DEFINITIONS } from '../detection/rules.js';

describe('README.md Verification Suite', () => {
  const readmePath = path.resolve(__dirname, '../../README.md');
  const readmeContent = fs.readFileSync(readmePath, 'utf-8');

  it('README exists and is not empty', () => {
    expect(readmeContent.trim().length).toBeGreaterThan(1000);
  });

  it('contains all 21 numbered section headings in order', () => {
    const sectionTitles = [
      '1. Title, Summary & Table of Contents',
      '2. What Satark Is and What Problem It Solves',
      '3. The Three Verdicts: Suspicious, Caution, No Known Red Flags Found',
      '4. Features and Scope Boundaries',
      '5. The Screens: Analyzer, Results, and How It Works',
      '6. How It Works End to End',
      '7. The Detection Engine in Detail',
      '8. Three Worked Examples with Real Engine Output',
      '9. API Reference',
      '10. The Frontend Architecture',
      '11. Security and Privacy',
      '12. Evaluation & Methodology',
      '13. Automated Test Suites',
      '14. Project Structure',
      '15. Setup and Execution',
      '16. Operational Troubleshooting',
      '17. Known Limitations and Roadmap',
      '18. Documentation Map',
      '19. Prior Art, Honestly',
      '20. Glossary and Frequently Asked Questions',
      '21. Credits'
    ];

    let lastIndex = -1;
    for (const title of sectionTitles) {
      // Match section title with flexible header prefix (e.g., # or ##)
      const num = title.split('.')[0];
      const headingRegex = new RegExp(`(^|\\n)#{1,3}\\s+${num}\\.\\s+`, 'i');
      const match = headingRegex.exec(readmeContent);
      expect(match, `Missing section heading for: ${title}`).not.toBeNull();
      expect(match.index).toBeGreaterThan(lastIndex);
      lastIndex = match.index;
    }
  });

  it('contains at least 9 valid mermaid blocks starting with allowed keywords and balanced brackets/quotes', () => {
    const mermaidRegex = /```mermaid\r?\n([\s\S]*?)```/g;
    const matches = [...readmeContent.matchAll(mermaidRegex)];

    expect(matches.length).toBeGreaterThanOrEqual(9);

    const allowedKeywords = [
      'flowchart',
      'graph',
      'sequenceDiagram',
      'stateDiagram-v2',
      'classDiagram',
      'erDiagram'
    ];

    for (let i = 0; i < matches.length; i++) {
      const code = matches[i][1].trim();
      const firstLine = code.split('\n')[0].trim();
      const startsWithAllowed = allowedKeywords.some(kw => firstLine.startsWith(kw));

      expect(
        startsWithAllowed,
        `Mermaid diagram #${i + 1} does not start with an allowed keyword: "${firstLine}"`
      ).toBe(true);

      // Check balanced double quotes (ignoring escaped ones)
      const quoteCount = (code.match(/(?<!\\)"/g) || []).length;
      expect(
        quoteCount % 2,
        `Mermaid diagram #${i + 1} has unbalanced double quotes`
      ).toBe(0);

      // Check balanced square brackets
      const openBrackets = (code.match(/\[/g) || []).length;
      const closeBrackets = (code.match(/\]/g) || []).length;
      expect(
        openBrackets,
        `Mermaid diagram #${i + 1} has unbalanced brackets: [${openBrackets}] vs ]${closeBrackets}]`
      ).toBe(closeBrackets);

      // Check balanced curly braces
      const openBraces = (code.match(/\{/g) || []).length;
      const closeBraces = (code.match(/\}/g) || []).length;
      expect(
        openBraces,
        `Mermaid diagram #${i + 1} has unbalanced braces: {${openBraces}} vs }${closeBraces}}`
      ).toBe(closeBraces);
    }
  });

  it('mentions every rule ID exported by RULE_DEFINITIONS', () => {
    const expectedRuleIds = RULE_DEFINITIONS.map(r => r.id);
    for (const ruleId of expectedRuleIds) {
      expect(readmeContent, `README missing rule id: ${ruleId}`).toContain(ruleId);
    }
  });

  it('mentions every required environment variable', () => {
    const envVars = ['PORT', 'HOST', 'CLIENT_ORIGIN', 'TRUST_PROXY', 'VITE_API_BASE_URL'];
    for (const ev of envVars) {
      expect(readmeContent, `README missing environment variable: ${ev}`).toContain(ev);
    }
  });

  it('mentions every test file name across server/tests and client/tests', () => {
    const testFiles = [
      'server/tests/api.test.js',
      'server/tests/detection.test.js',
      'server/tests/eval_csv.test.js',
      'server/tests/eval_metrics.test.js',
      'server/tests/eval_runner.test.js',
      'server/tests/generalization.test.js',
      'server/tests/redos.test.js',
      'server/tests/tuning_groups.test.js',
      'server/tests/readme.test.js',
      'client/tests/api.test.js',
      'client/tests/csp.test.js',
      'client/tests/frontend.test.js',
      'client/tests/validationResults.test.js',
      'client/tests/ui_scan.test.js'
    ];

    for (const file of testFiles) {
      const baseName = path.basename(file);
      expect(readmeContent, `README missing test file mention: ${file}`).toContain(baseName);
    }
  });

  it('contains zero forbidden words', () => {
    // Strip URLs starting with https://github.com/ where GitHub is explicitly allowed
    const sanitizedContent = readmeContent.replace(/https:\/\/github\.com\/[^\s)]*/gi, '');

    const forbidden = [
      { pattern: /\bgit\b/i, name: 'git' },
      { pattern: /github/i, name: 'GitHub' },
      { pattern: /hacksprint/i, name: 'HackSprint' },
      { pattern: /hackathon/i, name: 'hackathon' },
      { pattern: /\bfinale\b/i, name: 'finale' },
      { pattern: /\bjudges?\b/i, name: 'judge' },
      { pattern: /100%\s+safe/i, name: '100% safe' },
      { pattern: /first\s+and\s+only/i, name: 'first and only' }
    ];

    for (const { pattern, name } of forbidden) {
      const match = pattern.exec(sanitizedContent);
      expect(match, `Forbidden word "${name}" found in README`).toBeNull();
    }
  });

  it('uses accurate/accuracy only in disclaimers containing "not claim", "no claim", or "do not"', () => {
    // Split into sentences (by period, exclamation, question mark, or newlines)
    const sentences = readmeContent.split(/(?<=[.!?\n])\s+/);

    for (const sentence of sentences) {
      if (/\b(accurate|accuracy)\b/i.test(sentence)) {
        const hasDisclaimer = /not\s+claim|no\s+claim|do\s+not/i.test(sentence);
        expect(
          hasDisclaimer,
          `Sentence containing "accurate/accuracy" lacks "not claim/no claim/do not" disclaimer:\n"${sentence.trim()}"`
        ).toBe(true);
      }
    }
  });
});
