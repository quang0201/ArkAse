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
