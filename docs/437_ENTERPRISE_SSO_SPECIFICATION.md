# 437 — Enterprise SSO & Identity Provider Specification

## Supported Identity Providers
- **Microsoft Entra ID (Azure AD)**: SAML 2.0 and OpenID Connect (OIDC).
- **Google Workspace**: Workspace Domain SAML & Google OAuth 2.0.
- **Okta Identity Cloud**: Okta Universal Directory SAML/OIDC.
- **Auth0**: Auth0 Enterprise Connection driver.
- **Ping Identity**: PingFederate & PingOne SAML.
- **Generic SAML 2.0 / LDAP**: Standardized metadata XML exchange.

## Automated Setup Flow
1. Admin selects provider in Onboarding Wizard.
2. System auto-generates SAML Assertion Consumer Service (ACS) URL & Entity ID.
3. System outputs SAML Metadata XML URL for customer IdP configuration.
4. Tenant state updated with `ssoConfigured: true`.
