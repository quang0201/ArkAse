using System.Diagnostics;
using System.Runtime.InteropServices;

namespace ArkAse.Infrastructure.ProcessManagement;

public class ArkProcessManager : IArkProcessManager
{
    private System.Diagnostics.Process? _process;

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
            while (!ct.IsCancellationRequested)
            {
                var line = await _process.StandardOutput.ReadLineAsync(ct);
                if (line == null) break;
                onLog(line);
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
