import { defineNuxtModule, useLogger } from 'nuxt/kit';
import type { NuxtOptions } from 'nuxt/schema';

import { buildInstallCode } from './install-code.js';

const MODULE_NAME = '@monolytics/nuxt';

export interface ModuleOptions {
  /** The domain code from the Monolytics install-code dialog. */
  domainCode: string;
  /**
   * Start every page with tracking off until your consent tool calls
   * `monolytics('monolytics_enable_tracking')`.
   * How to connect your banner: https://monolytics.app/cookie-consent/
   */
  waitForCookieConsent: boolean;
}

type AppHead = NuxtOptions['app']['head'];

/**
 * @param options the domain code and the cookie-consent switch
 * @param head the `app.head` of the Nuxt options, which gets the install code
 * @param logger warns while the domain code is empty
 */
export const addInstallCode = (
  options: ModuleOptions,
  head: AppHead,
  logger: { readonly warn: (message: string) => void },
): void => {
  const code = buildInstallCode(
    options.domainCode,
    options.waitForCookieConsent,
  );
  if (code === undefined) {
    logger.warn('domainCode is empty, so no page gets the Monolytics code.');
    return;
  }
  head.script = [
    ...(head.script ?? []),
    { key: 'monolytics', innerHTML: code },
  ];
};

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: MODULE_NAME,
    configKey: 'monolytics',
    compatibility: { nuxt: '>=3.3.0' },
  },
  defaults: { domainCode: '', waitForCookieConsent: false },
  setup(options, nuxt) {
    addInstallCode(options, nuxt.options.app.head, useLogger(MODULE_NAME));
  },
});
