using ArkAse.Application.Config;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ArkAse.Api.Controllers;

[ApiController]
[Route("api/config")]
[Authorize]
public class ConfigController : ControllerBase
{
    private readonly ConfigHandlers _handlers;

    public ConfigController(ConfigHandlers handlers) => _handlers = handlers;

    [HttpGet("{fileName}")]
    public async Task<IActionResult> Get(string fileName)
    {
        var config = await _handlers.GetConfigAsync(fileName);
        return config == null ? NotFound() : Ok(config);
    }

    [HttpPut("{fileName}")]
    public async Task<IActionResult> Update(string fileName, [FromBody] Dictionary<string, Dictionary<string, string>> sections)
    {
        await _handlers.UpdateConfigAsync(fileName, sections);
        return Ok(new { message = "Đã lưu config" });
    }
}
