/*
 * tsc leaves relative import paths as they are written in src (`./components/CioPlp`).
 * Bundlers resolve those, but Node needs the full file name, so importing the package in
 * Node fails with ERR_UNSUPPORTED_DIR_IMPORT. This completes each relative path in lib/mjs
 * and marks the folder as ESM.
 *
 * Same approach as constructorio-ui-autocomplete#300.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const esmDir = path.resolve(__dirname, '..', 'lib', 'mjs');

function complete(file, specifier) {
  if (!/^\.\.?(\/|$)/.test(specifier) || /\.[cm]?js$/.test(specifier)) return specifier;

  const target = path.resolve(path.dirname(file), specifier);
  const base = specifier.replace(/\/$/, '');
  const namesFolder = /(^|\/)\.{1,2}$|\/$/.test(specifier);

  if (!namesFolder && fs.existsSync(`${target}.js`)) return `${base}.js`;
  if (fs.existsSync(path.join(target, 'index.js'))) return `${base}/index.js`;
  throw new Error(`Cannot resolve "${specifier}" in ${path.relative(esmDir, file)}`);
}

function findSpecifiers(sourceFile) {
  const found = [];
  const visit = (node) => {
    const isStatic = ts.isImportDeclaration(node) || ts.isExportDeclaration(node);
    const isDynamic =
      ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword;
    const literal = (isStatic && node.moduleSpecifier) || (isDynamic && node.arguments[0]);
    if (literal && ts.isStringLiteral(literal)) found.push(literal);
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}

function listJsFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return listJsFiles(entryPath);
    return entry.name.endsWith('.js') ? [entryPath] : [];
  });
}

listJsFiles(esmDir).forEach((file) => {
  const source = fs.readFileSync(file, 'utf8');
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false);
  // From the last path to the first, so earlier positions stay valid.
  const output = findSpecifiers(sourceFile)
    .reverse()
    .reduce(
      (text, literal) =>
        text.slice(0, literal.getStart(sourceFile) + 1) +
        complete(file, literal.text) +
        text.slice(literal.getEnd() - 1),
      source
    );
  if (output !== source) fs.writeFileSync(file, output);
});

fs.writeFileSync(path.join(esmDir, 'package.json'), `${JSON.stringify({ type: 'module' })}\n`);
