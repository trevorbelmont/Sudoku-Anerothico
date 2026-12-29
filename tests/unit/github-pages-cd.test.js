/**
 * github-pages-cd.test.js
 *
 * Blindagem do workflow de Deploy Contínuo (CD) do GitHub Pages:
 *   - Garante que o deploy roda apenas após CI verde na branch main (ou manual)
 *   - Garante permissões mínimas e uso das Actions oficiais do GitHub Pages
 *   - Garante que o pacote publicado inclui apenas index.html, css/, js/ e .nojekyll
 *     (nunca publica backend/, tests/, Trivia/, misc/ ou arquivos sensíveis)
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');

function readRootFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

describe('CD Workflow — Deploy GitHub Pages', () => {
  const wfPath = '.github/workflows/cd-deploy-github-pages.yml';
  const yml = readRootFile(wfPath);

  test('está encadeado ao workflow exato do CI na branch main', () => {
    expect(yml).toContain('workflows: ["CI - Testes Automatizados"]');
    expect(yml).toMatch(/branches:\s*\n\s*-\s*main/);
    expect(yml).toContain("github.event.workflow_run.conclusion == 'success' || github.event_name == 'workflow_dispatch'");
  });

  test('declara permissões de GitHub Pages e concorrência segura', () => {
    expect(yml).toContain('pages: write');
    expect(yml).toContain('id-token: write');
    expect(yml).toContain('contents: read');
    expect(yml).toContain('group: "github-pages"');
  });

  test('empacota apenas index.html, css/ e js/ (sem backend/tests/segredos)', () => {
    expect(yml).toContain('cp index.html _site/');
    expect(yml).toContain('cp -r css _site/css');
    expect(yml).toContain('cp -r js _site/js');
    expect(yml).toContain('touch _site/.nojekyll');
    expect(yml).not.toMatch(/cp\s+-r\s+backend\b/);
    expect(yml).not.toMatch(/cp\s+-r\s+tests\b/);
    expect(yml).not.toMatch(/cp\s+-r\s+misc\b/);
  });

  test('usa as Actions oficiais de configure/upload/deploy-pages', () => {
    expect(yml).toContain('actions/configure-pages@v5');
    expect(yml).toContain('actions/upload-pages-artifact@v3');
    expect(yml).toContain('actions/deploy-pages@v4');
  });

  test('arquivos estáticos obrigatórios do site existem na raiz', () => {
    expect(fs.existsSync(path.join(ROOT, 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'css'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'js'))).toBe(true);
  });
});
