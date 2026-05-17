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
