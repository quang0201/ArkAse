namespace ArkAse.Application.Auth;

public record LoginRequest(string Username, string Password);
public record LoginResponse(string AccessToken, string Username, string DisplayName, List<string> Permissions);
public record CurrentUserResponse(Guid Id, string Username, string DisplayName, List<string> Roles, List<string> Permissions);
