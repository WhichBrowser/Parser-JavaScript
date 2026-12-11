/* Copies the plain-JS data files under src/data/ into dist/data/ untouched, alongside tsc's own
 * compiled output for src/data/*.ts. These files are excluded from the TS program on purpose (see
 * tsconfig.json) - running them through tsc would generate hundreds of KB of useless .d.ts files,
 * since every consumer already casts these requires through an explicit local interface instead of
 * relying on inferred types. */
const fs = require('fs');
const path = require('path');

fs.cpSync(path.join(__dirname, '../src/data'), path.join(__dirname, '../dist/data'), {
  recursive: true,
  filter: (source) => !source.endsWith('.ts'),
});
