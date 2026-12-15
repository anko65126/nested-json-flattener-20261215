import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

function flattenInto(obj, prefix, row, columns) {
  for (const key of Object.keys(obj)) {
    const name = prefix ? prefix + "." + key : key;
    const value = obj[key];
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flattenInto(value, name, row, columns);
    } else {
      columns.add(name);
      row[name] = value;
    }
  }
}

function cellText(value) {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}

function quote(text) {
  if (/[",\n\r]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

function convert(raw) {
  const rows = JSON.parse(raw);
  const columns = new Set();
  const flat = [];
  for (const item of rows) {
    const row = Object.create(null);
    flattenInto(item, "", row, columns);
    flat.push(row);
  }
  const names = [...columns].sort();
  const lines = [names.map(quote).join(",")];
  for (const row of flat) {
    lines.push(names.map((name) => quote(cellText(row[name]))).join(","));
  }
  return lines.join("\n") + "\n";
}

const inputs = readdirSync("/input").filter((name) => name.endsWith(".in"));
const name = inputs[0];
const raw = readFileSync("/input/" + name, "utf8");
mkdirSync("/output", { recursive: true });
writeFileSync("/output/" + name.slice(0, -3) + ".out", convert(raw));
