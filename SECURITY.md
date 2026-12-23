# Security policy

Veyra is an experimental compiler and runtime. The current preview is the only supported line. Do not rely on it as the sole isolation boundary for untrusted code.

## Report privately

Use the repository's [private vulnerability reporting form](https://github.com/veyra-lang/veyra/security/advisories/new) when available. If the form is unavailable, ask the maintainers for a private channel in a public issue without disclosing sensitive details.

Include the version or commit, operating system, target, expected behaviour and a minimal non-sensitive reproducer. Leave out personal data, access tokens, confidential source, production traces and user files. Do not test against another person's data or a live deployment.

## Scope

Reports about compiler correctness, memory boundaries, the Wasm host, native output, typed packets, binary readers, editor integration, release packages and the public playground are welcome. Use the [deployment guide](manual/security.md) to understand the assumptions of each component.

A report is not a guarantee of a particular fix date. Confirmed issues should receive a regression test and a release note describing affected versions and any necessary migration.
