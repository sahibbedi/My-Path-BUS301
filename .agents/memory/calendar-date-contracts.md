---
name: Calendar date contracts
description: Keep date-only experience fields timezone-safe through generated API validation and database storage.
---

For date-only values stored with Drizzle `date(..., { mode: "string" })`, keep the API value as a `YYYY-MM-DD` string. In the OpenAPI schema, use a date-shaped string pattern rather than `format: date` when generated server validators coerce formatted values into JavaScript `Date` objects.

**Why:** JavaScript `Date` values do not match Drizzle's string mode, and converting them through timestamps can shift a calendar date across time zones.

**How to apply:** When adding calendar-only fields to a generated API, verify both generated server validator types and client types before wiring the database. Use timestamps only for actual instants.
