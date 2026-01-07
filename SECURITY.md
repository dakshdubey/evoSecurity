# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability within EvoSecurity, please do **NOT** open a public issue.
Instead, please email `security@evosecurity.example.com`.

## Privacy Philosophy

EvoSecurity is built to protect applications while respecting user privacy.
- **No External Calls**: The SDK does not "phone home".
- **Ephemeral Storage**: Metrics are stored in-memory with aggressive TTLs.
- **Transparency**: We document exactly what signals we read (IP, Headers, Token Claims, Process State).

## What EvoSecurity Does NOT Do

- It does NOT install persistent agents on the host.
- It does NOT read file system contents outside its own directory.
- It does NOT collect browser history or personal cookies.
