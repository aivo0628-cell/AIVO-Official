# AIVO threat model

## Assets

- User identity and profiles
- Conversation and knowledge data
- Microphone and voice activation state
- API credentials and secrets
- Media and export projects
- Agent and tool permissions

## Trust boundaries

- OS/platform adapters
- External providers and APIs
- Agent/plugin execution
- Local storage and encrypted vault
- Backend and network transports

## Priority threats

1. Unauthorized microphone capture
2. Privilege escalation by agents or tools
3. Secret disclosure in logs or configuration snapshots
4. Unauthorized data retention or purpose drift
5. Malicious plugin or workflow behavior
6. Tampered encrypted records
7. External provider data exposure

## Mitigations

- Default-deny capabilities and explicit revocation
- Microphone off-by-default activation state
- Credential-redacting audit records
- Purpose and consent enforcement
- AES-256-GCM authenticated encrypted vault
- Allowlisted process and sandbox execution
- Dependency-aware workflows and explicit failure states
