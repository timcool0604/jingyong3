import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const required = [
  'dist/index.html',
  'dist/assets',
  'dist/data/quests/quests.json',
  'dist/data/skills/skills.json',
  'dist/data/enemies/enemies.json',
  'dist/data/maps/maps.json',
  'dist/data/characters/characters.json',
  'dist/data/items/items.json',
  'dist/data/shop/shop.json',
  'dist/assets/maps/village.json',
  'dist/assets/maps/forest.json',
  'dist/assets/maps/ferry.json',
  'dist/assets/maps/world_tiles.svg',
];
const missing = required.filter((path) => !existsSync(join(root, path)));
if (missing.length) {
  console.error('缺少构建产物：');
  missing.forEach((path) => console.error(`- ${path}`));
  process.exit(1);
}
const html = readFileSync(join(root, 'dist/index.html'), 'utf8');
if (!html.includes('src="./assets/') || !html.includes('href="./assets/')) {
  console.error('index.html 未使用相对资源路径，可能无法在 GitHub Pages 子路径运行');
  process.exit(1);
}
console.log(`构建产物检查通过，共检查 ${required.length} 项资源。`);
