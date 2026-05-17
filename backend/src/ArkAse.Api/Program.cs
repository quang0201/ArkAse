using System.Text;
using ArkAse.Api.Hubs;
using ArkAse.Application.Auth;
using ArkAse.Application.Config;
using ArkAse.Application.Server;
using ArkAse.Infrastructure.Data;
using ArkAse.Infrastructure.Files;
using ArkAse.Infrastructure.Jobs;
using ArkAse.Infrastructure.ProcessManagement;
using ArkAse.Infrastructure.Steam;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSignalR();

var connString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Host=localhost;Port=5432;Database=arkase;Username=postgres;Password=postgres";

builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connString));

var jwtKey = builder.Configuration["Jwt:Key"] ?? "ArkAse-Super-Secret-Key-Min-32-Characters!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "ArkAse",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "ArkAse",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
        o.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var token = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(token) && path.StartsWithSegments("/hubs"))
                    context.Token = token;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddSingleton<ISteamCmdService, SteamCmdService>();
builder.Services.AddSingleton<IArkProcessManager, ArkProcessManager>();
builder.Services.AddSingleton<IConfigFileService, ConfigFileService>();
builder.Services.AddSingleton<IBackgroundJobRunner, BackgroundJobRunner>();
builder.Services.AddScoped<LoginHandler>();
builder.Services.AddScoped<GetCurrentUserHandler>();
builder.Services.AddScoped<ServerHandlers>();
builder.Services.AddScoped<ConfigHandlers>();

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:5173", "http://localhost:3000", "http://localhost")
     .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    if (!db.Users.Any())
    {
        db.Permissions.AddRange(SeedData.Permissions);
        db.Roles.Add(SeedData.AdminRole);
        db.Users.Add(SeedData.AdminUser);
        db.SaveChanges();
    }
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<JobHub>("/hubs/jobs");
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));

app.Run();
