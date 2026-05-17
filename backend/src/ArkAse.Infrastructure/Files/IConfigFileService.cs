namespace ArkAse.Infrastructure.Files;

public interface IConfigFileService
{
    Task<string> ReadConfigAsync(string filePath);
    Task WriteConfigAsync(string filePath, string content);
    bool ConfigExists(string filePath);
    Dictionary<string, Dictionary<string, string>> ParseIni(string content);
    string SerializeIni(Dictionary<string, Dictionary<string, string>> sections);
}
