import { createRemoteJWKSet, jwtVerify } from 'jose'
import { route } from './live.mjs'
const origin = 'https://fitatlas.hamidshelf.com'
const issuer = 'https://hamidshelf.cloudflareaccess.com'
const audience =
  '75e9c105fce3e1db49629369498289de9c0b2b63597eefa833f9cc03f8190d88'
const keys = createRemoteJWKSet(new URL(issuer + '/cdn-cgi/access/certs'))
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url)
    if (u.origin !== origin) {
      if (req.method === 'GET' && ['/', '/index.html'].includes(u.pathname))
        return Response.redirect(origin + '/', 302)
      return new Response('Use fitatlas.hamidshelf.com', { status: 404 })
    }
    if (u.pathname.startsWith('/api/'))
      return new Response(null, { status: 404 })
    if (u.pathname === '/authorize')
      return Response.redirect(origin + '/app/authorize' + u.search, 302)
    let identity = null
    if (u.pathname === '/app' || u.pathname.startsWith('/app/')) {
      try {
        const { payload } = await jwtVerify(
          req.headers.get('cf-access-jwt-assertion') || '',
          keys,
          {
            issuer,
            audience,
            algorithms: ['RS256'],
            requiredClaims: ['sub', 'exp', 'email', 'iat'],
          },
        )
        if (!payload.email || !payload.sub) throw Error()
        identity = { sub: payload.sub, email: payload.email }
      } catch {
        return Response.json(
          { error: 'Cloudflare Access required' },
          { status: 401, headers: { 'Cache-Control': 'no-store' } },
        )
      }
    }
    try {
      return await route(req, env, identity, ctx)
    } catch (e) {
      return e instanceof Response
        ? e
        : Response.json({ error: 'Request failed' }, { status: 500 })
    }
  },
}
