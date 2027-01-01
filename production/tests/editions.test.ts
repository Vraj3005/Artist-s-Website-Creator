import test from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  byReference,
  designs,
  registry,
  startingLayout,
} from "../src/appearance";
import { documentModel, prepare, command } from "../src/model";
test("Stable v1 references survive catalog reorder and preview-only choices stay unavailable", () => {
  const reversed = [...catalog].reverse();
  assert.equal(registry.size, 12);
  assert.equal(new Set(catalog.map((x) => x.reference)).size, 12);
  assert.equal(catalog.filter((x) => x.renderer).length, 4);
  for (const e of catalog) {
    assert.equal(byReference(e.reference, reversed), e);
    assert.equal(registry.get(e.version), e);
    assert.equal(
      command.safeParse({ type: "template", design: e.name }).success,
      !!e.renderer,
    );
    assert.equal(
      startingLayout(e.reference).renderer,
      e.renderer ?? "Quiet Wall",
    );
  }
  assert.deepEqual(
    [0, 1, 2, 9].map((n) => byReference(n).renderer),
    ["Quiet Wall", "Folio No. 1", "Afterlight", "Pixel Field"],
  );
});
test("Four renderers preserve five artwork records, collection, captions and crop across 12 directed swaps and returns", () => {
  let doc = prepare(null, {
    type: "start",
    name: "Ren",
    sample: "illustrator",
  });
  assert.equal(doc.art.length, 5);
  doc = prepare(doc, {
    type: "collect",
    title: "Garden",
    works: doc.art.map((a) => a.id),
  });
  doc = prepare(doc, { type: "font", face: "Sans" });
  doc = prepare(doc, {
    type: "framing",
    placement: doc.pages[0].sections[0].placements[2].id,
    position: 1,
    fit: "cover",
    caption: "Detail",
    x: 1,
    y: 80,
  });
  for (const design of designs) {
    const orig = prepare(doc, { type: "template", design });
    for (const next of designs.filter((d) => d !== design)) {
      const preview = prepare(orig, { type: "template", design: next });
      assert.deepEqual(preview, {
        ...orig,
        profile: { ...orig.profile, design: next },
      });
      assert.deepEqual(prepare(preview, { type: "template", design }), orig);
    }
  }
  assert.deepEqual(documentModel.parse(doc), doc);
});
