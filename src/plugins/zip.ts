/** Bağımlılıksız, sıkıştırmasız ZIP yazıcı (.vsix de bir ZIP'tir). */
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = TABLE[(c ^ byte) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const u16 = (n: number) => [n & 255, (n >> 8) & 255];
const u32 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];

const UTF8_NAMES = 0x0800;
/** 1980-01-01: aynı tema her zaman aynı baytları üretsin. */
const DOS_DATE = 0x0021;

export function zip(files: readonly { path: string; content: string }[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const body: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.path);
    const data = encoder.encode(file.content);
    const shared = [
      ...u16(20), ...u16(UTF8_NAMES), ...u16(0), ...u16(0), ...u16(DOS_DATE),
      ...u32(crc32(data)), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0),
    ];
    const local = Uint8Array.from([...u32(0x04034b50), ...shared, ...name]);
    directory.push(
      Uint8Array.from([
        ...u32(0x02014b50), ...u16(20), ...shared,
        ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...name,
      ]),
    );
    body.push(local, data);
    offset += local.length + data.length;
  }
  const size = directory.reduce((sum, part) => sum + part.length, 0);
  const end = Uint8Array.from([
    ...u32(0x06054b50), ...u16(0), ...u16(0),
    ...u16(files.length), ...u16(files.length), ...u32(size), ...u32(offset), ...u16(0),
  ]);
  const out = new Uint8Array(offset + size + end.length);
  let at = 0;
  for (const part of [...body, ...directory, end]) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
