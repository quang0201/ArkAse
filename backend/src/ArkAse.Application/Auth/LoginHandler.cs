using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ArkAse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace ArkAse.Application.Auth;

public class LoginHandler
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public LoginHandler(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<LoginResponse?> HandleAsync(LoginRequest request)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .ThenInclude(r => r.Permissions)
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var permissions = user.Roles
            .SelectMany(r => r.Permissions)
            .Select(p => p.Code)
            .Distinct()
            .ToList();

        var token = GenerateToken(user, permissions);

        return new LoginResponse(token, user.Username, user.DisplayName, permissions);
    }

    private string GenerateToken(Domain.Entities.User user, List<string> permissions)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            _config["Jwt:Key"] ?? "ArkAse-Super-Secret-Key-Min-32-Characters!"));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, user.Username),
            new("displayName", user.DisplayName)
        };
        claims.AddRange(permissions.Select(p => new Claim("permission", p)));

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"] ?? "ArkAse",
            audience: _config["Jwt:Audience"] ?? "ArkAse",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
