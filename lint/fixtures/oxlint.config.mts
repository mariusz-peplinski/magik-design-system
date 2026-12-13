// Fixture runs inside this repository: the preset around the plugin's absolute path (the package
// specifier `magik-design-system/eslint-plugin` needs the package exports; consumers use that).
// MAGIK_OXLINT_AGENT=1 selects the agent variant.
import { magikOxlint, PLUGIN_PATH } from '../oxlint/preset.mjs';

export default magikOxlint({ pluginPath: PLUGIN_PATH, strict: process.env.MAGIK_OXLINT_AGENT === '1' });
