// Fixture runs: the ESLint preset (MAGIK_ESLINT_AGENT=1 selects the agent variant).
import magik, { agent } from '../eslint/preset.mjs';

export default process.env.MAGIK_ESLINT_AGENT === '1' ? [...agent] : [...magik];
