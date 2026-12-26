import { defineConfig } from 'oxfmt';

// How `npm run format` lays out the Markdown and JSON. Lines stay as they are written: apps read the
// skills. `oxfmt` is pinned, as an update may lay some of it out anew.
export default defineConfig({
  singleQuote: true,
  printWidth: 80,
  proseWrap: 'preserve',
  sortPackageJson: false,
  ignorePatterns: ['CHANGELOG.md', '.superpowers', 'LICENSE'],
});
