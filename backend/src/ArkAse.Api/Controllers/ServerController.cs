using ArkAse.Application.Server;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using ArkAse.Api.Hubs;

namespace ArkAse.Api.Controllers;

[ApiController]
[Route("api/server")]
[Authorize]
public class ServerController : ControllerBase
{
    private readonly ServerHandlers _handlers;
    private readonly IHubContext<JobHub> _hub;

    public ServerController(ServerHandlers handlers, IHubContext<JobHub> hub)
    {
        _handlers = handlers;
        _hub = hub;
    }

    [HttpGet]
    public async Task<IActionResult> GetStatus()
    {
        var status = await _handlers.GetStatusAsync();
        return status == null ? NotFound(new { message = "Chưa cài đặt server" }) : Ok(status);
    }

    [HttpPost("install")]
    public async Task<IActionResult> Install([FromBody] InstallRequest request)
    {
        var result = await _handlers.InstallAsync(request.MapName, async (msg, pct) =>
        {
            await _hub.Clients.All.SendAsync("job:progress", new { progress = pct, message = msg });
        });
        return Ok(result);
    }

    [HttpPost("start")]
    public async Task<IActionResult> Start([FromBody] InstallRequest? request)
    {
        var pid = await _handlers.StartAsync(request?.MapName, async line =>
        {
            await _hub.Clients.All.SendAsync("server:log", new { line, timestamp = DateTime.UtcNow });
        });
        await _hub.Clients.All.SendAsync("server:status", new { status = "Running" });
        return Ok(new { processId = pid });
    }

    [HttpPost("stop")]
    public async Task<IActionResult> Stop()
    {
        await _handlers.StopAsync();
        await _hub.Clients.All.SendAsync("server:status", new { status = "Stopped" });
        return Ok(new { message = "Server đã dừng" });
    }

    [HttpGet("log")]
    public IActionResult GetLog()
    {
        var log = _handlers.GetLog();
        return Ok(log);
    }
}
