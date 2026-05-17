# ArkAse — ARK Ascended Server Manager Design

Website quản trị server game ARK: Survival Ascended Dedicated, tích hợp cài đặt, vận hành, cấu hình.

## 1. Tổng quan

- **Người dùng**: Admin (có auth + RBAC), 1 server
- **Máy chạy**: Website và ARK server cùng máy (Windows hoặc Linux)
- **Đợt 1**: Cài đặt/cập nhật server, Start/Stop/Restart, Quản lý config
- **Stack**: .NET Web API + React + TypeScript + Vite + Tailwind (thống nhất HR)
- **Deploy**: Docker compose (nginx + API + PostgreSQL + ARK server volume)

## 2. Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────┐
│                    Docker                        │
│   ┌──────────────┐    ┌───────────────────────┐ │
│   │   nginx      │───▶│   ArkAse API (.NET)   │ │
│   │   serve FE   │    │   :8088               │ │
│   └──────────────┘    │                       │ │
│                       │  BackgroundJobRunner  │ │
│                       │  (SteamCMD, process)  │ │
│                       │  WebSocket Hub        │ │
│                       └───────────────────────┘ │
│   ┌──────────────────────────────────────────┐  │
│   │  ARK Server (SteamCMD)                    │  │
│   │  /data/arkserver/                         │  │
│   └──────────────────────────────────────────┘  │
│   ┌──────────────────────────────────────────┐  │
│   │  PostgreSQL                               │  │
│   └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### Lớp backend (Clean Architecture)

| Tầng | Vai trò |
|------|---------|
| ArkAse.Api | Controllers, WebSocket Hub, middleware |
| ArkAse.Application | Use cases: InstallServer, StartServer, EditConfig... |
| ArkAse.Domain | Entities: ArkServer, ConfigFile, BackgroundJob, User, Role |
| ArkAse.Infrastructure | SteamCMD wrapper, process manager, file system, DB |

### WebSocket Hub

Trung tâm real-time, push các event:
- `job:progress` — { jobId, percent, message }
- `job:completed` / `job:failed`
- `server:log` — { line, timestamp }
- `server:status` — { status, players, uptime }

## 3. Backend — Module & Domain

```
backend/src/
  ArkAse.Api/
    Controllers/
      AuthController.cs
      ServerController.cs
      ConfigController.cs
      SteamController.cs
    Hubs/
      JobHub.cs
    Middleware/
    Program.cs

  ArkAse.Application/
    Auth/         LoginHandler.cs
    Server/       InstallServerHandler, UpdateServerHandler,
                  StartServerHandler, StopServerHandler, GetServerStatusHandler
    Config/       GetConfigHandler, UpdateConfigHandler
    Steam/        InstallSteamHandler, CheckSteamStatusHandler

  ArkAse.Domain/
    Entities/
      ArkServer.cs         -- Id, Name, Status, InstallPath, Version, CreatedAt
      ServerConfig.cs      -- Key, Value, Section, FileName
      SteamInstallation.cs -- SteamPath, SteamCmdPath, Installed
      BackgroundJob.cs     -- Id, Type, Status, Progress, Error
      User.cs, Role.cs     -- (giống HR pattern)
    Enums/
      ServerStatus.cs      -- Stopped, Starting, Running, Stopping
      JobStatus.cs         -- Pending, Running, Completed, Failed
      JobType.cs           -- InstallSteam, InstallSteamCmd, InstallServer, UpdateServer

  ArkAse.Infrastructure/
    Steam/
      SteamCmdService.cs       -- gọi steamcmd.exe với args
      SteamInstallService.cs   -- tải + cài Steam
    Process/
      ArkProcessManager.cs     -- start/stop/restart ARK server process
    Files/
      ConfigFileService.cs     -- đọc/ghi file .ini
    Data/
      AppDbContext.cs
    Jobs/
      BackgroundJobRunner.cs   -- execute job + report progress qua WebSocket
```

## 4. Đường dẫn mặc định (bắt buộc)

| Thành phần | Đường dẫn |
|-----------|-----------|
| Steam | `C:\Program Files (x86)\Steam` (Windows) / `~/.steam` (Linux) |
| SteamCMD | `{STEAM_PATH}/steamapps/common/SteamCMD` |
| ARK Server | `{STEAM_PATH}/steamapps/common/ARK Survival Ascended Dedicated Server` |
| Config | `{ARK_PATH}/ShooterGame/Saved/Config/WindowsServer/` |

**Không cho phép chọn đường dẫn khác** — tránh lỗi Steam library folder.

## 5. Luồng cài đặt lần đầu

```
B1: Cài đặt Steam                       → Job progress WebSocket
B2: Login Steam (anonymous)             → Job progress WebSocket
B3: Cài đặt SteamCMD vào library Steam  → Job progress WebSocket
B4: Cài ARK Server qua SteamCMD         → Job progress WebSocket (có thể 15-30 phút)
B5: Validate file                       → Job progress WebSocket
B6: Generate config mặc định            → Tự động
B7: Hoàn tất → Server sẵn sàng Start
```

## 6. Frontend — Cấu trúc & Màn hình

```
frontend/src/
  components/
    auth/     LoginPage.tsx
    dashboard/DashboardPage.tsx
    server/   ServerSetupWizard.tsx, ServerControlPanel.tsx
    config/   ConfigEditorPage.tsx
    steam/    SteamStatusPanel.tsx
    jobs/     JobProgressPanel.tsx
    layout/   AppLayout.tsx, Sidebar.tsx
    ui/       (button, modal, input, badge...)
  lib/
    api.ts, auth.ts, permissions.ts, ws.ts
  types/app.ts
  App.tsx, main.tsx
```

### Route & Màn hình

| Route | Màn hình | Mô tả |
|-------|----------|-------|
| `/login` | LoginPage | JWT login |
| `/` | DashboardPage | Status, CPU, RAM, players |
| `/server` | ServerControlPanel + SetupWizard | Start/Stop/Restart + console |
| `/config` | ConfigEditorPage | Edit GameUserSettings.ini + Game.ini |

### WebSocket client (`lib/ws.ts`)

Kết nối tới `/hubs/jobs`, auto-reconnect. Lắng nghe event:
- `job:progress`, `job:completed`, `job:failed`
- `server:log`, `server:status`

## 7. Data Model

### Table: ArkServers
| Column | Type | Note |
|--------|------|------|
| Id | Guid | PK |
| Name | string | Tên server |
| Status | enum | Stopped/Starting/Running/Stopping |
| SteamPath | string | Đường dẫn Steam |
| ArkPath | string | Đường dẫn ARK server |
| Version | string | Build version hiện tại |
| CreatedAt | DateTime | |
| UpdatedAt | DateTime | |

### Table: BackgroundJobs
| Column | Type | Note |
|--------|------|------|
| Id | Guid | PK |
| Type | enum | InstallSteam/InstallServer/UpdateServer |
| Status | enum | Pending/Running/Completed/Failed |
| Progress | int | 0-100 |
| Message | string | Mô tả bước hiện tại |
| Error | string? | |
| StartedAt | DateTime? | |
| CompletedAt | DateTime? | |

### Table: ServerConfigs
| Column | Type | Note |
|--------|------|------|
| Id | Guid | PK |
| FileName | string | GameUserSettings.ini / Game.ini |
| Section | string | [ServerSettings] |
| Key | string | ServerName |
| Value | string | My Server |

### Table: Users, Roles, Permissions (pattern giống HR)
- Users: Id, Username, PasswordHash, DisplayName
- Roles: Id, Name
- Permissions: Id, Code, Name
- UserRoles, RolePermissions

## 8. API Endpoints

### Auth
| Method | Path | Permission |
|--------|------|------------|
| POST | `/api/auth/login` | Anonymous |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/auth/my-permissions` | Authenticated |

### Server
| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/api/server` | Lấy trạng thái server |
| POST | `/api/server/install` | Bắt đầu cài đặt server |
| POST | `/api/server/install/validate` | Validate bản cài |
| POST | `/api/server/start` | Start server |
| POST | `/api/server/stop` | Stop server |
| POST | `/api/server/restart` | Restart server |
| GET | `/api/server/log` | Lấy log gần nhất |

### Config
| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/api/config/{fileName}` | Đọc file config |
| PUT | `/api/config/{fileName}` | Ghi file config |

### Steam
| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/api/steam/install` | Cài Steam |
| GET | `/api/steam/status` | Trạng thái Steam |

### WebSocket
| Path | Mô tả |
|------|-------|
| `/hubs/jobs` | Real-time job progress + server log |

## 9. Auth & RBAC

- JWT Bearer authentication (giống HR)
- Permission seed từ catalog
- Tài khoản mặc định: `admin` / `Admin@123`
- Quyền đợt 1:
  - `server.install` — cài đặt
  - `server.control` — start/stop/restart
  - `server.view` — xem trạng thái
  - `config.read` — đọc config
  - `config.write` — sửa config
  - `steam.manage` — quản lý Steam

## 10. Deploy

Docker compose 4 service:
- `nginx` — serve frontend, proxy API
- `api` — .NET Web API
- `postgres` — PostgreSQL
- Volume mount: `/data/steam`, `/data/arkserver`

```yaml
services:
  nginx:     ports: ["80:80"]
  api:       ports: ["8088:8088"]
  postgres:  ports: ["5432:5432"]
```

## 11. Quyết định thiết kế then chốt

1. **Route-first**: Mỗi domain một page, lazy-load
2. **Permission-first**: Guard route + menu + action
3. **Monolith API + WebSocket**: Đơn giản, đủ mạnh cho 1 server
4. **Đường dẫn cố định**: Bắt buộc Steam default path, tránh lỗi
5. **BackgroundJob pattern**: Mọi tác vụ dài chạy async, push progress real-time
6. **Code-first EF Core**: Backend ưu tiên code-first migration
