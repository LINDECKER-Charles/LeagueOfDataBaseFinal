using Xunit.Sdk;
using Xunit.v3;

namespace LoDb.Api.Tests.Telemetry;

/// <summary>
/// Runs <see cref="TraceSamplingTests"/> from the host that samples least to the one that
/// samples most.
/// </summary>
/// <remarks>
/// A host that exported traces may leave the process sampling for a while once it is disposed
/// (seen on the 10.0.16 runtime): the most generous decision wins, so a host that samples
/// less, started after it, sees its own activities recorded. In this order, a test only
/// follows hosts that sample less than its own.
/// </remarks>
public sealed class TraceSamplingOrder : ITestMethodOrderer
{
    private static readonly string[] Order =
    [
        nameof(TraceSamplingTests.WithoutExporterNothingIsRecordedAndTheLogsKeepTheTraceId),
        nameof(TraceSamplingTests.WithAnExporterTheTraceIdDecidesWhateverTheCallersFlag),
        nameof(TraceSamplingTests.TheRatioIsASetting),
        nameof(TraceSamplingTests.ARatioOutsideZeroToOneStopsTheHostAtStart),
    ];

    public IReadOnlyCollection<TTestMethod?> OrderTestMethods<TTestMethod>(
        IReadOnlyCollection<TTestMethod?> testMethods)
        where TTestMethod : notnull, ITestMethod =>
        [.. testMethods.OrderBy(static method => Array.IndexOf(Order, method?.MethodName))];
}
