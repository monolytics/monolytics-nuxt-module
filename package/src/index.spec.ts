import { loadNuxt } from 'nuxt/kit';
import type { NuxtConfig } from 'nuxt/schema';
import { describe, expect, it, vi } from 'vitest';

import monolytics, { addInstallCode, type ModuleOptions } from './index.js';
import { buildInstallCode } from './install-code.js';

type Head = Parameters<typeof addInstallCode>[1];

const runSetup = (options: ModuleOptions, head: Head = {}) => {
  const warn = vi.fn();
  addInstallCode(options, head, { warn });
  return { head, warn };
};

describe('monolytics', () => {
  it('reads the monolytics key of nuxt.config and adds the code in a real Nuxt', async () => {
    const nuxt = await loadNuxt({
      cwd: process.cwd(),
      overrides: {
        modules: [monolytics],
        monolytics: { domainCode: 'abc' },
      } as NuxtConfig,
    });

    try {
      expect(nuxt.options.app.head.script).toContainEqual({
        key: 'monolytics',
        innerHTML: buildInstallCode('abc', false),
      });
    } finally {
      await nuxt.close();
    }
  });

  it('puts the install code in the head of every page', () => {
    const { head, warn } = runSetup({
      domainCode: 'abc',
      waitForCookieConsent: false,
    });

    expect(head.script).toStrictEqual([
      { key: 'monolytics', innerHTML: buildInstallCode('abc', false) },
    ]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('keeps the head scripts the site already has', () => {
    const { head } = runSetup(
      { domainCode: 'abc', waitForCookieConsent: true },
      { script: [{ src: '/site.js' }] },
    );

    expect(head.script).toStrictEqual([
      { src: '/site.js' },
      { key: 'monolytics', innerHTML: buildInstallCode('abc', true) },
    ]);
  });

  it('adds nothing and warns while the domain code is empty', () => {
    const { head, warn } = runSetup({
      domainCode: ' ',
      waitForCookieConsent: false,
    });

    expect(head.script).toBeUndefined();
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      'domainCode is empty, so no page gets the Monolytics code.',
    );
  });
});
