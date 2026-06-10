Place PWA icons here:

  icon-192.png             192x192
  icon-512.png             512x512
  icon-512-maskable.png    512x512 with safe-area padding
  apple-touch-icon.png     180x180

Quick way to generate them: https://realfavicongenerator.net or
`npx pwa-asset-generator your-logo.svg ./public/icons`.

Until you drop real icons here, the PWA manifest will warn in DevTools
but the app still works.
