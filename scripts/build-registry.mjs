// 扫描 src/components/ui 与 src/lib，生成 CLI 使用的注册表：每个组件的文件、npm 依赖、依赖的其他组件与 lib 文件
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const out = join(root, 'cli', 'registry');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const versions = { ...pkg.dependencies };

const skip = new Set(['react', 'react-dom']);
const npmName = (s) => (s.startsWith('@') ? s.split('/').slice(0, 2).join('/') : s.split('/')[0]);

const analyze = (rel) => {
  const code = readFileSync(join(src, rel), 'utf8');
  const npm = new Set(),
    components = new Set(),
    libs = new Set();
  for (const m of code.matchAll(/from\s+["']([^"']+)["']/g)) {
    const spec = m[1];
    if (spec.startsWith('.')) {
      const target = normalize(join(dirname(rel), spec));
      if (target.startsWith('components/ui/')) {
        const n = target.replace('components/ui/', '');
        if (n !== 'index') components.add(n);
      } else if (target.startsWith('lib/')) libs.add(target);
      // 目录型模板允许引用同目录下的文件
      else if (rel.split('/').length === 3 && target.startsWith(`${dirname(rel)}/`)) continue;
      else throw new Error(`${rel} 引用了注册表之外的文件：${spec}`);
    } else if (!skip.has(npmName(spec))) npm.add(npmName(spec));
  }
  return { npm, components, libs };
};

const exts = ['.ts', '.tsx'];
const libFiles = readdirSync(join(src, 'lib')).filter((f) => exts.some((e) => f.endsWith(e)));
const libPath = (stem) => libFiles.map((f) => `lib/${f}`).find((f) => f.replace(/\.tsx?$/, '') === stem);

const registry = { components: {}, lib: {}, blocks: {} };
for (const f of libFiles) {
  const rel = `lib/${f}`;
  const a = analyze(rel);
  registry.lib[rel] = {
    npm: [...a.npm].sort(),
    lib: [...a.libs].map((l) => libPath(l.replace(/\.tsx?$/, '')) ?? l).sort(),
  };
}
for (const f of readdirSync(join(src, 'components/ui')).filter((f) => f.endsWith('.tsx'))) {
  const name = f.replace('.tsx', '');
  const a = analyze(`components/ui/${f}`);
  registry.components[name] = {
    file: `components/ui/${f}`,
    npm: [...a.npm].sort(),
    components: [...a.components].sort(),
    lib: [...a.libs].map((l) => libPath(l.replace(/\.tsx?$/, '')) ?? l).sort(),
  };
}
// 模板可以是单个 .tsx，也可以是一个目录
for (const e of readdirSync(join(src, 'blocks'), { withFileTypes: true })) {
  const files = e.isDirectory()
    ? readdirSync(join(src, 'blocks', e.name)).map((f) => `blocks/${e.name}/${f}`)
    : [`blocks/${e.name}`];
  const parts = files.map(analyze);
  const merge = (key) => [...new Set(parts.flatMap((p) => [...p[key]]))].sort();
  registry.blocks[e.name.replace('.tsx', '')] = {
    files,
    npm: merge('npm'),
    components: merge('components'),
    lib: merge('libs').map((l) => libPath(l.replace(/\.tsx?$/, '')) ?? l),
  };
}
registry.versions = Object.fromEntries(
  [
    ...new Set(
      [registry.components, registry.lib, registry.blocks].flatMap((g) => Object.values(g)).flatMap((c) => c.npm),
    ),
  ].map((n) => [n, versions[n] ?? 'latest']),
);

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'files'), { recursive: true });
for (const c of Object.values(registry.components)) {
  mkdirSync(dirname(join(out, 'files', c.file)), { recursive: true });
  cpSync(join(src, c.file), join(out, 'files', c.file));
}
for (const file of Object.values(registry.blocks).flatMap((b) => b.files)) {
  mkdirSync(dirname(join(out, 'files', file)), { recursive: true });
  cpSync(join(src, file), join(out, 'files', file));
}
for (const l of Object.keys(registry.lib)) {
  mkdirSync(dirname(join(out, 'files', l)), { recursive: true });
  cpSync(join(src, l), join(out, 'files', l));
}
// styles.css 去掉 @import "tailwindcss"，由使用者的项目自己引入
writeFileSync(
  join(out, 'files', 'glass.css'),
  readFileSync(join(src, 'styles.css'), 'utf8').replace(/^@import ['"]tailwindcss['"];\n/, ''),
);
writeFileSync(join(out, 'registry.json'), JSON.stringify(registry, null, 2));
console.log(
  `注册表已生成：${Object.keys(registry.components).length} 个组件，${Object.keys(registry.lib).length} 个 lib 文件 → ${relative(root, out)}`,
);
