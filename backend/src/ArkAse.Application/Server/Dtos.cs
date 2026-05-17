using ArkAse.Domain.Enums;

namespace ArkAse.Application.Server;

public record ServerStatusResponse(Guid Id, string Name, ServerStatus Status, string? Version, DateTime CreatedAt);
public record InstallRequest(string MapName);
public record InstallResponse(Guid JobId);
public record ServerLogResponse(List<string> Lines);
