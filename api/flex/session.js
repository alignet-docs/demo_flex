import process from 'node:process'

const requiredVariables = [
  'URL_JS',
  'URL_CSS',
  'PAYME_AUTH_BASE_URL',
  'PAYME_API_AUDIENCE',
  'PAYME_CLIENT_ID',
  'PAYME_CLIENT_SECRET',
  'PAYME_MERCHANT_CODE',
]

function getCorsHeaders(request) {
  const origin = request.headers.get('origin')
  const allowedOrigins = String(process.env.APP_ORIGIN || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  return {
    ...(origin && allowedOrigins.includes(origin) ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff',
  }
}

function json(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: getCorsHeaders(request),
  })
}

async function readJson(response) {
  const text = await response.text()
  if (!text) return {}

  try {
    return JSON.parse(text)
  } catch {
    return {}
  }
}

function getConfig() {
  const missing = requiredVariables.filter((name) => !process.env[name])
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`)

  return {
    scriptUrl: process.env.URL_JS,
    styleUrl: process.env.URL_CSS,
    authBaseUrl: process.env.PAYME_AUTH_BASE_URL.replace(/\/$/, ''),
    apiAudience: process.env.PAYME_API_AUDIENCE,
    clientId: process.env.PAYME_CLIENT_ID,
    clientSecret: process.env.PAYME_CLIENT_SECRET,
    merchantCode: process.env.PAYME_MERCHANT_CODE,
  }
}

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) })
}

export async function POST(request) {
  try {
    const config = getConfig()
    const tokenResponse = await fetch(`${config.authBaseUrl}/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'authorize',
        grant_type: 'client_credentials',
        audience: config.apiAudience,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        scope: 'create:token post:charges offline_access',
      }),
    })
    const tokenData = await readJson(tokenResponse)

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error('Flex token request failed with status', tokenResponse.status)
      return json(request, { error: 'No se pudo autenticar con Flex' }, 502)
    }

    const nonceResponse = await fetch(`${config.authBaseUrl}/nonce`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'create.nonce',
        audience: config.apiAudience,
        client_id: config.clientId,
        scope: 'create:token post:charges',
      }),
    })
    const nonceData = await readJson(nonceResponse)

    if (!nonceResponse.ok || !nonceData.nonce) {
      console.error('Flex nonce request failed with status', nonceResponse.status)
      return json(request, { error: 'No se pudo crear la sesion Flex' }, 502)
    }

    return json(request, {
      scriptUrl: config.scriptUrl,
      styleUrl: config.styleUrl,
      merchantCode: config.merchantCode,
      nonce: nonceData.nonce,
    })
  } catch (error) {
    console.error('Flex session configuration failed', error instanceof Error ? error.message : error)
    return json(request, { error: 'No se pudo preparar el pago' }, 500)
  }
}
