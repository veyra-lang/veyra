# Security policy

Report a security issue through [GitHub private vulnerability reporting](https://github.com/veyra-lang/veyra/security/advisories/new). If that form is unavailable, ask the maintainers for a private channel without disclosing details in a public issue.

Please include the commit, operating system, target, toolchain, expected result and a minimal example using invented data. Leave out confidential source code, credentials, personal information and production traces. Test only in an environment you control.

The current preview receives fixes. A report should identify which component is involved.

- The scanner, type checker, optimizer and native or WebAssembly output
- Memory checks, metering, binary formats and the C host interface
- The bootstrap, build tools or distribution packages

## Running other people's code

Compilation can consume CPU time and memory. Running a program or its tests executes code. An assertion can fail after earlier writes have become visible. A native executable runs with the permissions of its host process.

Use process isolation and operating system resource limits for code you do not trust. Use a disposable working directory, a trusted C toolchain and a cache owned only by the caller. The compiler's work budget and declared storage limit cover specific operations. They do not provide a security sandbox.

The [compiler guide](compiler/README.md) lists the limits, runtime failures and ownership rules for borrowed memory.
