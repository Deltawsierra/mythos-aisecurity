// The check of the claims, tried on planted sentences: node --test scripts/check-claims.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, claimedIn, copyOf } from "./check-claims.mjs";

test("a sentence that claims and stands in no claim is named with its file and line", () => {
  const copy = copyOf("probe.tsx", [
    "const A = () => <p>Athena finds <em>every</em> weakness. The run ended.</p>;",
    'const B = { name: "Achilles", note: "Blocks all attacks." };',
    'const C = { lede: "SPINE *keeps the record.* It never forgets." };',
  ].join("\n"));
  const list = [{ id: "spine.record", status: "verified", line: 1, sentences: ["SPINE keeps the record."] }];
  const all = new Set(claimedIn(copy).map((one) => one.said));
  assert.deepEqual(check(claimedIn(copy), list, [], all).wrong, [
    "probe.tsx:1: no claim has these words: Athena finds every weakness.",
    "probe.tsx:2: no claim has these words: Blocks all attacks.",
    "probe.tsx:3: no claim has these words: It never forgets.",
  ]);
});

test("a rejected claim lends its words to no page, and a line nobody says any more is red", () => {
  const list = [
    { id: "old.claim", status: "rejected", line: 7, sentences: ["Athena certifies systems."] },
    { id: "gone.claim", status: "verified", line: 9, sentences: ["Athena maps the moon."] },
  ];
  const { wrong } = check([], list, [], new Set(["Athena certifies systems."]));
  assert.equal(wrong.length, 2);
  assert.match(wrong[0], /old\.claim is rejected/);
  assert.match(wrong[1], /no page says this any more \(gone\.claim\)/);
});
