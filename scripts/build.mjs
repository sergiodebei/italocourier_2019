import { readFile, writeFile, readdir, rm, mkdir } from "node:fs/promises";
import { watch } from "node:fs";
import { gzip } from "node:zlib";
import { promisify } from "node:util";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as sass from "sass";
import postcss from "postcss";
import autoprefixer from "autoprefixer";
import CleanCSS from "clean-css";
import { minify } from "uglify-js";
import imagemin from "imagemin";
import optipng from "imagemin-optipng";
import jpegtran from "imagemin-jpegtran";
import svgo from "imagemin-svgo";

const PREFIX = "italoexpress-main";
const ASSETS = "assets";
const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".svg"];
const gzipAsync = promisify(gzip);
const args = process.argv.slice(2);
const prod = args.includes("--prod");

const listFiles = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => {
      const p = path.join(dir, e.name);
      return e.isDirectory() ? listFiles(p) : [p];
    })
  );
  return files.flat();
};

const write = async (file, data) => {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
};

const clean = (dirs) =>
  Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })));

// Sass glob imports (`@import 'dir/*'`) expanded to sorted file imports.
async function expandGlobImports(source, scssDir) {
  const out = [];
  for (const line of source.split("\n")) {
    const match = line.match(/^@import '([^'*]+)\/\*';$/);
    if (!match) {
      out.push(line);
      continue;
    }
    const files = (await readdir(path.join(scssDir, match[1])))
      .filter((f) => f.endsWith(".scss"))
      .sort();
    for (const f of files) {
      out.push(`@import '${match[1]}/${f.replace(/^_/, "").replace(/\.scss$/, "")}';`);
    }
  }
  return out.join("\n");
}

async function styles() {
  const scssDir = "src/scss";
  const entry = path.join(scssDir, "style.scss");
  const source = await expandGlobImports(await readFile(entry, "utf8"), scssDir);
  const compiled = sass.compileString(source, {
    url: pathToFileURL(path.resolve(entry)),
    loadPaths: [scssDir],
    style: "expanded",
    silenceDeprecations: ["import", "global-builtin"],
  });
  const prefixed = await postcss([
    autoprefixer({ overrideBrowserslist: ["last 10 versions", "> 1%"] }),
  ]).process(compiled.css, { from: undefined });

  const name = `${PREFIX}.css`;
  await write(`${ASSETS}/dev/css/${name}`, prefixed.css);
  await write(`${ASSETS}/css/${name}`, new CleanCSS().minify(prefixed.css).styles);
}

async function scripts() {
  const all = await listFiles("src/js");
  const files = [
    "src/js/main.js",
    ...all.filter((f) => f.endsWith(".js") && f !== "src/js/main.js").sort(),
  ];
  const bundle = (
    await Promise.all(files.map((f) => readFile(f, "utf8")))
  ).join("\n");
  const result = minify(bundle);
  if (result.error) throw result.error;

  const name = `${PREFIX}.js`;
  await write(`${ASSETS}/dev/js/${name}`, bundle);
  await write(`${ASSETS}/js/${name}`, result.code);
}

async function images() {
  const plugins = [optipng(), jpegtran(), svgo()];
  for (const file of await listFiles("src/img")) {
    const rel = path.relative("src/img", file);
    const data = await readFile(file);
    const out = IMAGE_EXT.includes(path.extname(file).toLowerCase())
      ? await imagemin.buffer(data, { plugins })
      : data;
    await write(`${ASSETS}/dev/img/${rel}`, out);
    await write(`${ASSETS}/img/${rel}`, out);
  }
}

async function compress() {
  await write(
    `${ASSETS}/.htaccess`,
    "RewriteCond %{HTTP:Accept-Encoding} gzip\nRewriteCond %{REQUEST_FILENAME}.gzip -f\nRewriteRule ^(.*)$ $1.gz [R=307,L]"
  );
  for (const dir of ["js", "css", "img"]) {
    for (const file of await listFiles(`${ASSETS}/${dir}`)) {
      if (file.endsWith(".gz")) continue;
      await write(`${file}.gz`, await gzipAsync(await readFile(file)));
    }
  }
}

async function buildAll() {
  await clean([`${ASSETS}/dev/css`, `${ASSETS}/css`, `${ASSETS}/dev/js`, `${ASSETS}/js`, `${ASSETS}/dev/img`, `${ASSETS}/img`]);
  await Promise.all([styles(), scripts(), images()]);
  if (prod) await compress();
}

const TASKS = [
  { dir: "src/scss", run: styles },
  { dir: "src/js", run: scripts },
  { dir: "src/img", run: images },
];

if (args.includes("--watch")) {
  for (const task of TASKS) {
    let timer;
    watch(task.dir, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => task.run().catch(console.error), 100);
    });
  }
  console.log("Watching src/scss, src/js and src/img");
} else {
  await buildAll();
}
