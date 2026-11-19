import fs from 'node:fs';
import path from 'node:path';
import { LEGACY_PUBLIC_ASSETS, RETIRED_SLUGS_AND_TERMS, SECRET_PATTERNS } from '../config/suite-config.mjs';

export function walkFiles(dirPath, extensions = null) {
  if (!fs.existsSync(dirPath)) return [];
  const results = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extensions));
      continue;
    }
    if (!extensions || extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function stripCommentsPreservingLines(sourceText) {
  return sourceText
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, '');
}

export function findEmptyCatches(sourceText) {
  const cleaned = stripCommentsPreservingLines(sourceText);
  const regex = /catch\s*(?:\([^)]*\))?\s*\{\s*\}/g;
  const matches = [];
  let match = regex.exec(cleaned);
  while (match) {
    const line = cleaned.slice(0, match.index).split('\n').length;
    matches.push({ line });
    match = regex.exec(cleaned);
  }
  return matches;
}

function extractBalancedParen(sourceText, openIdx) {
  let depth = 0;
  let quote = null;
  for (let i = openIdx; i < sourceText.length; i += 1) {
    const ch = sourceText[i];
    const prev = i > 0 ? sourceText[i - 1] : '';
    if (quote) {
      if (ch === quote && prev !== '\\') quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    if (depth === 0) return { content: sourceText.slice(openIdx + 1, i), endIdx: i };
  }
  return null;
}

function updateGroupDepths(depths, ch, prev) {
  if (ch === '{') depths.brace += 1;
  else if (ch === '}') depths.brace = Math.max(0, depths.brace - 1);
  else if (ch === '(') depths.paren += 1;
  else if (ch === ')') depths.paren = Math.max(0, depths.paren - 1);
  else if (ch === '[') depths.bracket += 1;
  else if (ch === ']') depths.bracket = Math.max(0, depths.bracket - 1);
  else if (ch === '<') depths.angle += 1;
  else if (ch === '>' && prev !== '=') depths.angle = Math.max(0, depths.angle - 1);
}

function countTopLevelParams(rawParams) {
  const cleaned = stripCommentsPreservingLines(rawParams).trim();
  if (!cleaned) return 0;
  const depths = { brace: 0, paren: 0, bracket: 0, angle: 0 };
  let count = 1;
  let quote = null;
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const prev = i > 0 ? cleaned[i - 1] : '';
    if (quote) {
      if (ch === quote && prev !== '\\') quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    updateGroupDepths(depths, ch, prev);
    const isTopLevel = depths.brace === 0 && depths.paren === 0 && depths.bracket === 0 && depths.angle === 0;
    if (ch === ',' && isTopLevel && cleaned.slice(i + 1).trim().length > 0) count += 1;
  }
  return count;
}

function checkControlFlowNesting(sourceText) {
  const lines = sourceText.split('\n');
  let braceDepth = 0;
  const ctrlStack = [];
  const issues = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*')) continue;
    if (trimmed.startsWith('}')) {
      while (ctrlStack.length > 0 && ctrlStack[ctrlStack.length - 1] >= braceDepth) ctrlStack.pop();
    }
    const isCtrl = /^(?:else\s+if|if|else|for|while|switch|try|catch)\b/.test(trimmed) || /^\}\s*else\b/.test(trimmed);
    if (isCtrl && trimmed.includes('{')) {
      ctrlStack.push(braceDepth + 1);
      if (ctrlStack.length === 4) {
        issues.push(`Line ${i + 1}: control-flow nesting exceeds 3 levels (${ctrlStack.length})`);
      }
    }
    braceDepth += (trimmed.match(/\{/g) || []).length - (trimmed.match(/\}/g) || []).length;
    while (ctrlStack.length > 0 && ctrlStack[ctrlStack.length - 1] > braceDepth) ctrlStack.pop();
  }
  return issues;
}

export function checkFunctionComplexity(sourceText) {
  const issues = [];
  const sigRegex = /(?:function\s+([A-Za-z0-9_]+)(?:<[^>\n]*>)?\s*\(|(?:const|let)\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s+)?\()/g;
  let match = sigRegex.exec(sourceText);
  while (match) {
    const fnName = match[1] || match[2];
    const isArrow = Boolean(match[2]);
    const openIdx = sourceText.indexOf('(', match.index);
    const extracted = extractBalancedParen(sourceText, openIdx);
    match = sigRegex.exec(sourceText);
    if (!extracted) continue;
    if (isArrow && !/^\s*(?::[\s\S]{0,120}?)?=>/.test(sourceText.slice(extracted.endIdx + 1, extracted.endIdx + 140))) {
      continue;
    }
    const paramCount = countTopLevelParams(extracted.content);
    if (paramCount > 3) {
      const lineNum = sourceText.slice(0, openIdx).split('\n').length;
      issues.push(`Line ${lineNum}: function "${fnName}" has ${paramCount} params (>3)`);
    }
  }
  issues.push(...checkControlFlowNesting(sourceText));
  return issues;
}

export function checkFileCompliance(filePath, maxLines = 350) {
  const text = fs.readFileSync(filePath, 'utf8');
  const lineCount = text.split('\n').length;
  const issues = [];
  if (lineCount > maxLines) issues.push(`Exceeds ${maxLines} lines (${lineCount})`);
  const emptyCatches = findEmptyCatches(text);
  if (emptyCatches.length > 0) {
    issues.push(`Contains ${emptyCatches.length} empty catch block(s) at line(s) ${emptyCatches.map((c) => c.line).join(',')}`);
  }
  issues.push(...checkFunctionComplexity(text));
  return { filePath, lineCount, issues };
}

function scanTextForSecrets(text, relativePath) {
  const hits = [];
  for (const pat of SECRET_PATTERNS) {
    if (pat.regex.test(text)) hits.push(`${relativePath} matched ${pat.name}`);
  }
  return hits;
}

function scanTextForTerms(text, terms, relativePath) {
  const lower = text.toLowerCase();
  const hits = [];
  for (const term of terms) {
    if (lower.includes(term.toLowerCase())) hits.push(`${relativePath} contains "${term}"`);
  }
  return hits;
}

function stripRetiredSlugListInSource(sourceText) {
  return sourceText.replace(
    /(?:export\s+)?const\s+RETIRED_PROJECT_SLUGS\s*=\s*\[[\s\S]*?\](?:\s*as\s+const)?\s*;/g,
    ''
  );
}

function stripCompiledRetiredSlugArray(bundleText) {
  return bundleText.replace(
    /\[\s*["']netguard["']\s*,\s*["']ai-recrut["'](?:\s*,\s*["'][a-z0-9-]+["']){5,30}\s*\]/gi,
    '[]'
  );
}

export function scanSecretsInRepo(repoRoot) {
  const targets = [
    path.join(repoRoot, 'vite.config.ts'),
    path.join(repoRoot, 'index.html'),
    path.join(repoRoot, '.env'),
    path.join(repoRoot, '.env.local'),
    ...walkFiles(path.join(repoRoot, 'src'), ['.ts', '.tsx', '.js', '.jsx', '.json']),
    ...walkFiles(path.join(repoRoot, 'scripts'), ['.mjs', '.js', '.ts']),
    ...walkFiles(path.join(repoRoot, 'public'), ['.svg', '.json', '.html', '.js']),
  ];
  const findings = [];
  for (const file of targets) {
    if (!fs.existsSync(file)) continue;
    findings.push(...scanTextForSecrets(fs.readFileSync(file, 'utf8'), path.relative(repoRoot, file)));
  }
  return findings;
}

export function scanDistBundle(repoRoot) {
  const distDir = path.join(repoRoot, 'dist');
  const files = walkFiles(distDir, ['.js', '.html', '.css', '.json']);
  const findings = [];
  for (const file of files) {
    const rel = path.relative(repoRoot, file);
    const text = fs.readFileSync(file, 'utf8');
    findings.push(...scanTextForSecrets(text, rel));
    const filtered = file.endsWith('.js') ? stripCompiledRetiredSlugArray(text) : text;
    findings.push(...scanTextForTerms(filtered, RETIRED_SLUGS_AND_TERMS, rel));
  }
  return findings;
}

export function scanExclusionsAndSql(repoRoot) {
  const findings = [];
  const srcFiles = walkFiles(path.join(repoRoot, 'src'), ['.ts', '.tsx', '.json']);
  for (const file of srcFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    const content = file.endsWith('curated-catalog.ts') ? stripRetiredSlugListInSource(raw) : raw;
    findings.push(...scanTextForTerms(content, RETIRED_SLUGS_AND_TERMS, path.relative(repoRoot, file)));
  }
  const sqlPath = path.join(repoRoot, 'supabase_migration.sql');
  if (!fs.existsSync(sqlPath)) return findings;
  const sql = fs.readFileSync(sqlPath, 'utf8');
  if (!sql.includes('OpenStats')) findings.push('supabase_migration.sql missing OpenStats seed');
  if (!sql.includes('NerdsBattle')) findings.push('supabase_migration.sql missing NerdsBattle seed');
  if (!sql.toLowerCase().includes('delete from projects')) findings.push('supabase_migration.sql missing DELETE cleanup for retired slugs');
  const insertIdx = sql.indexOf('INSERT INTO projects');
  const seedSection = insertIdx >= 0 ? sql.slice(insertIdx) : sql;
  if (seedSection.includes('DA-1.png') || seedSection.includes('DA-2.png')) findings.push('supabase_migration.sql seed references DA-1/DA-2');
  findings.push(...scanTextForTerms(seedSection, RETIRED_SLUGS_AND_TERMS, 'supabase_migration.sql(seed)'));
  return findings;
}

export function scanLegacyPublicAssets(repoRoot) {
  const findings = [];
  const legacyLower = new Set(LEGACY_PUBLIC_ASSETS.map((n) => n.toLowerCase()));
  for (const dirName of ['public', 'dist']) {
    const files = walkFiles(path.join(repoRoot, dirName));
    for (const file of files) {
      const base = path.basename(file).toLowerCase();
      if (legacyLower.has(base) || base.startsWith('ai-recruit-logo.')) {
        findings.push(`Legacy asset still present: ${path.relative(repoRoot, file)}`);
      }
    }
  }
  return findings;
}

export function auditSrcCharter(repoRoot) {
  const srcDir = path.join(repoRoot, 'src');
  const files = walkFiles(srcDir, ['.ts', '.tsx', '.css']);
  const issues = [];
  for (const file of files) {
    const check = checkFileCompliance(file, 350);
    for (const msg of check.issues) {
      issues.push(`${path.relative(repoRoot, file)}: ${msg}`);
    }
  }
  const forbiddenDirs = ['utils', 'helpers', 'misc', 'common'];
  for (const dirName of forbiddenDirs) {
    if (fs.existsSync(path.join(srcDir, dirName))) {
      issues.push(`Forbidden catch-all directory exists: src/${dirName}`);
    }
  }
  if (!fs.existsSync(path.join(srcDir, 'domains'))) {
    issues.push('Expected domain directory src/domains/ does not exist yet');
  }
  return { fileCount: files.length, issues };
}
