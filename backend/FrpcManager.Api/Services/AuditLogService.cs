using System.Security.Claims;
using FrpcManager.Api.Data;
using FrpcManager.Api.DTOs;
using FrpcManager.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FrpcManager.Api.Services;

public class AuditLogService
{
    private readonly AppDbContext _db;

    public AuditLogService(AppDbContext db)
    {
        _db = db;
    }

    public async Task LogAsync(HttpContext httpContext, string action, string target, string details = "", bool success = true)
    {
        var username = httpContext.User.FindFirst(ClaimTypes.Name)?.Value;
        if (string.IsNullOrWhiteSpace(username))
            username = "anonymous";

        _db.AuditLogs.Add(new AuditLog
        {
            Username = username,
            Action = action,
            Target = target,
            Details = details,
            Success = success,
            IpAddress = httpContext.Connection.RemoteIpAddress?.ToString() ?? "",
            CreatedAt = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
    }

    public async Task<PagedResponse<AuditLogResponse>> GetPagedAsync(int page = 1, int pageSize = 20)
    {
        page = Math.Clamp(page, 1, 1_000_000);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.AuditLogs.AsNoTracking();
        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .ThenByDescending(l => l.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(l => new AuditLogResponse(
                l.Id,
                l.Username,
                l.Action,
                l.Target,
                l.Details,
                l.IpAddress,
                l.Success,
                l.CreatedAt
            ))
            .ToListAsync();

        return new PagedResponse<AuditLogResponse>(items, total, page, pageSize);
    }
}
