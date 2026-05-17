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
