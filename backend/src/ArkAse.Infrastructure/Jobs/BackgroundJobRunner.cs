using System.Collections.Concurrent;
using ArkAse.Domain.Entities;
using ArkAse.Domain.Enums;
using ArkAse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ArkAse.Infrastructure.Jobs;

public class BackgroundJobRunner : IBackgroundJobRunner
{
    private readonly IServiceProvider _services;
    private static readonly ConcurrentDictionary<Guid, CancellationTokenSource> _jobs = new();

    public BackgroundJobRunner(IServiceProvider services)
    {
        _services = services;
    }

    public async Task<BackgroundJob> EnqueueAsync(JobType type, Func<BackgroundJob, CancellationToken, Task> action)
    {
        using var scope = _services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var job = new BackgroundJob
        {
            Id = Guid.NewGuid(),
            Type = type,
            Status = JobStatus.Running,
            StartedAt = DateTime.UtcNow
        };
        db.BackgroundJobs.Add(job);
        await db.SaveChangesAsync();

        var cts = new CancellationTokenSource();
        _jobs[job.Id] = cts;

        _ = Task.Run(async () =>
        {
            try
            {
                await action(job, cts.Token);

                using var s = _services.CreateScope();
                var d = s.ServiceProvider.GetRequiredService<AppDbContext>();
                var j = await d.BackgroundJobs.FindAsync(job.Id);
                if (j != null)
                {
                    j.Status = JobStatus.Completed;
                    j.Progress = 100;
                    j.CompletedAt = DateTime.UtcNow;
                    await d.SaveChangesAsync();
                }
            }
            catch (Exception ex)
            {
                using var s = _services.CreateScope();
                var d = s.ServiceProvider.GetRequiredService<AppDbContext>();
                var j = await d.BackgroundJobs.FindAsync(job.Id);
                if (j != null)
                {
                    j.Status = JobStatus.Failed;
                    j.Error = ex.Message;
                    j.CompletedAt = DateTime.UtcNow;
                    await d.SaveChangesAsync();
                }
            }
            finally
            {
                _jobs.TryRemove(job.Id, out _);
            }
        });

        return job;
    }
}
