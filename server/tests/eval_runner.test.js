import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { runEvaluation } from '../../eval/run_eval.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const EVAL_DIR = path.resolve(REPO_ROOT, 'eval');
const FIXTURE_PATH = path.resolve(EVAL_DIR, 'fixtures/sample_eval.csv');
const REAL_TEST_CSV = path.resolve(EVAL_DIR, 'test_set.csv');
const REAL_TEST_LOG = path.resolve(EVAL_DIR, 'test_run_log.md');
const REAL_RESULTS_TEST = path.resolve(EVAL_DIR, 'results_test.md');

describe('Evaluation Script Runner (eval/run_eval.mjs)', () => {
  let tempDir;
  let initialLogMtime = null;
  let initialReportMtime = null;

  beforeAll(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'satark-eval-runner-test-'));
    initialLogMtime = fs.existsSync(REAL_TEST_LOG) ? fs.statSync(REAL_TEST_LOG).mtimeMs : null;
    initialReportMtime = fs.existsSync(REAL_RESULTS_TEST) ? fs.statSync(REAL_RESULTS_TEST).mtimeMs : null;
  });

  afterAll(() => {
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('runs evaluation on sample_eval.csv and writes report into isolated directory', async () => {
    const result = await runEvaluation({
      filePath: FIXTURE_PATH,
      setName: 'sample_test_run',
      isTestSet: false,
      writeReport: true,
      reportDir: tempDir
    });

    expect(result.evalResult.totalRows).toBe(6);
    expect(result.evalResult.scoredCount).toBe(5);
    expect(result.evalResult.ambiguousCount).toBe(1);
    expect(result.sha256).toMatch(/^[a-f0-9]{64}$/);

    // Verify report was written into isolated temp directory, NOT eval/
    const generatedReport = path.join(tempDir, 'results_sample_test_run.md');
    expect(fs.existsSync(generatedReport)).toBe(true);
    const content = fs.readFileSync(generatedReport, 'utf8');
    expect(content).toContain('Synthetic data, not real-world accuracy.');
    expect(content).toContain('**STRICT** (Suspicious)');
    expect(content).toContain('**LOOSE** (Suspicious or Caution)');
    expect(content).toContain('### STRICT False Positives');
    expect(content).toContain('### STRICT False Negatives');
    expect(content).toContain('### LOOSE False Positives');
    expect(content).toContain('### LOOSE False Negatives');
    expect(content).toContain(result.sha256);
  });

  it('enforces test-set discipline: hides text in report and writes log to explicit logPath', async () => {
    const tempTestLog = path.join(tempDir, 'test_run_log.md');
    const result = await runEvaluation({
      filePath: FIXTURE_PATH,
      setName: 'sample_test_run',
      isTestSet: true,
      writeReport: true,
      reportDir: tempDir,
      logPath: tempTestLog,
      silent: true
    });

    const generatedReport = path.join(tempDir, 'results_sample_test_run.md');
    const content = fs.readFileSync(generatedReport, 'utf8');
    expect(content).toContain('Security & Test-Set Discipline:');
    // Ensure raw text of error rows is NOT leaked in test report
    expect(content).not.toContain('Electricity bill payment overdue');

    // Ensure explicit logPath received the log line
    expect(fs.existsSync(tempTestLog)).toBe(true);
    const logContent = fs.readFileSync(tempTestLog, 'utf8');
    expect(logContent).toContain('Satark Test Run Log');
    expect(logContent).toContain('Run 1');
  });

  it('refuses to run test_set.csv when VITEST environment is detected', async () => {
    // Attempting to evaluate real test set or setName 'test' under Vitest must be rejected
    await expect(runEvaluation({
      filePath: REAL_TEST_CSV,
      setName: 'test',
      isTestSet: true,
      reportDir: tempDir
    })).rejects.toThrow(/Refusing to run evaluation on test_set\.csv from inside test runner/i);
  });

  it('never creates or modifies eval/test_run_log.md or eval/results_test.md', () => {
    const currentLogMtime = fs.existsSync(REAL_TEST_LOG) ? fs.statSync(REAL_TEST_LOG).mtimeMs : null;
    const currentReportMtime = fs.existsSync(REAL_RESULTS_TEST) ? fs.statSync(REAL_RESULTS_TEST).mtimeMs : null;
    expect(currentLogMtime).toBe(initialLogMtime);
    expect(currentReportMtime).toBe(initialReportMtime);
  });

  it('throws an error if CSV file does not exist', async () => {
    await expect(runEvaluation({
      filePath: path.join(tempDir, 'non_existent_file.csv'),
      setName: 'missing'
    })).rejects.toThrow(/CSV file not found/i);
  });
});

