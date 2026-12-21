// Run from the project root after updating a downloadable classroom file.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { zipSync, unzipSync } from "three/addons/libs/fflate.module.js";

const root = new URL("../public/microbit/", import.meta.url);
const sessions = ["01", "02", "03", "04", "06", "07", "08"];
const student = {};
const full = {};
const read = (name) => new Uint8Array(readFileSync(new URL(name, root)));
for (const n of sessions) {
  for (const extension of ["sb3", "mkcd"]) {
    const blank = "buoi-" + n + "-trong." + extension;
    student[blank] = read(blank);
    for (const prefix of ["buoi-", "mini-"]) {
      const name = prefix + n + "." + extension;
      full[name] = read(name);
      assert.notDeepEqual(full[name], student[blank], name);
    }
  }
  const task = "buoi-" + n + ".txt";
  const source = "buoi-" + n + ".ts.txt";
  student[task] = read(task);
  full[source] = read(source);
}

function pack(filename, files) {
  const path = new URL(filename, root);
  const before = unzipSync(readFileSync(path));
  for (const name of Object.keys(before)) assert.ok(files[name], "Missing " + name);
  writeFileSync(path, zipSync(files, {mtime: new Date(2026,0,1)}));
  const result = unzipSync(readFileSync(path));
  for (const [name, bytes] of Object.entries(files)) assert.deepEqual(result[name],bytes,name);
  console.log(filename, Object.keys(result).length, "files verified");
}

pack("bai-thuc-hanh.zip", {...student, ...full});
pack("hoc-vien.zip", student);
