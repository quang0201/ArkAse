using ArkAse.Domain.Entities;
using ArkAse.Domain.Enums;

namespace ArkAse.Infrastructure.Jobs;

public interface IBackgroundJobRunner
{
    Task<BackgroundJob> EnqueueAsync(JobType type, Func<BackgroundJob, CancellationToken, Task> action);
}
