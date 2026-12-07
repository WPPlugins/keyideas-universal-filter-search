const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');

function minifyCss(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')
    .replace(/\s*([{};,>+~])\s*/g, '$1').replace(/:\s+/g, ':').replace(/;}/g, '}').trim();
}

/** Rebuild CSS from the readable stylesheets and PHP templates shipped with the plugin. */
function buildFreeAssets(pluginDir, tailwindCliPath) {
  pluginDir = path.resolve(pluginDir);
  tailwindCliPath = tailwindCliPath || path.join(pluginDir, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
  if (!fs.existsSync(tailwindCliPath)) {
    throw new Error('Run npm install before rebuilding CSS.');
  }
  const adminPath = path.join(pluginDir, 'assets', 'admin', 'css', 'admin.css');
  const marker = '/* Locally generated Tailwind utilities. */';
  const originalAdminCss = fs.readFileSync(adminPath, 'utf8').split(marker)[0].trimEnd();
  const tempRoot = path.resolve(os.tmpdir());
  const tempDir = fs.mkdtempSync(path.join(tempRoot, 'kufs-assets-'));
  try {
    const configPath = path.join(tempDir, 'tailwind.config.cjs');
    const inputPath = path.join(tempDir, 'input.css');
    const outputPath = path.join(tempDir, 'utilities.css');
    const content = ['includes/Admin/**/*.php', 'templates/**/*.php'].map(file => path.join(pluginDir, file).replace(/\\/g, '/'));
    fs.writeFileSync(configPath, `module.exports = ${JSON.stringify({ content, corePlugins: { preflight: false }, theme: { extend: {} } })};\n`);
    fs.writeFileSync(inputPath, '@tailwind utilities;\n');
    const result = spawnSync(process.execPath, [tailwindCliPath, '-c', configPath, '-i', inputPath, '-o', outputPath], { encoding: 'utf8' });
    if (result.status !== 0) {
      throw new Error(`CSS compilation failed: ${result.stderr || result.stdout}`);
    }
    fs.writeFileSync(adminPath, `${originalAdminCss}\n\n${marker}\n${fs.readFileSync(outputPath, 'utf8')}\n`);
    for (const type of ['admin', 'frontend']) {
      const sourcePath = path.join(pluginDir, 'assets', type, 'css', `${type}.css`);
      fs.writeFileSync(sourcePath.replace(/\.css$/, '.min.css'), minifyCss(fs.readFileSync(sourcePath, 'utf8')));
    }
  } finally {
    if (path.dirname(path.resolve(tempDir)) !== tempRoot || !path.basename(tempDir).startsWith('kufs-assets-')) {
      throw new Error('Unexpected temporary build directory.');
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
  return 2;
}

module.exports = buildFreeAssets;
if (require.main === module) {
  buildFreeAssets(path.resolve(__dirname, '..'));
  process.stdout.write('Rebuilt CSS. JavaScript is shipped as readable source.\n');
}
