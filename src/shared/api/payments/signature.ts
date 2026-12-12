import { createHmac, timingSafeEqual } from "node:crypto";

export type PayloadValue = string | PayloadValue[] | Payload;
export type Payload = { [key: string]: PayloadValue };

const FIELD_NAME = /^([^[\]]+)((?:\[[^[\]]*\])*)$/;
const BRACKET = /\[([^[\]]*)\]/g;
const INDEX_KEY = /^\d+$/;

function createPayload(): Payload {
  return Object.create(null) as Payload;
}

function isPayload(value: PayloadValue | undefined): value is Payload {
  return typeof value === "object" && !Array.isArray(value);
}

function canonical(value: PayloadValue): PayloadValue {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(canonical);

  const sorted = createPayload();
  for (const key of Object.keys(value).sort()) {
    sorted[key] = canonical(value[key]);
  }
  return sorted;
}

export function serialize(payload: Payload): string {
  return JSON.stringify(canonical(payload)).replace(/\//g, "\\/");
}

export function sign(payload: Payload, secret: string): string {
  return createHmac("sha256", secret).update(serialize(payload)).digest("hex");
}

export function verify(payload: Payload, secret: string, received: string): boolean {
  const expected = Buffer.from(sign(payload, secret));
  const actual = Buffer.from(received.toLowerCase());
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function flattenFields(payload: Payload): [string, string][] {
  const fields: [string, string][] = [];

  const walk = (value: PayloadValue, name: string): void => {
    if (typeof value === "string") {
      fields.push([name, value]);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => walk(item, `${name}[${index}]`));
    } else {
      for (const [key, child] of Object.entries(value)) {
        walk(child, name ? `${name}[${key}]` : key);
      }
    }
  };

  walk(payload, "");
  return fields;
}

function assign(root: Payload, path: string[], value: string): void {
  let cursor = root;
  for (const key of path.slice(0, -1)) {
    const next = cursor[key];
    if (isPayload(next)) {
      cursor = next;
    } else {
      const created = createPayload();
      cursor[key] = created;
      cursor = created;
    }
  }
  cursor[path[path.length - 1]] = value;
}

function listify(value: PayloadValue): PayloadValue {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(listify);

  const keys = Object.keys(value);
  const converted = createPayload();
  for (const key of keys) {
    converted[key] = listify(value[key]);
  }

  if (keys.length > 0 && keys.every((key) => INDEX_KEY.test(key))) {
    const ordered = [...keys].sort((a, b) => Number(a) - Number(b));
    if (ordered.every((key, index) => key === String(index))) {
      return ordered.map((key) => converted[key]);
    }
  }
  return converted;
}

export function nestFields(entries: Iterable<readonly [string, string]>): Payload {
  const root = createPayload();
  for (const [name, value] of entries) {
    const match = FIELD_NAME.exec(name);
    if (!match) continue;

    const path = [match[1], ...Array.from(match[2].matchAll(BRACKET), (part) => part[1])];
    assign(root, path, value);
  }

  const payload = createPayload();
  for (const [key, child] of Object.entries(root)) {
    payload[key] = listify(child);
  }
  return payload;
}
