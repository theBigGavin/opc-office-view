// opc-office-view — host half (Cordis plugin).
// The whole feature lives in the browser (client.js); the host side only has to
// be present so the bundle resolves the plugin id listed in cordis.patch.yml.
// No RPC, no services, no third-party imports.

export const name = 'opc-office-view'

export function apply(ctx) {
  console.log('[opc-office-view] loaded')
}
