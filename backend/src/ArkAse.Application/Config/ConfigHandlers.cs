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
