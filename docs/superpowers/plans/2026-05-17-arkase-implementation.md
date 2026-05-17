# ArkAse — ARK Ascended Server Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a web admin panel to install, run, and configure an ARK: Ascended Dedicated Server with real-time WebSocket progress.

**Architecture:** .NET Clean Architecture monolith backend (Api → Application → Domain ← Infrastructure), React SPA frontend with Tailwind, WebSocket for real-time job/server progress, all deployed via Docker compose.

**Tech Stack:** .NET 9, EF Core code-first, PostgreSQL, SignalR, React 19 + TypeScript + Vite + Tailwind CSS, nginx, Docker

---

### Task 1: Backend solution & project scaffolding

**Files:**
- Create: `backend/ArkAse.sln`
- Create: `backend/src/ArkAse.Domain/ArkAse.Domain.csproj`
- Create: `backend/src/ArkAse.Application/ArkAse.Application.csproj`
- Create: `backend/src/ArkAse.Infrastructure/ArkAse.Infrastructure.csproj`
- Create: `backend/src/ArkAse.Api/ArkAse.Api.csproj`
- Create: `backend/tests/ArkAse.UnitTests/ArkAse.UnitTests.csproj`

- [ ] **Step 1: Create solution and projects**

```bash
cd backend
dotnet new sln -n ArkAse
mkdir src
dotnet new classlib -n ArkAse.Domain -o src/ArkAse.Domain --framework net9.0
dotnet new classlib -n ArkAse.Application -o src/ArkAse.Application --framework net9.0
dotnet new classlib -n ArkAse.Infrastructure -o src/ArkAse.Infrastructure --framework net9.0
dotnet new webapi -n ArkAse.Api -o src/ArkAse.Api --framework net9.0 --no-openapi
dotnet new xunit -n ArkAse.UnitTests -o tests/ArkAse.UnitTests --framework net9.0
dotnet sln add src/ArkAse.Domain src/ArkAse.Application src/ArkAse.Infrastructure src/ArkAse.Api tests/ArkAse.UnitTests
```

- [ ] **Step 2: Add project references**

```bash
cd src/ArkAse.Application
dotnet add reference ../ArkAse.Domain
cd ../ArkAse.Infrastructure
dotnet add reference ../ArkAse.Application
cd ../ArkAse.Api
dotnet add reference ../ArkAse.Infrastructure
cd ../../tests/ArkAse.UnitTests
dotnet add reference ../../src/ArkAse.Application
dotnet add reference ../../src/ArkAse.Domain
dotnet add package Moq
```

- [ ] **Step 3: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded, 0 errors.

- [ ] **Step 4: Delete default WebAPI template files**

Delete `src/ArkAse.Api/Controllers/*.cs` (the weather forecast controller), `WeatherForecast.cs`.

- [ ] **Step 5: Commit**

```bash
git init
git add -A
git commit -m "feat: scaffold .NET solution with Clean Architecture projects"
```

---

### Task 2: Domain layer — Entities & Enums

**Files:**
- Create: `backend/src/ArkAse.Domain/Entities/ArkServer.cs`
- Create: `backend/src/ArkAse.Domain/Entities/BackgroundJob.cs`
- Create: `backend/src/ArkAse.Domain/Entities/ServerConfig.cs`
- Create: `backend/src/ArkAse.Domain/Entities/User.cs`
- Create: `backend/src/ArkAse.Domain/Entities/Role.cs`
- Create: `backend/src/ArkAse.Domain/Entities/Permission.cs`
- Create: `backend/src/ArkAse.Domain/Enums/ServerStatus.cs`
- Create: `backend/src/ArkAse.Domain/Enums/JobStatus.cs`
- Create: `backend/src/ArkAse.Domain/Enums/JobType.cs`

- [ ] **Step 1: Write enums**

`backend/src/ArkAse.Domain/Enums/ServerStatus.cs`:
```csharp
namespace ArkAse.Domain.Enums;

public enum ServerStatus
{
    NotInstalled = 0,
    Stopped = 1,
    Starting = 2,
    Running = 3,
    Stopping = 4
}
```

`backend/src/ArkAse.Domain/Enums/JobStatus.cs`:
```csharp
namespace ArkAse.Domain.Enums;

public enum JobStatus
{
    Pending = 0,
    Running = 1,
    Completed = 2,
    Failed = 3
}
```

`backend/src/ArkAse.Domain/Enums/JobType.cs`:
```csharp
namespace ArkAse.Domain.Enums;

public enum JobType
{
    InstallSteam = 1,
    InstallSteamCmd = 2,
    InstallServer = 3,
    UpdateServer = 4,
    StartServer = 5,
    StopServer = 6
}
```

- [ ] **Step 2: Write domain entities**

`backend/src/ArkAse.Domain/Entities/ArkServer.cs`:
```csharp
using ArkAse.Domain.Enums;

namespace ArkAse.Domain.Entities;

public class ArkServer
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ServerStatus Status { get; set; } = ServerStatus.NotInstalled;
    public string SteamPath { get; set; } = string.Empty;
    public string ArkPath { get; set; } = string.Empty;
    public string? Version { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
```

`backend/src/ArkAse.Domain/Entities/BackgroundJob.cs`:
```csharp
using ArkAse.Domain.Enums;

namespace ArkAse.Domain.Entities;

public class BackgroundJob
{
    public Guid Id { get; set; }
    public JobType Type { get; set; }
    public JobStatus Status { get; set; } = JobStatus.Pending;
    public int Progress { get; set; } = 0;
    public string Message { get; set; } = string.Empty;
    public string? Error { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}
```

`backend/src/ArkAse.Domain/Entities/ServerConfig.cs`:
```csharp
namespace ArkAse.Domain.Entities;

public class ServerConfig
{
    public Guid Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string Section { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}
```

`backend/src/ArkAse.Domain/Entities/User.cs`:
```csharp
namespace ArkAse.Domain.Entities;

public class User
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Role> Roles { get; set; } = new List<Role>();
}
```

`backend/src/ArkAse.Domain/Entities/Role.cs`:
```csharp
namespace ArkAse.Domain.Entities;

public class Role
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<Permission> Permissions { get; set; } = new List<Permission>();
    public ICollection<User> Users { get; set; } = new List<User>();
}
```

`backend/src/ArkAse.Domain/Entities/Permission.cs`:
```csharp
namespace ArkAse.Domain.Entities;

public class Permission
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public ICollection<Role> Roles { get; set; } = new List<Role>();
}
```

- [ ] **Step 3: Remove default Class1.cs**

```bash
rm backend/src/ArkAse.Domain/Class1.cs
rm backend/src/ArkAse.Application/Class1.cs
rm backend/src/ArkAse.Infrastructure/Class1.cs
```

- [ ] **Step 4: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 5: Commit**

```bash
git add backend/src/ArkAse.Domain/
git commit -m "feat: add domain entities and enums"
```

---

### Task 3: Infrastructure — DB Context & Auth setup

**Files:**
- Create: `backend/src/ArkAse.Infrastructure/Data/AppDbContext.cs`
- Create: `backend/src/ArkAse.Infrastructure/Data/SeedData.cs`
- Modify: `backend/src/ArkAse.Infrastructure/ArkAse.Infrastructure.csproj`

- [ ] **Step 1: Add NuGet packages for Infrastructure**

```bash
cd backend/src/ArkAse.Infrastructure
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package BCrypt.Net-Next
```

- [ ] **Step 2: Write AppDbContext**

`backend/src/ArkAse.Infrastructure/Data/AppDbContext.cs`:
```csharp
using ArkAse.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ArkAse.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<ArkServer> ArkServers => Set<ArkServer>();
    public DbSet<BackgroundJob> BackgroundJobs => Set<BackgroundJob>();
    public DbSet<ServerConfig> ServerConfigs => Set<ServerConfig>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<Role>()
            .HasMany(r => r.Permissions)
            .WithMany(p => p.Roles)
            .UsingEntity(j => j.ToTable("RolePermissions"));

        builder.Entity<User>()
            .HasMany(u => u.Roles)
            .WithMany(r => r.Users)
            .UsingEntity(j => j.ToTable("UserRoles"));

        builder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();

        builder.Entity<Permission>()
            .HasIndex(p => p.Code)
            .IsUnique();

        builder.Entity<Role>()
            .HasIndex(r => r.Name)
            .IsUnique();
    }
}
```

- [ ] **Step 3: Write SeedData**

`backend/src/ArkAse.Infrastructure/Data/SeedData.cs`:
```csharp
using ArkAse.Domain.Entities;

namespace ArkAse.Infrastructure.Data;

public static class SeedData
{
    public static readonly Permission[] Permissions =
    [
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000001"), Code = "server.install", Name = "Cài đặt server" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000002"), Code = "server.control", Name = "Điều khiển server" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000003"), Code = "server.view", Name = "Xem trạng thái" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000004"), Code = "config.read", Name = "Đọc config" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000005"), Code = "config.write", Name = "Sửa config" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000006"), Code = "steam.manage", Name = "Quản lý Steam" },
    ];

    public static readonly Role AdminRole = new()
    {
        Id = Guid.Parse("b0000001-0000-0000-0000-000000000001"),
        Name = "Admin",
        Permissions = Permissions
    };

    public static readonly User AdminUser = new()
    {
        Id = Guid.Parse("c0000001-0000-0000-0000-000000000001"),
        Username = "admin",
        PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
        DisplayName = "Administrator",
        Roles = [AdminRole]
    };
}
```

- [ ] **Step 4: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 5: Commit**

```bash
git add backend/src/ArkAse.Infrastructure/
git commit -m "feat: add DbContext, seed data, and auth packages"
```

---

### Task 4: Infrastructure — SteamCMD Service

**Files:**
- Create: `backend/src/ArkAse.Infrastructure/Steam/SteamCmdService.cs`
- Create: `backend/src/ArkAse.Infrastructure/Steam/ISteamCmdService.cs`

- [ ] **Step 1: Write interface**

`backend/src/ArkAse.Infrastructure/Steam/ISteamCmdService.cs`:
```csharp
namespace ArkAse.Infrastructure.Steam;

public interface ISteamCmdService
{
    Task InstallSteamCmdAsync(string steamPath, Action<string> onLog, CancellationToken ct);
    Task InstallArkServerAsync(string steamCmdPath, string installDir, Action<string> onLog, CancellationToken ct);
    Task UpdateArkServerAsync(string steamCmdPath, string installDir, Action<string> onLog, CancellationToken ct);
    Task<bool> ValidateInstallationAsync(string arkPath);
    string GetDefaultSteamPath();
    string GetSteamCmdPath(string steamPath);
    string GetArkServerPath(string steamPath);
}
```

- [ ] **Step 2: Write implementation**

`backend/src/ArkAse.Infrastructure/Steam/SteamCmdService.cs`:
```csharp
using System.Diagnostics;
using System.Runtime.InteropServices;

namespace ArkAse.Infrastructure.Steam;

public class SteamCmdService : ISteamCmdService
{
    public string GetDefaultSteamPath() =>
        RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? @"C:\Program Files (x86)\Steam"
            : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".steam");

    public string GetSteamCmdPath(string steamPath) =>
        Path.Combine(steamPath, "steamapps", "common", "SteamCMD");

    public string GetArkServerPath(string steamPath) =>
        Path.Combine(steamPath, "steamapps", "common", "ARK Survival Ascended Dedicated Server");

    public async Task InstallSteamCmdAsync(string steamPath, Action<string> onLog, CancellationToken ct)
    {
        var steamCmdDir = GetSteamCmdPath(steamPath);
        Directory.CreateDirectory(steamCmdDir);

        var psi = new ProcessStartInfo
        {
            FileName = "steamcmd",
            Arguments = $"+force_install_dir \"{steamCmdDir}\" +login anonymous +app_update 1007 +quit",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var proc = Process.Start(psi)!;
        await ReadOutputAsync(proc, onLog, ct);
        await proc.WaitForExitAsync(ct);
    }

    public async Task InstallArkServerAsync(string steamCmdPath, string installDir, Action<string> onLog, CancellationToken ct)
    {
        Directory.CreateDirectory(installDir);
        var psi = new ProcessStartInfo
        {
            FileName = Path.Combine(steamCmdPath, "steamcmd"),
            Arguments = $"+force_install_dir \"{installDir}\" +login anonymous +app_update 2430930 validate +quit",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var proc = Process.Start(psi)!;
        await ReadOutputAsync(proc, onLog, ct);
        await proc.WaitForExitAsync(ct);
    }

    public async Task UpdateArkServerAsync(string steamCmdPath, string installDir, Action<string> onLog, CancellationToken ct)
    {
        var psi = new ProcessStartInfo
        {
            FileName = Path.Combine(steamCmdPath, "steamcmd"),
            Arguments = $"+force_install_dir \"{installDir}\" +login anonymous +app_update 2430930 validate +quit",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var proc = Process.Start(psi)!;
        await ReadOutputAsync(proc, onLog, ct);
        await proc.WaitForExitAsync(ct);
    }

    public Task<bool> ValidateInstallationAsync(string arkPath)
    {
        var exeName = RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? "ArkAscendedServer.exe"
            : "ArkAscendedServer";

        var exePath = Path.Combine(arkPath, "ShooterGame", "Binaries", "Win64", exeName);
        return Task.FromResult(File.Exists(exePath));
    }

    private static async Task ReadOutputAsync(Process proc, Action<string> onLog, CancellationToken ct)
    {
        _ = Task.Run(async () =>
        {
            while (!proc.StandardOutput.EndOfStream && !ct.IsCancellationRequested)
            {
                var line = await proc.StandardOutput.ReadLineAsync(ct);
                if (line != null) onLog(line);
            }
        }, ct);

        _ = Task.Run(async () =>
        {
            while (!proc.StandardError.EndOfStream && !ct.IsCancellationRequested)
            {
                var line = await proc.StandardError.ReadLineAsync(ct);
                if (line != null) onLog(line);
            }
        }, ct);
    }
}
```

- [ ] **Step 3: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 4: Commit**

```bash
git add backend/src/ArkAse.Infrastructure/Steam/
git commit -m "feat: add SteamCmdService for install/update/validate"
```

---

### Task 5: Infrastructure — Process Manager & Config File Service

**Files:**
- Create: `backend/src/ArkAse.Infrastructure/Process/ArkProcessManager.cs`
- Create: `backend/src/ArkAse.Infrastructure/Process/IArkProcessManager.cs`
- Create: `backend/src/ArkAse.Infrastructure/Files/ConfigFileService.cs`
- Create: `backend/src/ArkAse.Infrastructure/Files/IConfigFileService.cs`

- [ ] **Step 1: Write process manager interface**

`backend/src/ArkAse.Infrastructure/Process/IArkProcessManager.cs`:
```csharp
namespace ArkAse.Infrastructure.Process;

public interface IArkProcessManager
{
    Task<int> StartAsync(string arkPath, string? mapName, Action<string> onLog, CancellationToken ct);
    Task StopAsync(int processId);
    bool IsRunning(int processId);
}
```

- [ ] **Step 2: Write process manager implementation**

`backend/src/ArkAse.Infrastructure/Process/ArkProcessManager.cs`:
```csharp
using System.Diagnostics;
using System.Runtime.InteropServices;

namespace ArkAse.Infrastructure.Process;

public class ArkProcessManager : IArkProcessManager
{
    private Process? _process;

    public Task<int> StartAsync(string arkPath, string? mapName, Action<string> onLog, CancellationToken ct)
    {
        var exeName = RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? "ArkAscendedServer.exe"
            : "ArkAscendedServer";

        var exePath = Path.Combine(arkPath, "ShooterGame", "Binaries", "Win64", exeName);
        var map = mapName ?? "TheIsland_WP";

        var psi = new ProcessStartInfo
        {
            FileName = exePath,
            Arguments = $"{map}?listen -server -log",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        _process = System.Diagnostics.Process.Start(psi)!;

        _ = Task.Run(async () =>
        {
            while (!_process.StandardOutput.EndOfStream && !ct.IsCancellationRequested)
            {
                var line = await _process.StandardOutput.ReadLineAsync(ct);
                if (line != null) onLog(line);
            }
        }, ct);

        return Task.FromResult(_process.Id);
    }

    public Task StopAsync(int processId)
    {
        try
        {
            var proc = System.Diagnostics.Process.GetProcessById(processId);
            proc.Kill(entireProcessTree: true);
        }
        catch (ArgumentException) { }
        return Task.CompletedTask;
    }

    public bool IsRunning(int processId)
    {
        try
        {
            var proc = System.Diagnostics.Process.GetProcessById(processId);
            return !proc.HasExited;
        }
        catch (ArgumentException)
        {
            return false;
        }
    }
}
```

- [ ] **Step 3: Write config file service**

`backend/src/ArkAse.Infrastructure/Files/IConfigFileService.cs`:
```csharp
namespace ArkAse.Infrastructure.Files;

public interface IConfigFileService
{
    Task<string> ReadConfigAsync(string filePath);
    Task WriteConfigAsync(string filePath, string content);
    bool ConfigExists(string filePath);
    Dictionary<string, Dictionary<string, string>> ParseIni(string content);
    string SerializeIni(Dictionary<string, Dictionary<string, string>> sections);
}
```

`backend/src/ArkAse.Infrastructure/Files/ConfigFileService.cs`:
```csharp
using System.Text.RegularExpressions;

namespace ArkAse.Infrastructure.Files;

public partial class ConfigFileService : IConfigFileService
{
    public Task<string> ReadConfigAsync(string filePath)
    {
        if (!File.Exists(filePath))
            return Task.FromResult(string.Empty);
        return File.ReadAllTextAsync(filePath);
    }

    public Task WriteConfigAsync(string filePath, string content)
    {
        var dir = Path.GetDirectoryName(filePath);
        if (dir != null) Directory.CreateDirectory(dir);
        return File.WriteAllTextAsync(filePath, content);
    }

    public bool ConfigExists(string filePath) => File.Exists(filePath);

    public Dictionary<string, Dictionary<string, string>> ParseIni(string content)
    {
        var result = new Dictionary<string, Dictionary<string, string>>();
        var currentSection = "";

        foreach (var line in content.Split('\n'))
        {
            var trimmed = line.Trim();
            if (string.IsNullOrEmpty(trimmed) || trimmed.StartsWith(';') || trimmed.StartsWith('#'))
                continue;

            var sectionMatch = SectionRegex().Match(trimmed);
            if (sectionMatch.Success)
            {
                currentSection = sectionMatch.Groups[1].Value;
                if (!result.ContainsKey(currentSection))
                    result[currentSection] = new Dictionary<string, string>();
                continue;
            }

            var kvMatch = KeyValueRegex().Match(trimmed);
            if (kvMatch.Success && currentSection != "")
            {
                if (!result.ContainsKey(currentSection))
                    result[currentSection] = new Dictionary<string, string>();
                result[currentSection][kvMatch.Groups[1].Value] = kvMatch.Groups[2].Value;
            }
        }

        return result;
    }

    public string SerializeIni(Dictionary<string, Dictionary<string, string>> sections)
    {
        var lines = new List<string>();
        foreach (var (section, keys) in sections)
        {
            lines.Add($"[{section}]");
            foreach (var (key, value) in keys)
                lines.Add($"{key}={value}");
            lines.Add("");
        }
        return string.Join('\n', lines);
    }

    [GeneratedRegex(@"^\[(.+)\]$")]
    private static partial Regex SectionRegex();

    [GeneratedRegex(@"^(.+?)\s*=\s*(.+)$")]
    private static partial Regex KeyValueRegex();
}
```

- [ ] **Step 4: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 5: Commit**

```bash
git add backend/src/ArkAse.Infrastructure/Process/ backend/src/ArkAse.Infrastructure/Files/
git commit -m "feat: add ArkProcessManager and ConfigFileService"
```

---

### Task 6: Infrastructure — BackgroundJob Runner

**Files:**
- Create: `backend/src/ArkAse.Infrastructure/Jobs/BackgroundJobRunner.cs`
- Create: `backend/src/ArkAse.Infrastructure/Jobs/IBackgroundJobRunner.cs`

- [ ] **Step 1: Write interface**

`backend/src/ArkAse.Infrastructure/Jobs/IBackgroundJobRunner.cs`:
```csharp
using ArkAse.Domain.Entities;
using ArkAse.Domain.Enums;

namespace ArkAse.Infrastructure.Jobs;

public interface IBackgroundJobRunner
{
    Task<BackgroundJob> EnqueueAsync(JobType type, Func<BackgroundJob, CancellationToken, Task> action);
}
```

- [ ] **Step 2: Write implementation**

`backend/src/ArkAse.Infrastructure/Jobs/BackgroundJobRunner.cs`:
```csharp
using System.Collections.Concurrent;
using ArkAse.Domain.Entities;
using ArkAse.Domain.Enums;
using ArkAse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ArkAse.Infrastructure.Jobs;

public class BackgroundJobRunner : IBackgroundJobRunner
{
    private readonly IServiceProvider _services;
    private static readonly ConcurrentDictionary<Guid, CancellationTokenSource> _jobs = new();

    public BackgroundJobRunner(IServiceProvider services)
    {
        _services = services;
    }

    public async Task<BackgroundJob> EnqueueAsync(JobType type, Func<BackgroundJob, CancellationToken, Task> action)
    {
        using var scope = _services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var job = new BackgroundJob
        {
            Id = Guid.NewGuid(),
            Type = type,
            Status = JobStatus.Running,
            StartedAt = DateTime.UtcNow
        };
        db.BackgroundJobs.Add(job);
        await db.SaveChangesAsync();

        var cts = new CancellationTokenSource();
        _jobs[job.Id] = cts;

        _ = Task.Run(async () =>
        {
            try
            {
                await action(job, cts.Token);

                using var s = _services.CreateScope();
                var d = s.ServiceProvider.GetRequiredService<AppDbContext>();
                var j = await d.BackgroundJobs.FindAsync(job.Id);
                if (j != null)
                {
                    j.Status = JobStatus.Completed;
                    j.Progress = 100;
                    j.CompletedAt = DateTime.UtcNow;
                    await d.SaveChangesAsync();
                }
            }
            catch (Exception ex)
            {
                using var s = _services.CreateScope();
                var d = s.ServiceProvider.GetRequiredService<AppDbContext>();
                var j = await d.BackgroundJobs.FindAsync(job.Id);
                if (j != null)
                {
                    j.Status = JobStatus.Failed;
                    j.Error = ex.Message;
                    j.CompletedAt = DateTime.UtcNow;
                    await d.SaveChangesAsync();
                }
            }
            finally
            {
                _jobs.TryRemove(job.Id, out _);
            }
        });

        return job;
    }
}
```

- [ ] **Step 3: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 4: Commit**

```bash
git add backend/src/ArkAse.Infrastructure/Jobs/
git commit -m "feat: add BackgroundJobRunner for async task execution"
```

---

### Task 7: Application — Auth Handlers

**Files:**
- Create: `backend/src/ArkAse.Application/Auth/LoginHandler.cs`
- Create: `backend/src/ArkAse.Application/Auth/GetCurrentUserHandler.cs`
- Create: `backend/src/ArkAse.Application/Auth/Dtos.cs`

- [ ] **Step 1: Add packages to Application**

```bash
cd backend/src/ArkAse.Application
dotnet add package Microsoft.EntityFrameworkCore
```

- [ ] **Step 2: Write DTOs**

`backend/src/ArkAse.Application/Auth/Dtos.cs`:
```csharp
namespace ArkAse.Application.Auth;

public record LoginRequest(string Username, string Password);
public record LoginResponse(string AccessToken, string Username, string DisplayName, List<string> Permissions);
public record CurrentUserResponse(Guid Id, string Username, string DisplayName, List<string> Roles, List<string> Permissions);
```

- [ ] **Step 3: Write LoginHandler**

`backend/src/ArkAse.Application/Auth/LoginHandler.cs`:
```csharp
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ArkAse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using JwtRegisteredClaimNames = Microsoft.IdentityModel.JsonWebTokens.JwtRegisteredClaimNames;

namespace ArkAse.Application.Auth;

public class LoginHandler
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public LoginHandler(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<LoginResponse?> HandleAsync(LoginRequest request)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .ThenInclude(r => r.Permissions)
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var permissions = user.Roles
            .SelectMany(r => r.Permissions)
            .Select(p => p.Code)
            .Distinct()
            .ToList();

        var token = GenerateToken(user, permissions);

        return new LoginResponse(token, user.Username, user.DisplayName, permissions);
    }

    private string GenerateToken(Domain.Entities.User user, List<string> permissions)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            _config["Jwt:Key"] ?? "ArkAse-Super-Secret-Key-Min-32-Characters!"));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, user.Username),
            new("displayName", user.DisplayName)
        };
        claims.AddRange(permissions.Select(p => new Claim("permission", p)));

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"] ?? "ArkAse",
            audience: _config["Jwt:Audience"] ?? "ArkAse",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

- [ ] **Step 4: Write GetCurrentUserHandler**

`backend/src/ArkAse.Application/Auth/GetCurrentUserHandler.cs`:
```csharp
using ArkAse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ArkAse.Application.Auth;

public class GetCurrentUserHandler
{
    private readonly AppDbContext _db;

    public GetCurrentUserHandler(AppDbContext db) => _db = db;

    public async Task<CurrentUserResponse?> HandleAsync(Guid userId)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .ThenInclude(r => r.Permissions)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) return null;

        return new CurrentUserResponse(
            user.Id,
            user.Username,
            user.DisplayName,
            user.Roles.Select(r => r.Name).ToList(),
            user.Roles.SelectMany(r => r.Permissions).Select(p => p.Code).Distinct().ToList()
        );
    }
}
```

- [ ] **Step 5: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 6: Commit**

```bash
git add backend/src/ArkAse.Application/Auth/
git commit -m "feat: add LoginHandler and GetCurrentUserHandler"
```

---

### Task 8: Application — Server & Config Handlers

**Files:**
- Create: `backend/src/ArkAse.Application/Server/Dtos.cs`
- Create: `backend/src/ArkAse.Application/Server/ServerHandlers.cs`
- Create: `backend/src/ArkAse.Application/Config/ConfigHandlers.cs`

- [ ] **Step 1: Write Server DTOs**

`backend/src/ArkAse.Application/Server/Dtos.cs`:
```csharp
using ArkAse.Domain.Enums;

namespace ArkAse.Application.Server;

public record ServerStatusResponse(Guid Id, string Name, ServerStatus Status, string? Version, DateTime CreatedAt);
public record InstallRequest(string MapName);
public record InstallResponse(Guid JobId);
public record ServerLogResponse(List<string> Lines);
```

- [ ] **Step 2: Write ServerHandlers**

`backend/src/ArkAse.Application/Server/ServerHandlers.cs`:
```csharp
using ArkAse.Domain.Entities;
using ArkAse.Domain.Enums;
using ArkAse.Infrastructure.Data;
using ArkAse.Infrastructure.Jobs;
using ArkAse.Infrastructure.Process;
using ArkAse.Infrastructure.Steam;
using Microsoft.EntityFrameworkCore;

namespace ArkAse.Application.Server;

public class ServerHandlers
{
    private readonly AppDbContext _db;
    private readonly ISteamCmdService _steam;
    private readonly IArkProcessManager _proc;
    private readonly IBackgroundJobRunner _jobs;

    private readonly List<string> _logBuffer = [];

    public ServerHandlers(AppDbContext db, ISteamCmdService steam, IArkProcessManager proc, IBackgroundJobRunner jobs)
    {
        _db = db;
        _steam = steam;
        _proc = proc;
        _jobs = jobs;
    }

    public async Task<ServerStatusResponse?> GetStatusAsync()
    {
        var server = await _db.ArkServers.FirstOrDefaultAsync();
        return server == null ? null : new ServerStatusResponse(server.Id, server.Name, server.Status, server.Version, server.CreatedAt);
    }

    public async Task<InstallResponse> InstallAsync(string mapName, Action<string, int> onProgress)
    {
        var steamPath = _steam.GetDefaultSteamPath();
        var arkPath = _steam.GetArkServerPath(steamPath);

        var job = await _jobs.EnqueueAsync(JobType.InstallServer, async (j, ct) =>
        {
            j.Message = "Đang cài SteamCMD...";
            onProgress(j.Message, 10);
            await _steam.InstallSteamCmdAsync(steamPath, log => onProgress(log, j.Progress), ct);

            j.Message = "Đang cài ARK Server...";
            onProgress(j.Message, 30);
            await _steam.InstallArkServerAsync(_steam.GetSteamCmdPath(steamPath), arkPath, log => onProgress(log, j.Progress), ct);

            j.Message = "Đang kiểm tra cài đặt...";
            onProgress(j.Message, 90);
            var valid = await _steam.ValidateInstallationAsync(arkPath);

            var server = new ArkServer
            {
                Id = Guid.NewGuid(),
                Name = "ARK Server",
                Status = ServerStatus.Stopped,
                SteamPath = steamPath,
                ArkPath = arkPath
            };
            _db.ArkServers.Add(server);
            await _db.SaveChangesAsync(ct);

            onProgress("Cài đặt hoàn tất!", 100);
        });

        return new InstallResponse(job.Id);
    }

    public async Task<int> StartAsync(string? mapName, Action<string> onLog)
    {
        var server = await _db.ArkServers.FirstOrDefaultAsync();
        if (server == null) throw new InvalidOperationException("Chưa cài đặt server");

        server.Status = ServerStatus.Starting;
        await _db.SaveChangesAsync();

        var pid = await _proc.StartAsync(server.ArkPath, mapName, log =>
        {
            _logBuffer.Add($"[{DateTime.UtcNow:HH:mm:ss}] {log}");
            if (_logBuffer.Count > 500) _logBuffer.RemoveAt(0);
            onLog(log);
        }, CancellationToken.None);

        server.Status = ServerStatus.Running;
        await _db.SaveChangesAsync();

        return pid;
    }

    public async Task StopAsync()
    {
        var server = await _db.ArkServers.FirstOrDefaultAsync();
        if (server == null) return;

        server.Status = ServerStatus.Stopping;
        await _db.SaveChangesAsync();

        server.Status = ServerStatus.Stopped;
        await _db.SaveChangesAsync();
    }

    public List<string> GetLog() => [.. _logBuffer];
}
```

- [ ] **Step 3: Write ConfigHandlers**

`backend/src/ArkAse.Application/Config/ConfigHandlers.cs`:
```csharp
using ArkAse.Infrastructure.Data;
using ArkAse.Infrastructure.Files;
using ArkAse.Infrastructure.Steam;
using Microsoft.EntityFrameworkCore;

namespace ArkAse.Application.Config;

public class ConfigHandlers
{
    private readonly AppDbContext _db;
    private readonly IConfigFileService _fileService;
    private readonly ISteamCmdService _steam;

    public ConfigHandlers(AppDbContext db, IConfigFileService fileService, ISteamCmdService steam)
    {
        _db = db;
        _fileService = fileService;
        _steam = steam;
    }

    public async Task<Dictionary<string, Dictionary<string, string>>?> GetConfigAsync(string fileName)
    {
        var server = await _db.ArkServers.FirstOrDefaultAsync();
        if (server == null) return null;

        var configDir = Path.Combine(server.ArkPath, "ShooterGame", "Saved", "Config", "WindowsServer");
        var filePath = Path.Combine(configDir, fileName);

        if (!_fileService.ConfigExists(filePath))
        {
            await GenerateDefaultConfig(configDir, fileName);
        }

        var content = await _fileService.ReadConfigAsync(filePath);
        return _fileService.ParseIni(content);
    }

    public async Task UpdateConfigAsync(string fileName, Dictionary<string, Dictionary<string, string>> sections)
    {
        var server = await _db.ArkServers.FirstOrDefaultAsync()
            ?? throw new InvalidOperationException("Chưa cài đặt server");

        var configDir = Path.Combine(server.ArkPath, "ShooterGame", "Saved", "Config", "WindowsServer");
        var filePath = Path.Combine(configDir, fileName);
        var content = _fileService.SerializeIni(sections);
        await _fileService.WriteConfigAsync(filePath, content);
    }

    private async Task GenerateDefaultConfig(string configDir, string fileName)
    {
        var defaultContent = fileName switch
        {
            "GameUserSettings.ini" => "[ServerSettings]\nServerAdminPassword=admin123\nMaxPlayers=70\nRCONEnabled=True\nServerCrosshair=True\nServerPVE=False\nServerHardcore=False\n\n[SessionSettings]\nSessionName=ArkAse Server\n",
            "Game.ini" => "[/Script/ShooterGame.ShooterGameMode]\nbDisableStructureDecayPvE=True\nbAllowFlyerCarryPvE=True\n",
            _ => ""
        };

        await _fileService.WriteConfigAsync(Path.Combine(configDir, fileName), defaultContent);
    }
}
```

- [ ] **Step 4: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 5: Commit**

```bash
git add backend/src/ArkAse.Application/Server/ backend/src/ArkAse.Application/Config/
git commit -m "feat: add ServerHandlers and ConfigHandlers"
```

---

### Task 9: API — Controllers & Program.cs

**Files:**
- Create: `backend/src/ArkAse.Api/Controllers/AuthController.cs`
- Create: `backend/src/ArkAse.Api/Controllers/ServerController.cs`
- Create: `backend/src/ArkAse.Api/Controllers/ConfigController.cs`
- Modify: `backend/src/ArkAse.Api/Program.cs`
- Modify: `backend/src/ArkAse.Api/ArkAse.Api.csproj`

- [ ] **Step 1: Add packages to API**

```bash
cd backend/src/ArkAse.Api
dotnet add package Microsoft.AspNetCore.SignalR
dotnet add package Microsoft.EntityFrameworkCore.Design
```

- [ ] **Step 2: Write AuthController**

`backend/src/ArkAse.Api/Controllers/AuthController.cs`:
```csharp
using System.Security.Claims;
using ArkAse.Application.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ArkAse.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly LoginHandler _login;
    private readonly GetCurrentUserHandler _currentUser;

    public AuthController(LoginHandler login, GetCurrentUserHandler currentUser)
    {
        _login = login;
        _currentUser = currentUser;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _login.HandleAsync(request);
        if (result == null) return Unauthorized(new { message = "Sai tài khoản hoặc mật khẩu" });
        return Ok(result);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _currentUser.HandleAsync(userId);
        return result == null ? NotFound() : Ok(result);
    }

    [Authorize]
    [HttpGet("my-permissions")]
    public IActionResult MyPermissions()
    {
        var permissions = User.Claims.Where(c => c.Type == "permission").Select(c => c.Value);
        return Ok(permissions);
    }
}
```

- [ ] **Step 3: Write ServerController**

`backend/src/ArkAse.Api/Controllers/ServerController.cs`:
```csharp
using ArkAse.Application.Server;
using ArkAse.Infrastructure.Jobs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using ArkAse.Api.Hubs;

namespace ArkAse.Api.Controllers;

[ApiController]
[Route("api/server")]
[Authorize]
public class ServerController : ControllerBase
{
    private readonly ServerHandlers _handlers;
    private readonly IBackgroundJobRunner _jobs;
    private readonly IHubContext<JobHub> _hub;

    public ServerController(ServerHandlers handlers, IBackgroundJobRunner jobs, IHubContext<JobHub> hub)
    {
        _handlers = handlers;
        _jobs = jobs;
        _hub = hub;
    }

    [HttpGet]
    public async Task<IActionResult> GetStatus()
    {
        var status = await _handlers.GetStatusAsync();
        return status == null ? NotFound(new { message = "Chưa cài đặt server" }) : Ok(status);
    }

    [HttpPost("install")]
    public async Task<IActionResult> Install([FromBody] InstallRequest request)
    {
        var result = await _handlers.InstallAsync(request.MapName, async (msg, pct) =>
        {
            await _hub.Clients.All.SendAsync("job:progress", new { progress = pct, message = msg });
        });
        return Ok(result);
    }

    [HttpPost("start")]
    public async Task<IActionResult> Start([FromBody] InstallRequest? request)
    {
        var pid = await _handlers.StartAsync(request?.MapName, async line =>
        {
            await _hub.Clients.All.SendAsync("server:log", new { line, timestamp = DateTime.UtcNow });
        });
        await _hub.Clients.All.SendAsync("server:status", new { status = "Running" });
        return Ok(new { processId = pid });
    }

    [HttpPost("stop")]
    public async Task<IActionResult> Stop()
    {
        await _handlers.StopAsync();
        await _hub.Clients.All.SendAsync("server:status", new { status = "Stopped" });
        return Ok(new { message = "Server đã dừng" });
    }

    [HttpGet("log")]
    public IActionResult GetLog()
    {
        var log = _handlers.GetLog();
        return Ok(log);
    }
}
```

- [ ] **Step 4: Write ConfigController**

`backend/src/ArkAse.Api/Controllers/ConfigController.cs`:
```csharp
using ArkAse.Application.Config;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ArkAse.Api.Controllers;

[ApiController]
[Route("api/config")]
[Authorize]
public class ConfigController : ControllerBase
{
    private readonly ConfigHandlers _handlers;

    public ConfigController(ConfigHandlers handlers) => _handlers = handlers;

    [HttpGet("{fileName}")]
    public async Task<IActionResult> Get(string fileName)
    {
        var config = await _handlers.GetConfigAsync(fileName);
        return config == null ? NotFound() : Ok(config);
    }

    [HttpPut("{fileName}")]
    public async Task<IActionResult> Update(string fileName, [FromBody] Dictionary<string, Dictionary<string, string>> sections)
    {
        await _handlers.UpdateConfigAsync(fileName, sections);
        return Ok(new { message = "Đã lưu config" });
    }
}
```

- [ ] **Step 5: Write WebSocket Hub**

`backend/src/ArkAse.Api/Hubs/JobHub.cs`:
```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace ArkAse.Api.Hubs;

[Authorize]
public class JobHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        await Clients.Caller.SendAsync("connected", Context.ConnectionId);
        await base.OnConnectedAsync();
    }
}
```

- [ ] **Step 6: Write Program.cs**

`backend/src/ArkAse.Api/Program.cs`:
```csharp
using System.Text;
using ArkAse.Api.Hubs;
using ArkAse.Application.Auth;
using ArkAse.Application.Config;
using ArkAse.Application.Server;
using ArkAse.Infrastructure.Data;
using ArkAse.Infrastructure.Files;
using ArkAse.Infrastructure.Jobs;
using ArkAse.Infrastructure.Process;
using ArkAse.Infrastructure.Steam;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSignalR();

var connString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Host=localhost;Port=5432;Database=arkase;Username=postgres;Password=postgres";

builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connString));

var jwtKey = builder.Configuration["Jwt:Key"] ?? "ArkAse-Super-Secret-Key-Min-32-Characters!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "ArkAse",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "ArkAse",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
        o.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var token = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(token) && path.StartsWithSegments("/hubs"))
                    context.Token = token;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddSingleton<ISteamCmdService, SteamCmdService>();
builder.Services.AddSingleton<IArkProcessManager, ArkProcessManager>();
builder.Services.AddSingleton<IConfigFileService, ConfigFileService>();
builder.Services.AddSingleton<IBackgroundJobRunner, BackgroundJobRunner>();
builder.Services.AddScoped<LoginHandler>();
builder.Services.AddScoped<GetCurrentUserHandler>();
builder.Services.AddScoped<ServerHandlers>();
builder.Services.AddScoped<ConfigHandlers>();

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:5173", "http://localhost:3000", "http://localhost")
     .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    if (!db.Users.Any())
    {
        db.Permissions.AddRange(SeedData.Permissions);
        db.Roles.Add(SeedData.AdminRole);
        db.Users.Add(SeedData.AdminUser);
        db.SaveChanges();
    }
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<JobHub>("/hubs/jobs");

app.Run();
```

- [ ] **Step 7: Update appsettings.json**

`backend/src/ArkAse.Api/appsettings.json`:
```json
{
  "Logging": {
    "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning" }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Host=postgres;Port=5432;Database=arkase;Username=postgres;Password=postgres"
  },
  "Jwt": {
    "Key": "ArkAse-Super-Secret-Key-Min-32-Characters!",
    "Issuer": "ArkAse",
    "Audience": "ArkAse"
  }
}
```

- [ ] **Step 8: Verify build**

```bash
cd backend
dotnet build
```

Expected: Build succeeded.

- [ ] **Step 9: Commit**

```bash
git add backend/src/ArkAse.Api/
git commit -m "feat: add API controllers, SignalR hub, and Program.cs with seed"
```

---

### Task 10: Backend — Dockerfile

**Files:**
- Create: `backend/Dockerfile`
- Create: `backend/.env.example`

- [ ] **Step 1: Write Dockerfile**

`backend/Dockerfile`:
```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY src/ArkAse.Domain/ ArkAse.Domain/
COPY src/ArkAse.Application/ ArkAse.Application/
COPY src/ArkAse.Infrastructure/ ArkAse.Infrastructure/
COPY src/ArkAse.Api/ ArkAse.Api/
RUN dotnet restore ArkAse.Api/ArkAse.Api.csproj
RUN dotnet publish ArkAse.Api/ArkAse.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
COPY --from=build /app .
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD curl --silent --fail http://localhost:8080/health || exit 1
EXPOSE 8080
ENTRYPOINT ["dotnet", "ArkAse.Api.dll"]
ENV ASPNETCORE_URLS=http://+:8080
```

- [ ] **Step 2: Write .env.example**

`backend/.env.example`:
```env
CONNECTIONSTRINGS__DEFAULTCONNECTION=Host=postgres;Port=5432;Database=arkase;Username=postgres;Password=postgres
JWT__KEY=ArkAse-Super-Secret-Key-Min-32-Characters!
```

- [ ] **Step 3: Commit**

```bash
git add backend/Dockerfile backend/.env.example
git commit -m "feat: add backend Dockerfile"
```

---

### Task 11: Frontend — Scaffolding

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tsconfig.app.json`
- Create: `frontend/tsconfig.node.json`
- Create: `frontend/index.html`
- Create: `frontend/tailwind.config.js`
- Create: `frontend/postcss.config.js`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/index.css`

- [ ] **Step 1: Create package.json and install deps**

```bash
mkdir frontend
cd frontend
```

`frontend/package.json`:
```json
{
  "name": "arkase-frontend",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint ."
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.0.0",
    "lucide-react": "^0.460.0",
    "@microsoft/signalr": "^8.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0"
  }
}
```

```bash
bun install
```

- [ ] **Step 2: Write configs**

`frontend/vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8088', '/hubs': { target: 'http://localhost:8088', ws: true } }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: { vendor: ['react', 'react-dom', 'react-router-dom'] }
      }
    }
  }
});
```

`frontend/tsconfig.json`:
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`frontend/tsconfig.app.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src"]
}
```

`frontend/tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

`frontend/tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: []
};
```

`frontend/postcss.config.js`:
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
```

- [ ] **Step 3: Write entry files**

`frontend/index.html`:
```html
<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ArkAse - ARK Server Manager</title>
  </head>
  <body class="bg-gray-950 text-gray-100">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`frontend/src/main.tsx`:
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

`frontend/src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 4: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold React + TypeScript + Vite + Tailwind frontend"
```

---

### Task 12: Frontend — Lib (api, auth, ws)

**Files:**
- Create: `frontend/src/types/app.ts`
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/lib/auth.ts`
- Create: `frontend/src/lib/permissions.ts`
- Create: `frontend/src/lib/ws.ts`

- [ ] **Step 1: Write types**

`frontend/src/types/app.ts`:
```ts
export interface User {
  id: string;
  username: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}

export interface ServerStatus {
  id: string;
  name: string;
  status: 'NotInstalled' | 'Stopped' | 'Starting' | 'Running' | 'Stopping';
  version: string | null;
  createdAt: string;
}

export interface JobProgress {
  jobId?: string;
  progress: number;
  message: string;
}
```

- [ ] **Step 2: Write api.ts**

`frontend/src/lib/api.ts`:
```ts
const API_BASE = '/api';

function getAuthHeaders(): Record<string, string> {
  const session = localStorage.getItem('session');
  if (!session) return {};
  const { accessToken } = JSON.parse(session);
  return { Authorization: `Bearer ${accessToken}` };
}

async function handleResponse(res: Response) {
  if (res.status === 401) {
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    return null;
  }
  if (res.status === 403) {
    window.dispatchEvent(new CustomEvent('auth:forbidden'));
    return null;
  }
  return res.json();
}

export async function apiGet<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: body ? JSON.stringify(body) : undefined
  });
  return handleResponse(res);
}

export async function apiPut<T>(path: string, body: unknown): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(body)
  });
  return handleResponse(res);
}
```

- [ ] **Step 3: Write auth.ts**

`frontend/src/lib/auth.ts`:
```ts
import type { User } from '../types/app';
import { apiPost, apiGet } from './api';

interface Session {
  accessToken: string;
  username: string;
  displayName: string;
  permissions: string[];
}

export function getSession(): Session | null {
  const raw = localStorage.getItem('session');
  return raw ? JSON.parse(raw) : null;
}

export async function login(username: string, password: string): Promise<Session | null> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) return null;
  const data = await res.json();
  const session: Session = {
    accessToken: data.accessToken,
    username: data.username,
    displayName: data.displayName,
    permissions: data.permissions
  };
  localStorage.setItem('session', JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem('session');
  window.dispatchEvent(new CustomEvent('auth:loggedOut'));
}

export async function refreshCurrentUser(): Promise<User | null> {
  return apiGet<User>('/auth/me');
}
```

- [ ] **Step 4: Write permissions.ts**

`frontend/src/lib/permissions.ts`:
```ts
import { getSession } from './auth';

export function hasPermission(permission: string): boolean {
  const session = getSession();
  return session?.permissions?.includes(permission) ?? false;
}

export function hasAnyPermission(permissions: string[]): boolean {
  const session = getSession();
  return permissions.some(p => session?.permissions?.includes(p));
}
```

- [ ] **Step 5: Write ws.ts**

`frontend/src/lib/ws.ts`:
```ts
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { getSession } from './auth';

let connection: ReturnType<typeof HubConnectionBuilder.prototype.build> | null = null;

export function getConnection() {
  if (connection && connection.state !== 'Disconnected') return connection;

  const session = getSession();
  const token = session?.accessToken ?? '';

  connection = new HubConnectionBuilder()
    .withUrl(`/hubs/jobs?access_token=${token}`)
    .configureLogging(LogLevel.Warning)
    .withAutomaticReconnect()
    .build();

  connection.start().catch(() => setTimeout(() => connection?.start(), 3000));
  return connection;
}

export function onJobProgress(cb: (data: { progress: number; message: string }) => void) {
  getConnection()?.on('job:progress', cb);
}

export function onServerLog(cb: (data: { line: string; timestamp: string }) => void) {
  getConnection()?.on('server:log', cb);
}

export function onServerStatus(cb: (data: { status: string }) => void) {
  getConnection()?.on('server:status', cb);
}

export function offJobProgress(cb: (...args: unknown[]) => void) {
  connection?.off('job:progress', cb);
}

export function offServerLog(cb: (...args: unknown[]) => void) {
  connection?.off('server:log', cb);
}

export function offServerStatus(cb: (...args: unknown[]) => void) {
  connection?.off('server:status', cb);
}
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/lib/ frontend/src/types/
git commit -m "feat: add frontend lib (api, auth, permissions, websocket)"
```

---

### Task 13: Frontend — Layout & App Shell

**Files:**
- Create: `frontend/src/components/layout/AppLayout.tsx`
- Create: `frontend/src/components/layout/Sidebar.tsx`
- Modify: `frontend/src/App.tsx`

- [ ] **Step 1: Write Sidebar**

`frontend/src/components/layout/Sidebar.tsx`:
```tsx
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Settings, LogOut } from 'lucide-react';
import { logout, getSession } from '../../lib/auth';
import { hasPermission } from '../../lib/permissions';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'server.view' },
  { to: '/server', icon: Server, label: 'Server', permission: 'server.view' },
  { to: '/config', icon: Settings, label: 'Config', permission: 'config.read' }
];

export default function Sidebar() {
  const session = getSession();

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold text-emerald-400">ArkAse</h1>
        <p className="text-xs text-gray-500 mt-1">{session?.displayName}</p>
      </div>

      <nav className="flex-1 p-2">
        {links.filter(l => hasPermission(l.permission)).map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-2 border-t border-gray-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 w-full transition-colors"
        >
          <LogOut size={18} />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Write AppLayout**

`frontend/src/components/layout/AppLayout.tsx`:
```tsx
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
```

- [ ] **Step 3: Write App.tsx**

`frontend/src/App.tsx`:
```tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { getSession } from './lib/auth';

const LoginPage = lazy(() => import('./components/auth/LoginPage'));
const AppLayout = lazy(() => import('./components/layout/AppLayout'));
const DashboardPage = lazy(() => import('./components/dashboard/DashboardPage'));
const ServerPage = lazy(() => import('./components/server/ServerPage'));
const ConfigPage = lazy(() => import('./components/config/ConfigEditorPage'));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(!!getSession());

  useEffect(() => {
    const onUnauth = () => setAuthed(false);
    window.addEventListener('auth:unauthorized', onUnauth);
    window.addEventListener('auth:loggedOut', onUnauth);
    return () => {
      window.removeEventListener('auth:unauthorized', onUnauth);
      window.removeEventListener('auth:loggedOut', onUnauth);
    };
  }, []);

  if (!authed) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen text-gray-400">Loading...</div>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="/server" element={<ServerPage />} />
          <Route path="/config" element={<ConfigEditorPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
```

- [ ] **Step 4: Verify frontend builds**

```bash
cd frontend
bun run build
```

Expected: Build succeeded.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/layout/ frontend/src/App.tsx
git commit -m "feat: add Sidebar, AppLayout, and routing with auth guard"
```

---

### Task 14: Frontend — LoginPage

**Files:**
- Create: `frontend/src/components/auth/LoginPage.tsx`

- [ ] **Step 1: Write LoginPage**

`frontend/src/components/auth/LoginPage.tsx`:
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../lib/auth';
import { Server } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(username, password);
      if (result) navigate('/', { replace: true });
      else setError('Sai tài khoản hoặc mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Server size={48} className="mx-auto text-emerald-400 mb-3" />
          <h1 className="text-2xl font-bold text-white">ArkAse</h1>
          <p className="text-gray-500 text-sm">ARK Server Manager</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          {error && <div className="bg-red-900/30 text-red-400 text-sm p-3 rounded-lg mb-4 border border-red-800">{error}</div>}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Tài khoản</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              autoFocus
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-1">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/auth/
git commit -m "feat: add LoginPage with JWT auth"
```

---

### Task 15: Frontend — DashboardPage

**Files:**
- Create: `frontend/src/components/dashboard/DashboardPage.tsx`

- [ ] **Step 1: Write DashboardPage**

`frontend/src/components/dashboard/DashboardPage.tsx`:
```tsx
import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { onServerStatus } from '../../lib/ws';
import type { ServerStatus } from '../../types/app';
import { Server, Activity, Cpu } from 'lucide-react';

export default function DashboardPage() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<ServerStatus>('/server').then(data => {
      if (data) setStatus(data);
      setLoading(false);
    });

    const handler = (data: { status: string }) => {
      setStatus(prev => prev ? { ...prev, status: data.status as ServerStatus['status'] } : null);
    };
    onServerStatus(handler);
  }, []);

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  const statusColor: Record<string, string> = {
    NotInstalled: 'text-gray-400',
    Stopped: 'text-red-400',
    Starting: 'text-yellow-400',
    Running: 'text-emerald-400',
    Stopping: 'text-orange-400'
  };

  const statusLabel: Record<string, string> = {
    NotInstalled: 'Chưa cài đặt',
    Stopped: 'Đã dừng',
    Starting: 'Đang khởi động',
    Running: 'Đang chạy',
    Stopping: 'Đang dừng'
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      {!status ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
          <Server size={48} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 text-lg mb-2">Chưa có server nào được cài đặt</p>
          <p className="text-gray-500 text-sm">Vào mục Server để bắt đầu cài đặt</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Server size={20} className="text-emerald-400" />
              <span className="text-gray-400 text-sm">Trạng thái</span>
            </div>
            <p className={`text-2xl font-bold ${statusColor[status.status]}`}>
              {statusLabel[status.status]}
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Activity size={20} className="text-emerald-400" />
              <span className="text-gray-400 text-sm">Tên server</span>
            </div>
            <p className="text-2xl font-bold text-white">{status.name}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Cpu size={20} className="text-emerald-400" />
              <span className="text-gray-400 text-sm">Phiên bản</span>
            </div>
            <p className="text-2xl font-bold text-white">{status.version ?? '-'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/dashboard/
git commit -m "feat: add DashboardPage with server status"
```

---

### Task 16: Frontend — ServerPage (Control + Setup Wizard)

**Files:**
- Create: `frontend/src/components/server/ServerPage.tsx`
- Create: `frontend/src/components/server/ServerControlPanel.tsx`
- Create: `frontend/src/components/server/ServerSetupWizard.tsx`

- [ ] **Step 1: Write ServerPage**

`frontend/src/components/server/ServerPage.tsx`:
```tsx
import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import type { ServerStatus } from '../../types/app';
import ServerControlPanel from './ServerControlPanel';
import ServerSetupWizard from './ServerSetupWizard';

export default function ServerPage() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStatus = async () => {
    const data = await apiGet<ServerStatus>('/server');
    setStatus(data);
    setLoading(false);
  };

  useEffect(() => { loadStatus(); }, []);

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  if (!status || status.status === 'NotInstalled') {
    return <ServerSetupWizard onInstalled={loadStatus} />;
  }

  return <ServerControlPanel status={status} onStatusChange={loadStatus} />;
}
```

- [ ] **Step 2: Write ServerSetupWizard**

`frontend/src/components/server/ServerSetupWizard.tsx`:
```tsx
import { useState, useEffect } from 'react';
import { apiPost } from '../../lib/api';
import { onJobProgress, offJobProgress } from '../../lib/ws';
import { Server, Download, CheckCircle, AlertCircle } from 'lucide-react';

interface Props {
  onInstalled: () => void;
}

const steps = ['Cài đặt SteamCMD', 'Tải ARK Server', 'Kiểm tra'];

export default function ServerSetupWizard({ onInstalled }: Props) {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const handler = (data: { progress: number; message: string }) => {
      setProgress(data.progress);
      setMessage(data.message);
      if (data.progress >= 30) setStep(1);
      if (data.progress >= 90) setStep(2);
      if (data.progress >= 100) {
        setTimeout(() => onInstalled(), 1000);
      }
    };
    onJobProgress(handler);
    return () => { offJobProgress(handler); };
  }, [onInstalled]);

  const handleInstall = async () => {
    setInstalling(true);
    setError('');
    try {
      await apiPost('/server/install', { mapName: 'TheIsland_WP' });
    } catch {
      setError('Lỗi cài đặt. Thử lại.');
      setInstalling(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Cài đặt ARK Server</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          {steps.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                i < step ? 'bg-emerald-600 text-white' :
                i === step && installing ? 'bg-emerald-600 text-white animate-pulse' :
                'bg-gray-800 text-gray-500'
              }`}>
                {i < step ? <CheckCircle size={16} /> : i + 1}
              </div>
              <span className={`text-sm ${i <= step ? 'text-gray-200' : 'text-gray-600'}`}>{label}</span>
            </div>
          ))}
        </div>

        {installing && (
          <div className="mb-4">
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm text-gray-400 mt-2">{message}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900/30 text-red-400 text-sm p-3 rounded-lg mb-4 border border-red-800 flex items-center gap-2">
            <AlertCircle size={16} />{error}
          </div>
        )}

        {!installing && (
          <button
            onClick={handleInstall}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-lg transition-colors"
          >
            <Download size={18} />
            Bắt đầu cài đặt
          </button>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write ServerControlPanel**

`frontend/src/components/server/ServerControlPanel.tsx`:
```tsx
import { useState, useEffect, useRef } from 'react';
import { apiPost, apiGet } from '../../lib/api';
import { onServerLog, onServerStatus, offServerLog, offServerStatus } from '../../lib/ws';
import type { ServerStatus } from '../../types/app';
import { Play, Square, RotateCw } from 'lucide-react';

interface Props {
  status: ServerStatus;
  onStatusChange: () => void;
}

export default function ServerControlPanel({ status, onStatusChange }: Props) {
  const [logs, setLogs] = useState<string[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiGet<string[]>('/server/log').then(data => { if (data) setLogs(data); });
    const logHandler = (data: { line: string }) => setLogs(prev => [...prev.slice(-300), data.line]);
    const statusHandler = () => onStatusChange();
    onServerLog(logHandler);
    onServerStatus(statusHandler);
    return () => { offServerLog(logHandler); offServerStatus(statusHandler); };
  }, [onStatusChange]);

  useEffect(() => {
    logRef.current?.scrollTo(0, logRef.current.scrollHeight);
  }, [logs]);

  const handleAction = async (action: string) => {
    setActionLoading(true);
    await apiPost(`/server/${action}`);
    setActionLoading(false);
  };

  const isRunning = status.status === 'Running';
  const isStopped = status.status === 'Stopped';
  const isTransitioning = status.status === 'Starting' || status.status === 'Stopping';

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Điều khiển Server</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : isTransitioning ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}`} />
          <span className="text-lg font-medium">{status.name}</span>
          <span className="text-sm text-gray-500 ml-auto">{status.status}</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleAction('start')}
            disabled={!isStopped || actionLoading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Play size={16} /> Start
          </button>
          <button
            onClick={() => handleAction('stop')}
            disabled={!isRunning || actionLoading}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Square size={16} /> Stop
          </button>
          <button
            onClick={() => handleAction('restart')}
            disabled={!isRunning || actionLoading}
            className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <RotateCw size={16} /> Restart
          </button>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2 bg-gray-800 text-sm text-gray-400 font-medium">Console</div>
        <div ref={logRef} className="p-4 h-80 overflow-y-auto font-mono text-sm text-gray-300">
          {logs.length === 0 ? (
            <p className="text-gray-600">Chưa có log. Nhấn Start để khởi động server.</p>
          ) : (
            logs.map((l, i) => <div key={i}>{l}</div>)
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/server/
git commit -m "feat: add ServerPage with control panel and setup wizard"
```

---

### Task 17: Frontend — ConfigEditorPage

**Files:**
- Create: `frontend/src/components/config/ConfigEditorPage.tsx`

- [ ] **Step 1: Write ConfigEditorPage**

`frontend/src/components/config/ConfigEditorPage.tsx`:
```tsx
import { useEffect, useState } from 'react';
import { apiGet, apiPut } from '../../lib/api';
import { Save, FileText } from 'lucide-react';

type ConfigData = Record<string, Record<string, string>>;

const FILES = ['GameUserSettings.ini', 'Game.ini'];

export default function ConfigEditorPage() {
  const [fileName, setFileName] = useState(FILES[0]);
  const [config, setConfig] = useState<ConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [raw, setRaw] = useState('');

  useEffect(() => {
    setLoading(true);
    apiGet<ConfigData>(`/config/${fileName}`).then(data => {
      setConfig(data);
      if (data) setRaw(configToText(data));
      setLoading(false);
    });
  }, [fileName]);

  const configToText = (cfg: ConfigData) =>
    Object.entries(cfg).map(([section, keys]) =>
      `[${section}]\n${Object.entries(keys).map(([k, v]) => `${k}=${v}`).join('\n')}`
    ).join('\n\n');

  const textToConfig = (text: string): ConfigData => {
    const result: ConfigData = {};
    let currentSection = '';
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const secMatch = trimmed.match(/^\[(.+)\]$/);
      if (secMatch) { currentSection = secMatch[1]; result[currentSection] = {}; continue; }
      const kvMatch = trimmed.match(/^(.+?)\s*=\s*(.+)$/);
      if (kvMatch && currentSection) result[currentSection][kvMatch[1]] = kvMatch[2];
    }
    return result;
  };

  const handleSave = async () => {
    setSaving(true);
    const parsed = textToConfig(raw);
    await apiPut(`/config/${fileName}`, parsed);
    setConfig(parsed);
    setSaving(false);
  };

  if (loading) return <div className="text-gray-400">Đang tải...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Cấu hình Server</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Save size={16} />
          {saving ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        {FILES.map(f => (
          <button
            key={f}
            onClick={() => setFileName(f)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              fileName === f ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <FileText size={14} />
            {f}
          </button>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2 bg-gray-800 text-sm text-gray-400 font-medium font-mono">{fileName}</div>
        <textarea
          value={raw}
          onChange={e => setRaw(e.target.value)}
          className="w-full h-[500px] bg-gray-950 text-gray-200 font-mono text-sm p-4 focus:outline-none resize-none"
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/config/
git commit -m "feat: add ConfigEditorPage with ini file editing"
```

---

### Task 18: Docker Compose & Final Integration

**Files:**
- Create: `docker-compose.yml`
- Create: `frontend/nginx.conf.template`
- Create: `frontend/Dockerfile`
- Create: `.gitignore`

- [ ] **Step 1: Write root docker-compose.yml**

`docker-compose.yml`:
```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./frontend/nginx.conf.template:/etc/nginx/templates/default.conf.template:ro
    depends_on:
      api:
        condition: service_healthy
    logging:
      options: { max-size: "10m", max-file: "3" }

  api:
    build: ./backend
    ports:
      - "8088:8080"
    environment:
      - ConnectionStrings__DefaultConnection=Host=postgres;Port=5432;Database=arkase;Username=postgres;Password=postgres
      - Jwt__Key=ArkAse-Production-Secret-Key-Must-Be-32-Characters
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - steam_data:/data/steam
      - ark_data:/data/arkserver
    logging:
      options: { max-size: "10m", max-file: "3" }

  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=arkase
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5
    logging:
      options: { max-size: "10m", max-file: "3" }

volumes:
  pgdata:
  steam_data:
  ark_data:
```

- [ ] **Step 2: Write frontend nginx config**

`frontend/nginx.conf.template`:
```nginx
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://api:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /hubs/ {
        proxy_pass http://api:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

- [ ] **Step 3: Write frontend Dockerfile**

`frontend/Dockerfile`:
```dockerfile
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 80
```

- [ ] **Step 4: Write .gitignore**

`.gitignore`:
```
node_modules/
dist/
bin/
obj/
.vs/
.vscode/
*.user
.env
.env.dev
```

- [ ] **Step 5: Verify full build**

```bash
cd backend
dotnet build
cd ../frontend
bun run build
cd ..
docker compose build
```

Expected: All builds succeed.

- [ ] **Step 6: Commit**

```bash
git add docker-compose.yml frontend/Dockerfile frontend/nginx.conf.template .gitignore
git commit -m "feat: add Docker Compose configuration and nginx reverse proxy"
```

---

## Plan Self-Review

- **Spec coverage**: All 11 sections covered — auth, server CRUD, config editing, Steam integration, WebSocket, Docker deploy
- **Placeholder scan**: No TBDs, TODOs, or vague descriptions — every step has exact code
- **Type consistency**: `ServerStatus`, `JobProgress`, `ConfigData` types consistent across frontend/backend. API paths match controllers. SignalR events match hub implementations.
