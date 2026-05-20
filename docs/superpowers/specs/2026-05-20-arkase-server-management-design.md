# ArkAse - ARK ASE Server Management Platform Design

This document supersedes the earlier single-server sketch in `2026-05-17-arkase-server-manager-design.md`.

## 1. Product intent

ArkAse is a self-hosted web application for operating ARK: Survival Ascended dedicated servers with minimal third-party dependencies. The first release targets one host machine running multiple ARK instances, while keeping clean extension points for later remote-agent support.

### Confirmed constraints

- Support both Windows and Linux from the start.
- Prioritize self-hosted, offline-capable deployment.
- Support at least two roles in the web app: `admin` and `observer`.
- Keep external libraries limited; prefer platform features and internal modules over framework-heavy dependencies.
- MVP should cover the full operational path: server control, configuration, mods, backups, monitoring, and audit visibility.

## 2. Scope decisions

The design locks the following decisions to avoid ambiguity during implementation:

1. **Topology**: MVP manages multiple ARK instances on a single host. Remote multi-host control is a planned extension, not an MVP requirement.
2. **Cluster support**: The schema and APIs will be cluster-ready, but cross-host transfer workflows are out of scope for MVP.
3. **Mod management**: MVP supports mod packs, workshop IDs, load order, install/update, and deployment tracking. Advanced compatibility analysis is deferred.
4. **Backup storage**: MVP stores backups on local disk with a storage abstraction prepared for later NAS or S3-compatible backends.
5. **Observer permissions**: Observers can view health, logs, metrics, config history, and backup metadata, but cannot trigger actions, edit configuration, or download backup archives.

## 3. Recommended architecture

ArkAse should use a **modular monolith**: one backend process owns business orchestration, while OS-specific work is delegated through host adapters.

### Why this architecture

- It keeps deployment simple for self-hosted users.
- It avoids premature distributed-system complexity.
- It preserves a clean seam for future remote agents by routing host operations through interfaces instead of direct shell calls from controllers.

### Runtime layout

```text
+---------------------------------------------------------------+
|                         Host machine                          |
|                                                               |
|  +----------------+       +--------------------------------+  |
|  | Frontend SPA   | ----> | ArkAse API / Realtime Hub      |  |
|  | static assets  |       | Auth, orchestration, jobs      |  |
|  +----------------+       +--------------------------------+  |
|                                   |                            |
|                                   v                            |
|                         +---------------------+                |
|                         | Job runner / queue  |                |
|                         +---------------------+                |
|                                   |                            |
|                +------------------+------------------+         |
|                |                                     |         |
|                v                                     v         |
|      +----------------------+             +------------------+ |
|      | Windows host adapter |             | Linux host adapter| |
|      +----------------------+             +------------------+ |
|                |                                     |         |
|                +------------------+------------------+         |
|                                   v                            |
|                  ARK instances, config files, logs, backups    |
|                                                               |
|                      +----------------------+                  |
|                      | PostgreSQL metadata  |                  |
|                      +----------------------+                  |
+---------------------------------------------------------------+
```

### Logical solution boundaries

```text
backend/
  src/
    ArkAse.Api/
    ArkAse.Application/
    ArkAse.Domain/
    ArkAse.Infrastructure/
frontend/
  src/
    app/
    pages/
    features/
    shared/
docs/
  superpowers/
    specs/
```

## 4. Backend design

### 4.1 Layer responsibilities

| Layer | Responsibility |
|---|---|
| `ArkAse.Domain` | Entities, value objects, policies, enums, domain services |
| `ArkAse.Application` | Use cases, command/query handlers, orchestration rules |
| `ArkAse.Infrastructure` | Persistence, host adapters, process execution, files, backup I/O, Steam integration |
| `ArkAse.Api` | HTTP endpoints, auth wiring, realtime hub, DTO mapping |

### 4.2 Core backend modules

| Module | Responsibilities |
|---|---|
| `Auth` | Login, token refresh, user profile, role and permission checks |
| `ServerControl` | Start, stop, restart, update, validate, command execution policies |
| `Config` | Read, normalize, validate, diff, snapshot, and apply server configuration |
| `Mods` | Mod pack definitions, workshop deployment plans, install/update status |
| `Backups` | Backup creation, retention, restore validation, restore execution, checksum tracking |
| `Monitoring` | Runtime state, metrics snapshots, health evaluation, recent log aggregation |
| `Audit` | Immutable record of actions, actor identity, target server, and outcome |

### 4.3 Required infrastructure interfaces

The application layer must only depend on contracts such as:

- `IHostRuntime`
- `IProcessController`
- `IConfigStore`
- `IModInstaller`
- `IBackupStorage`
- `IRealtimePublisher`
- `IMetricsSampler`
- `IAuditWriter`

Controllers and handlers must never execute shell commands or file-system writes directly.

### 4.4 Job model

Any operation that may take more than a few seconds becomes a background job:

- server install or update
- start, stop, restart
- mod deployment
- backup creation or restore
- config apply with validation

Each job records:

- job type
- target server instance
- actor
- lifecycle state
- progress percent
- current step
- structured error code
- log stream reference

The job runner processes work serially per server instance to prevent conflicting actions such as backup-while-restoring or double-start.

### 4.5 Windows and Linux host adapters

Both adapters implement the same contracts but differ internally for:

- executable invocation
- path resolution
- signal and shutdown handling
- service integration
- SteamCMD bootstrap
- log tailing strategy

All adapter errors must map to a stable application error format:

```text
code: host.command_failed
message: human-readable summary
detail: raw stderr/stdout snippet
operation: start_server
hostKind: windows|linux
retryable: true|false
```

### 4.6 Minimal dependency policy

Backend implementation should prefer:

- ASP.NET Core built-ins for auth, routing, DI, and hosted services
- EF Core + Npgsql for relational persistence
- built-in logging and channels for internal queueing

Avoid extra frameworks for mediator pipelines, distributed schedulers, or state management unless the existing platform tools are proven insufficient.

## 5. Data model

### 5.1 Primary entities

| Entity | Purpose |
|---|---|
| `ServerInstance` | Canonical server definition, ports, map, host kind, install path |
| `ServerRuntimeState` | Current process state, pid, health, sampled CPU/RAM, last heartbeat |
| `ServerConfigSnapshot` | Normalized configuration view and change history |
| `ModPack` | Desired mod set and load order |
| `ModDeployment` | Actual mod deployment status per server |
| `BackupSet` | Backup metadata, checksum, location, retention policy |
| `Job` | Long-running task record |
| `JobLog` | Streamed log entries tied to a job |
| `AuditEntry` | Actor, action, target, result, timestamp |
| `User`, `Role`, `Permission` | Access control model |

### 5.2 Relationship rules

- One host can have many `ServerInstance` records.
- One `ServerInstance` can have many config snapshots, backups, mod deployments, jobs, and audit entries.
- `ServerRuntimeState` is the mutable operational projection for a `ServerInstance`.
- `ModPack` is reusable across multiple instances.

## 6. API and realtime contract

### 6.1 HTTP surface

The API should be organized by resource:

- `/api/auth/*`
- `/api/servers`
- `/api/servers/{id}/runtime`
- `/api/servers/{id}/config`
- `/api/servers/{id}/mods`
- `/api/servers/{id}/backups`
- `/api/jobs`
- `/api/audit`
- `/api/monitoring`

Commands should use explicit action endpoints:

- `POST /api/servers/{id}/actions/start`
- `POST /api/servers/{id}/actions/stop`
- `POST /api/servers/{id}/actions/restart`
- `POST /api/servers/{id}/actions/update`
- `POST /api/servers/{id}/actions/validate`

### 6.2 Realtime events

The realtime hub is responsible for:

- job progress updates
- job completion or failure
- server status changes
- log line streaming
- metrics snapshots

Clients should reconnect automatically and resubscribe by server or job scope.

## 7. Frontend design

### 7.1 Frontend architecture

The frontend remains a SPA admin console with minimal state tooling. It should rely on:

- React for composition
- router-based navigation
- a thin internal API client
- a small in-repo UI kit
- focused feature-level state and reducers

Avoid bringing in heavy global-state or form frameworks unless a concrete pain point appears.

### 7.2 Recommended frontend structure

```text
frontend/src/
  app/
    router/
    providers/
    guards/
  pages/
    Login/
    Overview/
    Servers/
    ServerDetail/
    Audit/
  features/
    auth/
    servers/
    config/
    mods/
    backups/
    monitoring/
    jobs/
  shared/
    ui/
    lib/
    types/
```

### 7.3 Primary screens

| Screen | Purpose |
|---|---|
| `Login` | Authentication and session bootstrap |
| `Overview` | Fleet summary for all local ARK instances |
| `Servers` | List and filter instances, quick health scan |
| `ServerDetail` | Primary operating surface for one server |
| `ConfigEditor` | Structured edit + raw edit + diff review |
| `Mods` | Desired mod pack, deployment history, update state |
| `Backups` | Backup list, retention, restore pre-check results |
| `Monitoring` | Runtime metrics, health timeline, alerts |
| `Audit` | Action history and actor trace |

### 7.4 Main layout

- left sidebar for navigation
- top bar for current host health, active jobs, and account controls
- central workspace for the selected page
- within `ServerDetail`, tabs for `Runtime`, `Config`, `Mods`, `Backups`, `History`

### 7.5 UX rules

- dangerous actions always require explicit confirmation
- long-running actions immediately convert into tracked background jobs
- config edits always show validation results before save
- observers never see mutating actions as enabled controls
- errors display both a friendly summary and expandable technical detail for admins

## 8. Data flow

### 8.1 Command flow

```text
User action
  -> frontend command request
  -> backend authorization and validation
  -> job creation and enqueue
  -> host adapter execution
  -> progress + logs emitted to realtime hub
  -> frontend updates server state, job progress, and audit timeline
```

### 8.2 Configuration flow

```text
Load current snapshot
  -> edit structured form or raw file view
  -> client-side sanity checks
  -> server-side validation
  -> save new snapshot
  -> optional apply/reload job
  -> audit entry written
```

### 8.3 Backup and restore flow

```text
Create backup request
  -> preflight disk-space and lock checks
  -> snapshot metadata created
  -> backup job writes archive
  -> checksum recorded
  -> retention policy evaluated
```

Restore must always run through a pre-check stage before any overwrite occurs.

## 9. Security and error handling

### 9.1 Auth model

- short-lived access token
- refresh token persisted in the database
- RBAC enforced at API and UI levels
- default permissions grouped by module, not by page

### 9.2 Standard error categories

- `validation`
- `authorization`
- `conflict`
- `host_unavailable`
- `command_failed`
- `storage_failed`
- `unexpected`

Each error response should include:

- stable error code
- user-facing message
- optional technical detail
- retry hint when applicable

## 10. Testing strategy

### 10.1 Backend

- unit tests for domain rules, RBAC, state transitions, and config validation
- integration tests for auth, job lifecycle, config update, backup metadata, and audit writes
- contract tests for host adapters using fake process runners and file abstractions

### 10.2 Frontend

- component tests for permission gates, reducers, validation, and job-state rendering
- targeted end-to-end tests for login, server actions, config save, and backup restore pre-checks

### 10.3 Operational checks

- smoke tests for Windows and Linux host execution paths
- startup health validation for API, database, and realtime hub

## 11. Out of scope for MVP

- remote agent deployment across many machines
- advanced mod compatibility intelligence
- external cloud dependencies
- automatic elastic scaling
- player-facing portal features

## 12. Implementation guidance

The first implementation plan should optimize for thin vertical slices:

1. Auth + RBAC + shell-safe host abstraction
2. Server inventory + runtime status + start/stop/restart jobs
3. Config snapshots + validation + apply
4. Mods and backup flows
5. Monitoring, audit, and UX hardening

This keeps the design aligned with the current repository structure while replacing the earlier single-server assumptions with a multi-instance, cross-platform, low-dependency architecture.
