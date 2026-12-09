import assert from "node:assert/strict";
import { crc32 } from "../../core/playground/index.js";

/** Read a store-only zip in-process, checking signatures, offsets, CRCs and duplicate names. */
export function readZip(zip: Uint8Array): Map<string, Uint8Array> {
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const eocd = zip.length - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50, "end-of-central-directory signature");
  const count = dv.getUint16(eocd + 10, true);
  let at = dv.getUint32(eocd + 16, true);
  const out = new Map<string, Uint8Array>();
  for (let i = 0; i < count; i++) {
    assert.equal(dv.getUint32(at, true), 0x02014b50, "central directory signature");
    const crc = dv.getUint32(at + 16, true);
    const size = dv.getUint32(at + 20, true);
    const nameLen = dv.getUint16(at + 28, true);
    const local = dv.getUint32(at + 42, true);
    const name = new TextDecoder().decode(zip.subarray(at + 46, at + 46 + nameLen));
    assert.equal(dv.getUint32(local, true), 0x04034b50, `${name}: local header signature`);
    const dataAt = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
    const data = zip.subarray(dataAt, dataAt + size);
    assert.equal(crc32(data), crc, `${name}: crc32`);
    assert.ok(!out.has(name), `${name}: duplicate entry`);
    out.set(name, data);
    at += 46 + nameLen;
  }
  return out;
}
