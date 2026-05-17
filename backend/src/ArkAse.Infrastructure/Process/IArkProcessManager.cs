namespace ArkAse.Infrastructure.ProcessManagement;

public interface IArkProcessManager
{
    Task<int> StartAsync(string arkPath, string? mapName, Action<string> onLog, CancellationToken ct);
    Task StopAsync(int processId);
    bool IsRunning(int processId);
}
