import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { capabilities, createTerminalImage } from "../src/host.ts";

const png = await sharp({ create: { width: 36, height: 36, channels: 4, background: "red" } }).png().toBuffer();

async function withEnv(values: Record<string, string | undefined>, fn: () => void | Promise<void>): Promise<void> {
  const saved = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) value === undefined ? delete process.env[key] : process.env[key] = value;
  try { await fn(); }
  finally { for (const [key, value] of Object.entries(saved)) value === undefined ? delete process.env[key] : process.env[key] = value; }
}

test("capabilities honors protocol override and image opt-out", async () => {
  await withEnv({ PI_FORCE_IMAGE_PROTOCOL: "iterm2", PI_VIEW_IMAGES: undefined, SSH_TTY: "yes" }, () => {
    const caps = capabilities();
    assert.equal(caps.protocol, "iterm2");
    assert.ok(caps.cellWidth > 0 && caps.cellHeight > 0);
    assert.ok(caps.details.includes("host: oh-my-pi"));
    assert.ok(caps.details.includes("ssh: yes"));
    assert.ok(caps.details.some(line => line.startsWith("multiplexer:")));
  });
  await withEnv({ PI_FORCE_IMAGE_PROTOCOL: "sixel", PI_VIEW_IMAGES: "off" }, () => {
    assert.equal(capabilities().protocol, null);
    assert.ok(capabilities().details.some(line => line.includes("PI_VIEW_IMAGES=off")));
  });
});

test("kitty virtual placements transmit once and delete only their own id", async () => {
  await withEnv({ PI_FORCE_IMAGE_PROTOCOL: "kitty", PI_VIEW_IMAGES: undefined, PI_KITTY_PLACEHOLDERS: "1" }, () => {
    const output: string[] = [];
    const original = process.stdout.write;
    process.stdout.write = ((data: string | Uint8Array) => { output.push(String(data)); return true; }) as typeof original;
    try {
      const image = createTerminalImage(png, 4, 2, "doc.png");
      const other = createTerminalImage(png, 4, 2, "other.png");
      assert.notEqual(image.imageId, other.imageId);
      const lines = image.render(8);
      assert.equal(lines.length, image.rows);
      assert.ok(lines.every(line => line.includes("\u{10EEEE}")));
      image.invalidate();
      assert.deepEqual(image.render(8), lines);
      assert.equal(output.filter(line => line.includes("a=t,")).length, 1);
      assert.equal(output.filter(line => line.includes("a=p,U=1")).length, 1);
      image.dispose(); image.dispose(); other.dispose();
      const deletes = output.filter(line => line.includes("a=d,"));
      assert.equal(deletes.length, 1);
      assert.match(deletes[0], new RegExp(`d=I,i=${image.imageId},`));
      assert.deepEqual(image.render(8), []);
    } finally { process.stdout.write = original; }
  });
});

test("kitty direct placements use one band per row without retransmitting pixels", async () => {
  await withEnv({ PI_FORCE_IMAGE_PROTOCOL: "kitty", PI_VIEW_IMAGES: undefined, PI_KITTY_PLACEHOLDERS: "0" }, () => {
    const output: string[] = [];
    const original = process.stdout.write;
    process.stdout.write = ((data: string | Uint8Array) => { output.push(String(data)); return true; }) as typeof original;
    try {
      const image = createTerminalImage(png, 4, 2, "doc.png");
      const rows = image.render(8);
      assert.equal(rows.length, image.rows);
      assert.ok(rows.every(row => row.includes("a=p,") && row.includes(`i=${image.imageId},`) && row.includes("r=1")));
      image.invalidate();
      assert.deepEqual(image.render(8), rows);
      assert.equal(output.filter(line => line.includes("a=t,")).length, 1);
      image.dispose();
      assert.equal(output.filter(line => line.includes(`a=d,d=I,i=${image.imageId},`)).length, 1);
    } finally { process.stdout.write = original; }
  });
});

test("iterm and sixel sequences are anchored on the last image row", async () => {
  for (const protocol of ["iterm2", "sixel"]) {
    await withEnv({ PI_FORCE_IMAGE_PROTOCOL: protocol, PI_VIEW_IMAGES: undefined }, () => {
      const image = createTerminalImage(png, 4, 2, "doc.png");
      const lines = image.render(8);
      assert.equal(lines.length, image.rows);
      if (lines.length > 1) assert.ok(lines.at(-1)?.startsWith(`\x1b7\x1b[${lines.length - 1}A`));
      assert.match(lines.at(-1)!, protocol === "iterm2" ? /\x1b\]1337;File=/ : /\x1bP/);
      image.dispose();
    });
  }
});

test("disabled images fall back to sanitized text", async () => {
  await withEnv({ PI_VIEW_IMAGES: "off" }, () => {
    const image = createTerminalImage(png, 4, 2, "hello\x1bworld.png");
    assert.deepEqual(image.render(40), ["[image/png] hello world.png"]);
    image.dispose();
  });
});
