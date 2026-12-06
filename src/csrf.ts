// CSRF protection for every form (login, second factor, consent, logout, account, admin):
// a signed token in a cookie that the form has to send back in its hidden _csrf field
// (double submit). There is no server-side session to bind it to, so it is bound to the
// signing key only, like csurf's cookie mode before.

import { doubleCsrf } from "csrf-csrf"
import { deriveKey, secureCookies } from "./secret"

const csrfSecret = deriveKey("login-app csrf").toString("hex")

export const { doubleCsrfProtection: csrfProtection, generateCsrfToken } = doubleCsrf({
  getSecret: () => csrfSecret,
  getSessionIdentifier: () => "",
  // __Host- makes browsers accept the cookie only over https, for this host and path "/"
  cookieName: secureCookies ? "__Host-login-csrf" : "login-csrf",
  // lax: the login and consent pages are reached by redirects from the apps and Hydra
  cookieOptions: { sameSite: "lax", secure: secureCookies, httpOnly: true, path: "/" },
  getCsrfTokenFromRequest: (req) => req.body?._csrf,
  // error code EBADCSRFTOKEN (the default, like csurf): app.ts shows "The form has expired"
})
