const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const modules = [
  'common/TTS',
  'common/token',
  'common/translate',
  'common/http',
  'common/checkEnvVars',
  'common/languageSupportData'
];

fs.readdirSync(root).forEach((name) => {
  if (name.startsWith('.')) {
    return;
  }
  const indexPath = path.join(root, name, 'index.js');
  if (fs.existsSync(indexPath)) {
    modules.push(path.join(name, 'index.js'));
  }
});

modules.forEach((relativePath) => {
  require(path.join(root, relativePath));
});

console.log(`typecheck: loaded ${modules.length} modules`);
