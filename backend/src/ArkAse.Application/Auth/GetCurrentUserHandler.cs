using ArkAse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ArkAse.Application.Auth;

public class GetCurrentUserHandler
{
    private readonly AppDbContext _db;

    public GetCurrentUserHandler(AppDbContext db) => _db = db;

    public async Task<CurrentUserResponse?> HandleAsync(Guid userId)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .ThenInclude(r => r.Permissions)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) return null;

        return new CurrentUserResponse(
            user.Id,
            user.Username,
            user.DisplayName,
            user.Roles.Select(r => r.Name).ToList(),
            user.Roles.SelectMany(r => r.Permissions).Select(p => p.Code).Distinct().ToList()
        );
    }
}
