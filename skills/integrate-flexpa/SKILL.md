---
name: integrate-flexpa
description: Build or debug a Flexpa integration. Use when an app needs patient-consented health insurance claims or clinical records through Flexpa Consent, the Flexpa FHIR API, Patient $everything or Patient $pdf, or needs to check which health plans and plan types Flexpa supports.
---

# Integrate Flexpa

Flexpa gives an app patient-authorized claims and clinical records from health
insurers, medical record systems and TEFCA through one FHIR R4 API. The patient
authorizes through Flexpa Consent (OAuth 2.0 with PKCE), your server exchanges the
result for a patient access token, and you read records with that token.

Source of truth: the docs at https://www.flexpa.com/docs. Every page has a markdown
twin (append `.md`, for example https://www.flexpa.com/docs/guides/quickstart.md).
Read the relevant page before writing code. If the docs and this skill disagree, the
docs win, except for the ground rules below: keep them even where a docs example
does otherwise (for example, a client-side storage example for the `code_verifier`).

## Ground rules

- Never invent API keys, client IDs, patient IDs or tokens. Use placeholders such as
  `pk_test_...` and tell the user where to get the real value.
- Keep the PKCE `code_verifier` and every access token away from client-side
  JavaScript: no `localStorage`, `sessionStorage`, readable cookies, URLs or log lines.
  In production, store access tokens server-side only. This repository's demo keeps
  both in `httpOnly` cookies, and its session cookie is signed, not encrypted, so the
  token is readable by anyone holding the cookie. Move it server-side before shipping.
- Records are PHI. Do not print record contents to logs or send them to third-party
  services the user has not chosen.
- Start in test mode. Live mode needs live keys and real patients.

## 1. Check coverage first (no account needed)

Flexpa's public MCP server at `https://api.flexpa.com/mcp` needs no authentication.
It exposes `search_tools` and `execute_tool`. Call the Endpoint Directory through
`execute_tool` with these names:

- `directory.search_endpoints`: find a health plan or provider by name, brand,
  acronym or state.
- `directory.check_lob_support`: confirm a plan type (line of business) is supported.
- `directory.get_endpoint_details` and `directory.list_endpoints`.

Cite the directory result when you tell a user a plan is supported. Do not answer
coverage questions from memory. Docs: https://www.flexpa.com/docs/network/directory-tools

## 2. Portal setup (the user does this)

In the Flexpa Developer Portal (https://portal.flexpa.com):

1. Copy the test mode Publishable Key (`pk_test_...`). The PKCE flow needs only the
   publishable key.
2. Register your redirect URI, for example `http://localhost:3000/callback`.

## 3. Flexpa Consent (OAuth 2.0 PKCE)

On the server, generate a `code_verifier` and its S256 `code_challenge`, store the
verifier in the server-side session, then send the user to:

```txt
https://api.flexpa.com/oauth/authorize
  ?client_id=pk_test_...
  &redirect_uri=http://localhost:3000/callback
  &code_challenge=BASE64URL_SHA256_HASH
  &code_challenge_method=S256
  &scope=launch/patient
  &flexpa_external_id=<your user id>
  &response_type=code
```

Flexpa redirects back with `code`. Exchange it in server code, and store the response
without printing it (the access token must not reach logs or an agent transcript). The
request is a `POST` to `https://api.flexpa.com/oauth/token` with a JSON body:

```json
{
  "grant_type": "authorization_code",
  "code": "<code>",
  "code_verifier": "<code_verifier>",
  "redirect_uri": "http://localhost:3000/callback",
  "client_id": "<publishable_key>"
}
```

In Node, `@flexpa/node-sdk` wraps this: `FlexpaClient.generateCodeVerifier()`,
`generateCodeChallenge()`, `buildAuthorizationUrl()` and `fromAuthorizationCode()`.
The working reference is this repository (`src/app/callback/route.ts`), a local
demo; see the token storage rule above before reusing its session handling.

Patient access tokens expire 24 hours after issuance.
Docs: https://www.flexpa.com/docs/guides/quickstart and https://www.flexpa.com/docs/consent

## 4. Read records

Read records from server code, not shell commands: a token in a command line is
visible to other users of the machine, and a printed response puts patient records in
the agent's transcript. Send `Authorization: Bearer <patient access token>` and keep the
response in memory or your datastore without printing it. The `$PATIENT_ID` wildcard
resolves to the token's patient:

```txt
GET https://api.flexpa.com/fhir/Patient/$PATIENT_ID/$everything?_count=100
```

- Follow the Bundle `next` link until it is absent. A page can be empty and still have
  a `next` link. Deduplicate referenced resources (Practitioner, Organization,
  Location) on type and ID, since they can repeat across pages.
- Check every page for entries with `search.mode` of `outcome`. One means a linked
  record could not be read, so retry that page or report the record as incomplete.
- If `$everything` returns 422 with `not-found`, the source returned no Patient
  resource. Use type-level search instead, for example
  `GET /fhir/ExplanationOfBenefit?_sort=_lastUpdated&_count=100`. For cursor paging,
  the first request must sort by `_lastUpdated` ascending with no other sort, set no
  `_offset`, and use a `_count` of at least 20. The `next` links then have no depth
  limit. Offset paging fails with 422 past 10,000 results.
- Claims are `ExplanationOfBenefit`; plan details are `Coverage`.

Docs: https://www.flexpa.com/docs/records

## 5. Export a PDF (add-on)

`Patient $pdf` renders the patient's records, including C-CDA documents, as one PDF
(or, with `_format=zip`, a ZIP with one PDF per source, and one PDF per facility for
TEFCA). It is a paid add-on; check the
user's plan at https://www.flexpa.com/spotlights/ccda-to-pdf before relying on it.

From server code, with the same bearer token:

```txt
GET https://api.flexpa.com/fhir/Patient/$PATIENT_ID/$pdf
```

Treat any non-2xx status as a failure, so an error body is never mistaken for the
export. Then read the `X-PDF-Sources-Failed` response header; a value above zero means
the PDF may be incomplete. The PDF holds patient records: hand it to the user or store
it where only your app can read it, never inside the repository or in a world-readable
file.

## 6. Test without a real patient

In test mode, search Flexpa Consent for **FooMedical** or **Acme Health Plan**. Do not
pick a real payer in test mode; it redirects to that payer's own sandbox.

- FooMedical: `patient30@flexpa.com` / `examplepatient` has the fullest history.
- Acme Health Plan: no credentials, pick any patient.

Test data dates shift every quarter, so never assert on a specific service date.
Docs: https://www.flexpa.com/docs/test-mode

## Agents reading a patient's records

To let an agent query one patient's records directly, use the MCP server at
`https://api.flexpa.com/mcp/consent`. It accepts a patient access token from your app's
Consent flow, or a personal access token issued to the patient's own agent through its
OAuth sign-in. Application access tokens are rejected.
Docs: https://www.flexpa.com/docs/guides/agents and https://www.flexpa.com/docs/records
