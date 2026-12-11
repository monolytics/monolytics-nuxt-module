// Packs ./package, unpacks the tarball under tmp/ (so `nuxt/kit` resolves from
// this repository's node_modules, as it would from a site's) and runs the
// module from it: its meta must name the package and the `monolytics` config
// key, and addInstallCode must add one head script with the given domain code
// and the `nuxt` install source.
//
// Usage: npm run smoke   (after `npm run build`)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

mkdirSync('tmp', { recursive: true });
const directory = mkdtempSync(join('tmp', 'monolytics-nuxt-smoke-'));
try {
  const [packed] = JSON.parse(
    execFileSync(
      'npm',
      ['pack', './package', '--json', '--pack-destination', directory],
      { encoding: 'utf8' },
    ),
  );
  execFileSync('tar', [
    '-xzf',
    join(directory, packed.filename),
    '-C',
    directory,
  ]);
  const entry = pathToFileURL(join(directory, 'package', 'dist', 'index.js'));
  const { default: monolytics, addInstallCode } = await import(entry.href);

  const meta = await monolytics.getMeta();
  const head = {};
  const warnings = [];
  addInstallCode(
    { domainCode: 'smoke-domain-code', waitForCookieConsent: false },
    head,
    { warn: (message) => warnings.push(message) },
  );

  const [script] = head.script ?? [];
  const ok =
    meta.name === '@monolytics/nuxt' &&
    meta.configKey === 'monolytics' &&
    warnings.length === 0 &&
    head.script?.length === 1 &&
    script.key === 'monolytics' &&
    script.innerHTML.includes('"domainCode":"smoke-domain-code"') &&
    script.innerHTML.includes('"installSource":"nuxt"') &&
    script.innerHTML.includes('https://cloud.monolytics.app/tracker.js');
  if (!ok) {
    console.error(
      `Smoke test failed: ${JSON.stringify({ meta, head, warnings })}`,
    );
    process.exitCode = 1;
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
