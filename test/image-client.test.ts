import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { decodeImage, renderRaster, stopImageWorker } from "../src/image-client.ts";

test("a failed worker start does not discard the next valid image request", async t => {
  stopImageWorker(); // Other image tests may have left a healthy worker in its idle window.
  const previous = process.env.PI_VIEW_NODE;
  t.after(() => {
    stopImageWorker();
    if (previous === undefined) delete process.env.PI_VIEW_NODE;
    else process.env.PI_VIEW_NODE = previous;
  });
  const image = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="3"><rect width="2" height="3" fill="red"/></svg>');
  process.env.PI_VIEW_NODE = join(tmpdir(), `pi-view-missing-node-${randomUUID()}`);
  await assert.rejects(decodeImage(image, "failed start"), /ENOENT/);
  process.env.PI_VIEW_NODE = "node";
  const decoded = await decodeImage(image, "recovered worker");
  assert.equal(decoded.width, 2);
  assert.equal(decoded.height, 3);
});

test("revisited images use current file bytes and viewport, and return independent pixels", async t => {
  t.after(stopImageWorker);
  const svg = (width: number) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="3"><rect width="2" height="3" fill="red"/></svg>`);
  await decodeImage(svg(2), "same.svg");
  const image = await decodeImage(svg(2), "same.svg");
  const original = Buffer.from(image.data);
  image.data.fill(0);
  const revisited = await decodeImage(svg(2), "same.svg");
  assert.deepEqual(revisited.data, original);
  assert.equal((await decodeImage(svg(4), "same.svg")).width, 4);

  const options = { widthPx: 8, heightPx: 6, zoom: 1, panX: 0.5, panY: 0.5 };
  await renderRaster(revisited, options);
  const png = await renderRaster(revisited, options);
  const expected = Buffer.from(png);
  png.fill(0);
  assert.deepEqual(await renderRaster(revisited, options), expected);
  assert.equal((await renderRaster(revisited, { ...options, widthPx: 12 })).readUInt32BE(16), 12);
  const controller = new AbortController();
  const pending = renderRaster(revisited, options, controller.signal);
  controller.abort();
  await assert.rejects(pending, /aborted/i);
  const closing = renderRaster(revisited, options);
  stopImageWorker();
  await assert.rejects(closing, /shut down/);
});
