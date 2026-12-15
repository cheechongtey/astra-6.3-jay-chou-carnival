---
name: update-smartloan-api
description: >
  Update smartloan-api.json from a newer full-API OpenAPI export (for example a
  "document-N.json" from the backend with paths like /v2/smartloan/...). Use when
  the user hands over a new OpenAPI/Swagger JSON and asks to update, refresh, sync
  or replace the Smart Loan API spec or contract.
---

# Update the Smart Loan API spec

`smartloan-api.json` holds only the Smart Loan paths, without the `/v2/smartloan`
prefix. A backend export holds every module, so never copy it over the file.
Use the script.

## Steps

1. **Get the file readable.** If the path the user gave can't be read (for example
   `Operation not permitted`), ask them to copy the latest JSON file to the root of this
   project, then use that copy.
2. **Preview:** `pnpm api:update <export.json> --dry-run`. Check the path and schema
   counts. Unexpected added or removed paths mean the prefix or export is wrong.
3. **Apply:** `pnpm api:update <export.json>`. It writes the spec, then runs
   `pnpm api:generate` and `pnpm api:check` itself. A failure there exits non-zero.
4. **Review the real changes.** Compare old and new ignoring key order, for example
   with `git show HEAD:smartloan-api.json` against the new file in a small script.
   Report: new or removed paths, schema field changes, response shape changes, and
   dropped `description` text. Exports often omit descriptions; say so.
5. **Verify the result.** `api:generate` rewrote `src/apis/smart-loan/generated/schema.d.ts`,
   so run `pnpm lint` and `pnpm typecheck`, and look for callers broken by shape changes
   (for example `/retrieve-car-details` changing from array to object).
6. **Clean up:** delete the temporary export copy from the repo. Never commit it.

## Rules

- Keep the existing `info` and `servers`; the script does this.
- Do not hand-edit `smartloan-api.json` or the generated schema.
- Use `--prefix <path>` only if the backend prefix changed.
- Report what was not run (generate, typecheck, tests) instead of implying it passed.
