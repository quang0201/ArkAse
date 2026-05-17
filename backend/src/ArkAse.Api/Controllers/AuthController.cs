using System.Security.Claims;
using ArkAse.Application.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ArkAse.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly LoginHandler _login;
    private readonly GetCurrentUserHandler _currentUser;

    public AuthController(LoginHandler login, GetCurrentUserHandler currentUser)
    {
        _login = login;
        _currentUser = currentUser;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _login.HandleAsync(request);
        if (result == null) return Unauthorized(new { message = "Sai tài khoản hoặc mật khẩu" });
        return Ok(result);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _currentUser.HandleAsync(userId);
        return result == null ? NotFound() : Ok(result);
    }

    [Authorize]
    [HttpGet("my-permissions")]
    public IActionResult MyPermissions()
    {
        var permissions = User.Claims.Where(c => c.Type == "permission").Select(c => c.Value);
        return Ok(permissions);
    }
}
