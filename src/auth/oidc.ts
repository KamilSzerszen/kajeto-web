import { UserManager, WebStorageStateStore } from 'oidc-client-ts'

const authority = import.meta.env.VITE_OIDC_AUTHORITY ?? 'http://localhost:8180/realms/kajeto'
const clientId = import.meta.env.VITE_OIDC_CLIENT_ID ?? 'kajeto-web'

// Authorization Code + PKCE (S256, the library's default for public clients).
// Tokens live in sessionStorage only, never in localStorage.
export const userManager = new UserManager({
  authority,
  client_id: clientId,
  redirect_uri: `${window.location.origin}/auth/callback`,
  post_logout_redirect_uri: window.location.origin,
  response_type: 'code',
  scope: 'openid profile email',
  userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
  automaticSilentRenew: true,
})

export async function getAccessToken(): Promise<string | null> {
  const user = await userManager.getUser()
  return user && !user.expired ? user.access_token : null
}

/** Sends the browser to Keycloak. With an active SSO session it comes straight back, no password. */
export function login(returnTo = window.location.pathname + window.location.search) {
  return userManager.signinRedirect({ state: { returnTo } })
}
