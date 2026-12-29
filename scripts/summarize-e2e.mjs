import fs from 'node:fs';

const junitPath = 'test-results/e2e-junit.xml';
const summaryPath = process.env.GITHUB_STEP_SUMMARY;
const output = [];

if (!fs.existsSync(junitPath)) {
  output.push('## Playwright 端到端测试摘要', '', '未找到 JUnit 报告。请检查 Playwright 安装或测试启动日志。');
} else {
  const xml = fs.readFileSync(junitPath, 'utf8');
  const suite = xml.match(/<testsuite\b[^>]*>/)?.[0] ?? '';
  const readNumber = (name) => Number(suite.match(new RegExp(`${name}="(\\d+)"`))?.[1] ?? 0);
  const tests = readNumber('tests');
  const failures = readNumber('failures') + readNumber('errors');
  const skipped = readNumber('skipped');
  output.push('## Playwright 端到端测试摘要', '', `- 用例数：${tests}`, `- 失败数：${failures}`, `- 跳过数：${skipped}`);
  const failedCases = [...xml.matchAll(/<testcase\b[^>]*name="([^"]*)"[^>]*>[\s\S]*?<(failure|error)\b[^>]*>([\s\S]*?)<\/\2>[\s\S]*?<\/testcase>/g)];
  if (failedCases.length > 0) {
    output.push('', '### 失败用例');
    failedCases.forEach((match) => output.push(`- ${match[1]}`));
  } else if (failures === 0) {
    output.push('', '全部 Playwright 用例通过。');
  }
}

const text = `${output.join('\n')}\n`;
console.log(text);
if (summaryPath) fs.appendFileSync(summaryPath, text);
