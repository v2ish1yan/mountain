import fs from "node:fs";
import path from "node:path";

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function ensureSymlink({ linkPath, targetPath }) {
  try {
    const st = fs.lstatSync(linkPath);
    // 已存在：不动
    if (st.isSymbolicLink() || st.isDirectory() || st.isFile()) return;
  } catch {
    // 不存在：继续创建
  }

  ensureDir(path.dirname(linkPath));

  // Windows 下用 junction 更稳
  const type = process.platform === "win32" ? "junction" : "dir";
  fs.symlinkSync(targetPath, linkPath, type);
}

const repoRoot = process.cwd();
const webNodeModules = path.join(repoRoot, "apps", "web", "node_modules");
const linkPath = path.join(webNodeModules, "cesium");
const targetPath = path.join(repoRoot, "node_modules", "cesium");

try {
  ensureSymlink({ linkPath, targetPath });
  // eslint-disable-next-line no-console
  console.log("[postinstall] linked apps/web/node_modules/cesium");
} catch (e) {
  // eslint-disable-next-line no-console
  console.warn("[postinstall] failed to link cesium for vite-plugin-cesium:", e);
}

