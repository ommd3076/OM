import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');
if (!fs.existsSync(assetsDir)) {
  console.error('dist/assets is missing. Run npm run build first.');
  process.exit(1);
}

const cssFiles = fs.readdirSync(assetsDir).filter((file) => file.endsWith('.css')).sort();

function findLayerAndKeyframes(node) {
  let layer = null;
  let inKeyframes = false;
  let current = node.parent;
  while (current) {
    if (current.type === 'atrule') {
      if (/keyframes$/i.test(current.name)) inKeyframes = true;
      if (current.name === 'layer' && Array.isArray(current.nodes) && layer === null) {
        layer = current.params.trim();
      }
    }
    current = current.parent;
  }
  return { layer, inKeyframes };
}

let leaks = 0;

for (const file of cssFiles) {
  const fullPath = path.join(assetsDir, file);
  const css = fs.readFileSync(fullPath, 'utf8');
  const root = postcss.parse(css, { from: fullPath });

  root.walkRules((rule) => {
    const { layer, inKeyframes } = findLayerAndKeyframes(rule);
    if (inKeyframes) return;

    if (layer === null) {
      leaks += 1;
      console.log(`${file} | (no layer) | ${rule.selector}`);
      return;
    }

    if (layer === 'tokens' || layer === 'variation') {
      const parts = postcss.list.comma(rule.selector);
      for (const part of parts) {
        if (!/^html\[data-variation=(["']?)(main|indian-modern|minimal-editorial|hyper-saas)\1\]/.test(part.trim())) {
          leaks += 1;
          console.log(`${file} | ${layer} | ${part.trim()}`);
        }
      }
    }
  });
}

console.log(`${leaks} leaks`);
process.exit(leaks === 0 ? 0 : 1);
