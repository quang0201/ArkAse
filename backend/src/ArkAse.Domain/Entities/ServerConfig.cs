namespace ArkAse.Domain.Entities;

public class ServerConfig
{
    public Guid Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string Section { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}
