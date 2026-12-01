import { isIPv4, isIPv6 } from "node:net";

const UNKNOWN = "unknown";
const IPV4_MAPPED = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i;

function normalize(candidate: string): string {
  let value = candidate.trim();
  if (value.startsWith("[")) {
    const end = value.indexOf("]");
    value = end === -1 ? "" : value.slice(1, end);
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(value)) {
    value = value.slice(0, value.lastIndexOf(":"));
  }
  value = value.split("%")[0];

  if (isIPv4(value)) return value;
  if (!isIPv6(value)) return UNKNOWN;

  const mapped = IPV4_MAPPED.exec(value);
  if (mapped && isIPv4(mapped[1])) return mapped[1];

  const halves = value.split("::");
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length > 1 && halves[1] ? halves[1].split(":") : [];
  const fill = halves.length > 1 ? Array<string>(Math.max(0, 8 - head.length - tail.length)).fill("0") : [];
  const network = [...head, ...fill, ...tail].slice(0, 4).map((group) => group.toLowerCase().replace(/^0+(?=.)/, ""));
  return `${network.join(":")}::/64`;
}

export function clientAddress(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  const last = forwarded ? forwarded.split(",").pop() : undefined;
  return normalize(last || headers.get("x-real-ip") || "");
}
