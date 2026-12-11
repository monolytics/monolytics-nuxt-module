# Monolytics for Nuxt

Adds [Monolytics](https://monolytics.app) session replay and surveys
to every page of a Nuxt site.

## Install

```sh
npx nuxi module add @monolytics/nuxt
```

or install it yourself and add `'@monolytics/nuxt'` to `modules`:

```sh
npm install @monolytics/nuxt
```

## Configure

In `nuxt.config.ts`, set your domain code. Find the code in Monolytics:
Sites → your site → Install code.

```ts
export default defineNuxtConfig({
  modules: ['@monolytics/nuxt'],
  monolytics: {
    domainCode: 'YOUR_DOMAIN_CODE',
  },
});
```

Build and deploy the site. Every page now loads the Monolytics tracker from
`https://cloud.monolytics.app`. While `domainCode` is empty, no page gets the
code.

## Options

| Option                 | Default | What it does                                                                                                                                      |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domainCode`           | `''`    | Your site's domain code. Required.                                                                                                                |
| `waitForCookieConsent` | `false` | Starts every page with tracking off until your consent tool turns it on. [How to connect your banner (?)](https://monolytics.app/cookie-consent/) |

With `waitForCookieConsent: true`, your cookie banner calls
`monolytics('monolytics_enable_tracking')` on every page load while consent
holds, and `monolytics('monolytics_disable_tracking')` when the visitor
withdraws it.

## Help

Guide: <https://monolytics.app/integrations/nuxt/>. Support:
support@monolytics.app.

## License

MIT
