// Every sentence of the website that says of a product that it does something
// stands, word for word, in the site's claims list with the id of its proof.
//
//   node scripts/check-claims.mjs           check; exit 1 and name file:line on a miss
//   node scripts/check-claims.mjs --list    print every sentence that claims, and its id
//
// The list is artifacts/mythos-website/content/claims.ts: each claim has an id, a
// status, a source and the exact `sentences` the pages may say on its strength.
//
// WHICH SENTENCES CLAIM. (1) A sentence that names a product and a verb after it
// ("Athena maps ..."), or counts what a product has ("27 scanners"). (2) Every
// sentence in a place that only ever claims: a page's description for search
// engines, the products in the company's list, the "in place today" list of the
// Trust Center, and what an output does today. Emphasis marks and links are
// taken off before the comparison.
//
// WHAT IT DOES NOT DO. It reads the source, not the built page, and it compares
// words: whether a claim is true is decided by a person, where the claim is
// written down. A claim that names no product and stands in no such place is
// not seen. Film files, images and PDFs are not read, and neither is a film's
// transcript: it repeats what the film says, and the film is approved as a whole.
//
// WHAT TO DO ABOUT A HIT. Say it in the words of a claim the list holds, or add
// the sentence to the claim that proves it. A sentence that only reads like a
// claim goes into scripts/not-a-claim.json, with the reason.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "artifacts/mythos-website";
const LIST = `${SITE}/content/claims.ts`;
const FOLDERS = ["app", "components", "content", "data", "lib"].map((d) => `${SITE}/${d}`);
const TEXTS = [`${SITE}/public/llms.txt`];

/** Sentences that read like a claim and are none, each with why. Exact; one that stands nowhere any more is red too. */
const EXEMPT = "scripts/not-a-claim.json";

const PRODUCT = "Mythos AI Security|Mythos Core|Mythos|Assurance Receipts?|Athena|Achilles|Minotaur|Hermes|SPINE|Economic Exposure|Action Gate|gateway";
const HELPER = "also|always|never|then|now|only|still|already|itself|each|both|all|today|do|does|did|not|can|cannot|will|would|may|must";
// Words that end in s after a product's name and are no verb.
const NOUN = "findings|packs|results|receipts|claims|scenarios|pages|engines|scanners|records|scans|teams|runs|outputs|cards|families|gates|products|scores|decisions|effects|states|stands|leads|concepts|models|deliverables|terms|as|its|this|versus|across|plus|less|is";
const VERB = `(?:${HELPER}|is|are|was|has|have|[a-z]+(?:s|ed)(?<!\\b(?:${NOUN.replace("|is", "")})))`;
const NAMED = new RegExp(`\\b(?:${PRODUCT})(?:’s [a-z-]+(?: [a-z-]+)?)?,? (?:(?:${HELPER}) )*${VERB}\\b`);
const TOGETHER = new RegExp(`\\b(?:${PRODUCT}),? and (?:the )?(?:${PRODUCT}) (?!(?:in|on|to|with|for|of|by|at|from|as|or|and|a|an|the)\\b)[a-z]+\\b`);
const NUMBER = "\\d[\\d,]*|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty(?:-[a-z]+)?|thirty(?:-[a-z]+)?";
const COUNTED = new RegExp(`\\b(?:${NUMBER}) (?:[a-z-]+ ){0,2}(?:scanners|scenarios|capabilities|benchmark families|loss families|standards|clauses|release gates|gates|domains|chains|customer variables|seeded)\\b`, "i");
const ONLY_A_NAME = new RegExp(`^(?:${PRODUCT})$`);

// Attributes and properties that hold no words for a reader.
const NOT_COPY = /^(?:className|class|style|href|src|id|key|d|scrim|position|type|variant|tone|as|sizes|fill|stroke|transform|surface|into|icon|poster|tag|kind|output|transcript)$/;

const plain = (text) =>
  text
    .replace(/\[([^\]]+)\]\((?:[^)\s]+)\)/g, "$1")
    .replace(/\*/g, "")
    .replace(/&apos;|&rsquo;|'/g, "’")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const sentencesOf = (text) => plain(text).split(/(?<=[.!?]["”’]?)\s+(?=[“"A-Z0-9])/).filter(Boolean);

const isText = (node) => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
const isJoin = (node) => ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken;
const nameOf = (node) => (node.name ? node.name.getText().replace(/^["']|["']$/g, "") : "");

/** The words of an expression; what is filled in at run time reads as {...}. */
function wordsOf(node) {
  if (isText(node) || ts.isJsxText(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((span) => `{...}${span.literal.text}`).join("");
  if (isJoin(node)) return wordsOf(node.left) + wordsOf(node.right);
  if (ts.isParenthesizedExpression(node)) return wordsOf(node.expression);
  if (ts.isJsxExpression(node)) return node.expression ? wordsOf(node.expression) : "";
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) return node.children.map(wordsOf).join("");
  if (ts.isJsxSelfClosingElement(node)) return " ";
  return "{...}";
}

/** A place where every sentence claims, whatever its words. */
function alwaysClaims(file, node) {
  let near = null; // the property the words stand in
  for (let at = node.parent; at; at = at.parent) {
    if (ts.isPropertyAssignment(at)) {
      if (near === null) {
        near = nameOf(at);
        if (near === "today") return true;
        if (near === "description" && /\/app\/.*(?:page|layout)\.tsx$/.test(file)) return inMetadata(at);
        const siblings = at.parent.properties.filter((p) => ts.isPropertyAssignment(p) && p !== at && isText(p.initializer));
        const beside = (names, test) => siblings.some((p) => names.test(nameOf(p)) && test.test(plain(p.initializer.text)));
        if (near === "items" && beside(/^(?:label|heading|title)$/, /^In place today$/)) return true;
        if (/^(?:note|does|role|body|detail|lede|description|plain|technical)$/.test(near) && beside(/^(?:name|title|product|term)$/, ONLY_A_NAME)) return true;
      }
    }
    if (ts.isVariableDeclaration(at)) return at.name.getText() === "IN_PLACE" && near === "body";
  }
  return false;
}
function inMetadata(node) {
  for (let at = node; at; at = at.parent) if (ts.isVariableDeclaration(at)) return at.name.getText() === "metadata";
  return false;
}

/** Every piece of copy in a source file, with its line. */
export function copyOf(file, source) {
  const found = [];
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const add = (node, text) => {
    const start = node.getStart(tree);
    const lead = ts.isJsxText(node) ? 0 : start;
    found.push({ file, line: tree.getLineAndCharacterOfPosition(lead || start).line + 1, text, always: alwaysClaims(file, node) });
  };
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isTypeNode(node)) return;
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && NOT_COPY.test(nameOf(node))) return;
    if (isText(node) || ts.isTemplateExpression(node) || isJoin(node)) {
      add(node, wordsOf(node));
      if (isText(node)) return;
    } else if ((ts.isJsxElement(node) || ts.isJsxFragment(node)) && node.children.some((c) => ts.isJsxText(c) && c.text.trim())) {
      const first = node.children.find((c) => c.getText(tree).trim());
      add(first, wordsOf(node));
      // The words are read; the attributes and expressions inside are still visited.
      const inner = (child) => {
        if (ts.isJsxText(child)) return;
        if (ts.isJsxElement(child)) { child.openingElement.attributes.properties.forEach(visit); child.children.forEach(inner); }
        else if (!(ts.isJsxExpression(child) && child.expression && isText(child.expression))) visit(child);
      };
      if (ts.isJsxElement(node)) node.openingElement.attributes.properties.forEach(visit);
      node.children.forEach(inner);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

const claims = (said, always) => always || NAMED.test(said) || TOGETHER.test(said) || COUNTED.test(said);
/** The sentences of a piece of copy that claim; "It ..." after a sentence that claims goes on about the same product. */
export const claimedIn = (copy) =>
  copy.flatMap(({ file, line, text, always }) => {
    let before = false;
    return sentencesOf(text)
      .filter((said) => (before = /[a-z]/.test(said) && / /.test(said) && (claims(said, always) || (before && /^(?:It|Its|They)\b/.test(said)))))
      .map((said) => ({ file, line, said }));
  });

/** The claims list, read from its source: id, status, sentences. */
function readList() {
  const source = readFileSync(path.join(ROOT, LIST), "utf8");
  const tree = ts.createSourceFile(LIST, source, ts.ScriptTarget.Latest, true);
  const list = [];
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const get = (name) => node.properties.find((p) => ts.isPropertyAssignment(p) && nameOf(p) === name)?.initializer;
      const id = get("id"), status = get("status"), said = get("sentences");
      if (id && status && isText(id) && isText(status)) {
        const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
        list.push({ id: id.text, status: status.text, line, sentences: said && ts.isArrayLiteralExpression(said) ? said.elements.map((e) => plain(wordsOf(e))) : [] });
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return list;
}

function filesIn(folder) {
  if (!existsSync(path.join(ROOT, folder))) return [];
  return readdirSync(path.join(ROOT, folder), { withFileTypes: true }).flatMap((entry) => {
    const name = `${folder}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : filesIn(name);
    return /\.tsx?$/.test(entry.name) && name !== LIST ? [name] : [];
  });
}

/** Everything that is wrong, one line each; empty when every claim names its proof. */
export function check(said, list, notClaims, all) {
  const wrong = [];
  const idOf = new Map();
  for (const claim of list) for (const sentence of claim.sentences) {
    if (claim.status === "rejected" || claim.status === "unverified") wrong.push(`${LIST}:${claim.line}: ${claim.id} is ${claim.status}, and no page may say: ${sentence}`);
    if (idOf.has(sentence)) wrong.push(`${LIST}:${claim.line}: stands under ${idOf.get(sentence)} too: ${sentence}`);
    idOf.set(sentence, claim.id);
  }
  const exempt = new Set(notClaims.map((one) => one.said));
  for (const one of said) if (!idOf.has(one.said) && !exempt.has(one.said)) wrong.push(`${one.file}:${one.line}: no claim has these words: ${one.said}`);
  for (const sentence of idOf.keys()) if (!all.has(sentence)) wrong.push(`${LIST}: no page says this any more (${idOf.get(sentence)}): ${sentence}`);
  for (const one of notClaims) {
    if (!one.why) wrong.push(`${EXEMPT}: no reason given: ${one.said}`);
    if (!all.has(one.said)) wrong.push(`${EXEMPT}: no page says this any more: ${one.said}`);
    if (idOf.has(one.said)) wrong.push(`${EXEMPT}: is a claim too (${idOf.get(one.said)}): ${one.said}`);
  }
  return { wrong, idOf };
}

function main() {
  const copy = FOLDERS.flatMap(filesIn).flatMap((file) => copyOf(file, readFileSync(path.join(ROOT, file), "utf8")));
  for (const file of TEXTS) {
    readFileSync(path.join(ROOT, file), "utf8").split(/\r?\n/).forEach((text, i) => copy.push({ file, line: i + 1, text: text.replace(/^[>#-]+\s*/, ""), always: text.startsWith(">") }));
  }
  const said = claimedIn(copy);
  const all = new Set(copy.flatMap((one) => sentencesOf(one.text)));
  const { wrong, idOf } = check(said, readList(), JSON.parse(readFileSync(path.join(ROOT, EXEMPT), "utf8")), all);
  if (process.argv.includes("--list")) for (const one of said) console.log(`${one.file}:${one.line}\t${idOf.get(one.said) ?? "-"}\t${one.said}`);
  if (process.argv.includes("--copy")) for (const one of copy) console.log(`${one.file}:${one.line}\t${plain(one.text)}`);
  if (wrong.length) {
    for (const line of wrong) console.error(line);
    console.error(`\n${wrong.length} to put right. How: see the top of scripts/check-claims.mjs.`);
    process.exit(1);
  }
  console.log(`${said.length} sentences that claim; each stands in the claims list.`);
}

if (path.basename(process.argv[1] ?? "") === "check-claims.mjs") main();
