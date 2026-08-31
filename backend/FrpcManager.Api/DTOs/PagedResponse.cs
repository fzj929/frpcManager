namespace FrpcManager.Api.DTOs;

public record PagedResponse<T>(
    IReadOnlyList<T> Items,
    int Total,
    int Page,
    int PageSize
);
