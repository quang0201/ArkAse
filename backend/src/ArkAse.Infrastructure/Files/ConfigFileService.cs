using System.Text.RegularExpressions;

namespace ArkAse.Infrastructure.Files;

public partial class ConfigFileService : IConfigFileService
{
    public Task<string> ReadConfigAsync(string filePath)
    {
        if (!File.Exists(filePath))
            return Task.FromResult(string.Empty);
        return File.ReadAllTextAsync(filePath);
    }

    public Task WriteConfigAsync(string filePath, string content)
    {
        var dir = Path.GetDirectoryName(filePath);
        if (dir != null) Directory.CreateDirectory(dir);
        return File.WriteAllTextAsync(filePath, content);
    }

    public bool ConfigExists(string filePath) => File.Exists(filePath);

    public Dictionary<string, Dictionary<string, string>> ParseIni(string content)
    {
        var result = new Dictionary<string, Dictionary<string, string>>();
        var currentSection = "";

        foreach (var line in content.Split('\n'))
        {
            var trimmed = line.Trim();
            if (string.IsNullOrEmpty(trimmed) || trimmed.StartsWith(';') || trimmed.StartsWith('#'))
                continue;

            var sectionMatch = SectionRegex().Match(trimmed);
            if (sectionMatch.Success)
            {
                currentSection = sectionMatch.Groups[1].Value;
                if (!result.ContainsKey(currentSection))
                    result[currentSection] = new Dictionary<string, string>();
                continue;
            }

            var kvMatch = KeyValueRegex().Match(trimmed);
            if (kvMatch.Success && currentSection != "")
            {
                if (!result.ContainsKey(currentSection))
                    result[currentSection] = new Dictionary<string, string>();
                result[currentSection][kvMatch.Groups[1].Value] = kvMatch.Groups[2].Value;
            }
        }

        return result;
    }

    public string SerializeIni(Dictionary<string, Dictionary<string, string>> sections)
    {
        var lines = new List<string>();
        foreach (var (section, keys) in sections)
        {
            lines.Add($"[{section}]");
            foreach (var (key, value) in keys)
                lines.Add($"{key}={value}");
            lines.Add("");
        }
        return string.Join('\n', lines);
    }

    [GeneratedRegex(@"^\[(.+)\]$")]
    private static partial Regex SectionRegex();

    [GeneratedRegex(@"^(.+?)\s*=\s*(.+)$")]
    private static partial Regex KeyValueRegex();
}
