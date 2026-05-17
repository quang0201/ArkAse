using ArkAse.Domain.Entities;
using ArkAse.Domain.Enums;
using ArkAse.Infrastructure.Data;
using ArkAse.Infrastructure.Jobs;
using ArkAse.Infrastructure.ProcessManagement;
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
