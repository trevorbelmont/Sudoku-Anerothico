/**
 * firebase-rules.test.js
 *
 * Blindagem automatizada para as regras e configurações do Firebase:
 *   - Garante existência e integridade de firebase.json e .firebaserc
 *   - Garante que backend/config/firestore.rules está em modo fechado (fail-closed)
 *     e NUNCA regressa para Test Mode (timestamp.date / allow read, write: if true)
 *   - Garante validade estrutural de backend/config/firestore.indexes.json
 *   - Garante validade JSONC e proteção administrativa de backend/config/database.rules.json
 *   - Garante consistência do workflow CD de deploy de regras Firebase
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');

function readRootFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function stripJsoncCommentLines(text) {
  return text.replace(/^\s*\/\/.*$/gm, '');
}

describe('Firebase project configuration (firebase.json & .firebaserc)', () => {
  test('firebase.json existe, é JSON válido e referencia caminhos existentes', () => {
    const cfg = JSON.parse(readRootFile('firebase.json'));
    expect(cfg.database && cfg.database.rules).toBe('backend/config/database.rules.json');
    expect(cfg.firestore && cfg.firestore.rules).toBe('backend/config/firestore.rules');
    expect(cfg.firestore && cfg.firestore.indexes).toBe('backend/config/firestore.indexes.json');

    expect(fs.existsSync(path.join(ROOT, cfg.database.rules))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, cfg.firestore.rules))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, cfg.firestore.indexes))).toBe(true);
  });

  test('.firebaserc aponta para o projeto sudoku-anerothico', () => {
    const rc = JSON.parse(readRootFile('.firebaserc'));
    expect(rc.projects && rc.projects.default).toBe('sudoku-anerothico');
  });

  test('firestore.indexes.json é JSON válido com arrays indexes e fieldOverrides', () => {
    const idx = JSON.parse(readRootFile('backend/config/firestore.indexes.json'));
    expect(Array.isArray(idx.indexes)).toBe(true);
    expect(Array.isArray(idx.fieldOverrides)).toBe(true);
  });
});

describe('Cloud Firestore Security Rules (Yggdrasil fail-closed)', () => {
  const raw = readRootFile('backend/config/firestore.rules');
  const codeOnly = stripJsoncCommentLines(raw);

  test('usa rules_version = 2 e service cloud.firestore', () => {
    expect(codeOnly).toMatch(/rules_version\s*=\s*'2'\s*;/);
    expect(codeOnly).toMatch(/service\s+cloud\.firestore\s*\{/);
    expect(codeOnly).toMatch(/match\s+\/databases\/\{database\}\/documents\s*\{/);
  });

  test('mantém bloqueio explícito em cold_rooms e fallback global (if false)', () => {
    expect(codeOnly).toMatch(/match\s+\/cold_rooms\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
    expect(codeOnly).toMatch(/match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
  });

  test('NÃO contém regras de Test Mode (timestamp.date ou allow ... if true)', () => {
    expect(codeOnly).not.toMatch(/timestamp\.date\s*\(/i);
    expect(codeOnly).not.toMatch(/allow\s+[a-z,\s]+:\s*if\s+true\b/i);
  });

  test('respeita política clean-code: nenhum comentário inline na mesma linha de código', () => {
    const offending = raw
      .split('\n')
      .filter((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('//')) return false;
        return line.includes('//');
      });
    expect(offending).toEqual([]);
  });
});

describe('Realtime Database Security Rules (Jianmu & Eden)', () => {
  test('database.rules.json é JSONC válido e mantém raiz e nós administrativos fechados', () => {
    const raw = readRootFile('backend/config/database.rules.json');
    const parsed = JSON.parse(stripJsoncCommentLines(raw));
    expect(parsed.rules['.read']).toBe(false);
    expect(parsed.rules['.write']).toBe(false);
    expect(parsed.rules.eden).toEqual({ '.read': false, '.write': false });
    expect(parsed.rules.server_meta).toEqual({ '.read': false, '.write': false });
    expect(parsed.rules.server_config).toEqual({ '.read': false, '.write': false });
  });
});

describe('CD Workflow — Deploy Firebase Rules', () => {
  test('workflow está encadeado ao CI principal e usa firebase-tools deploy', () => {
    const yml = readRootFile('.github/workflows/cd-deploy-firebase-rules.yml');
    expect(yml).toContain('workflows: ["CI - Testes Automatizados"]');
    expect(yml).toContain('FIREBASE_SERVICE_ACCOUNT');
    expect(yml).toContain('firebase-tools deploy --only');
    expect(yml).toContain('--project sudoku-anerothico');
  });
});
