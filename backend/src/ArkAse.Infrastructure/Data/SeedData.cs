using ArkAse.Domain.Entities;

namespace ArkAse.Infrastructure.Data;

public static class SeedData
{
    public static readonly Permission[] Permissions =
    [
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000001"), Code = "server.install", Name = "Cài đặt server" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000002"), Code = "server.control", Name = "Điều khiển server" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000003"), Code = "server.view", Name = "Xem trạng thái" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000004"), Code = "config.read", Name = "Đọc config" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000005"), Code = "config.write", Name = "Sửa config" },
        new() { Id = Guid.Parse("a0000001-0000-0000-0000-000000000006"), Code = "steam.manage", Name = "Quản lý Steam" },
    ];

    public static readonly Role AdminRole = new()
    {
        Id = Guid.Parse("b0000001-0000-0000-0000-000000000001"),
        Name = "Admin",
        Permissions = [.. Permissions]
    };

    public static readonly User AdminUser = new()
    {
        Id = Guid.Parse("c0000001-0000-0000-0000-000000000001"),
        Username = "admin",
        PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
        DisplayName = "Administrator",
        Roles = [AdminRole]
    };
}
