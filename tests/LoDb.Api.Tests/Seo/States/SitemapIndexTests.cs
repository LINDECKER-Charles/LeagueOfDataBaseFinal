using LoDb.Api.Modules.Seo;
using LoDb.Api.Modules.Seo.Sitemaps;
using LoDb.Domain.Languages;
using LoDb.Domain.Versions;
using LoDb.Ingestion.Catalog.States.Snapshots;
using LoDb.Testing.States;

namespace LoDb.Api.Tests.Seo.States;

/// <summary>
/// What the sitemap index, the history and a past version's sitemap list, read in the index of
/// states alone (<see cref="SeoStates"/>): every past version's pages, oldest first, in parts
/// the protocol accepts, each page dated by the moment it last changed.
/// </summary>
public sealed class SitemapIndexTests
{
    private const string Origin = "https://league-of-data-base.com";

    private static readonly EntityStateSnapshot Index = SeoStates.Snapshot();

    private static readonly LatestPatch Latest = LatestPatch.Of(
        PatchVersion.Parse(SeoStates.Latest),
        SeoStates.LatestPromotedAt,
        Index);

    [Fact]
    public void IndexesEveryLocaleLatestFirstThenItsHistoryDatedByItsNewestPage()
    {
        var entries = SitemapLocations.Index(Origin, Latest, Index).ToList();
        var count = UiLocales.All.Count;

        Assert.Equal(2 * count, entries.Count);
        Assert.All(entries.Take(count), static entry =>
            Assert.Equal(SeoStates.LatestPromotedAt, entry.LastModified));
        Assert.Equal($"{Origin}/sitemaps/ar/latest.xml", entries[0].Location);
        Assert.Equal(
            new SitemapEntry($"{Origin}/sitemaps/ar/history-1.xml", SeoStates.TrinityClosedAt),
            entries[count]);
        Assert.Equal($"{Origin}/sitemaps/zh-hant/history-1.xml", entries[^1].Location);
    }

    [Fact]
    public void HistoryListsEveryPastVersionOldestFirst()
    {
        var pages = SitemapLocations.History(
            version => SitePages.Prefix(Origin, UiLocale.De, version),
            PatchVersion.Parse(SeoStates.Latest),
            Index);

        Assert.Equal(
            [
                new SitemapEntry($"{Origin}/de/7.21.1/items/1001-boots", TestStates.BuiltAt),
                new SitemapEntry($"{Origin}/de/8.7.1/changes", TestStates.BuiltAt),
                new SitemapEntry($"{Origin}/de/8.7.1/items/3371-molten-edge", TestStates.BuiltAt),
                new SitemapEntry($"{Origin}/de/16.18.1/changes", SeoStates.LatestPromotedAt),
                new SitemapEntry(
                    $"{Origin}/de/16.18.1/items/3078-trinity-force",
                    SeoStates.TrinityClosedAt),
            ],
            pages);
    }

    [Fact]
    public void PartsHoldTheMostUrlsTheProtocolAccepts()
    {
        var pages = Enumerable.Range(0, SitemapXml.MaxUrls + 1)
            .Select(static page => new SitemapEntry($"{Origin}/{page}"));

        var parts = SitemapLocations.Parts(pages);

        Assert.Equal([SitemapXml.MaxUrls, 1], parts.Select(static part => part.Length));
        Assert.Equal($"{Origin}/{SitemapXml.MaxUrls}", parts[1][0].Location);
        Assert.Empty(SitemapLocations.Parts([]));
    }

    [Fact]
    public void IndexesNoPastVersionBeforeAnyPromotionNorWithoutAnIndex()
    {
        var unpromoted = new LatestPatch(null, null, HasChanges: false);
        var latest = LatestPatch.Of(
            PatchVersion.Parse(SeoStates.Latest),
            SeoStates.LatestPromotedAt,
            EntityStateSnapshot.Empty);

        Assert.Equal(
            UiLocales.All.Count,
            SitemapLocations.Index(Origin, unpromoted, Index).Count());
        Assert.Equal(
            UiLocales.All.Count,
            SitemapLocations.Index(Origin, latest, EntityStateSnapshot.Empty).Count());
        Assert.False(latest.HasChanges);
    }

    [Fact]
    public void ReadsWhetherTheLatestPatchChangedSomething()
    {
        var start = LatestPatch.Of(PatchVersion.Parse(SeoStates.Start), null, Index);
        var unchanged = LatestPatch.Of(PatchVersion.Parse(SeoStates.Unchanged), null, Index);

        Assert.True(Latest.HasChanges);
        Assert.False(start.HasChanges);
        Assert.False(unchanged.HasChanges);
    }

    [Fact]
    public void LaggingIndexAnnouncesItsEndAsPastAndNoPageOfChangesForTheLatest()
    {
        var lagging = SeoStates.Lagging();
        var latest = LatestPatch.Of(
            PatchVersion.Parse(SeoStates.Latest),
            SeoStates.LatestPromotedAt,
            lagging);
        var count = UiLocales.All.Count;

        var entries = SitemapLocations.Index(Origin, latest, lagging).ToList();
        var shortPrefix = SitePages.Prefix(Origin, UiLocale.De, null);
        var pages = SitemapLocations.Latest(shortPrefix, null, latest)
            .Select(static entry => entry.Location);

        Assert.False(latest.HasChanges);
        Assert.Equal(2 * count, entries.Count);
        Assert.Equal(
            new SitemapEntry($"{Origin}/sitemaps/ar/history-1.xml", SeoStates.LatestPromotedAt),
            entries[count]);
        Assert.Equal(
            new SitemapEntry($"{Origin}/de/16.18.1/changes", SeoStates.LatestPromotedAt),
            SitemapLocations.History(
                version => SitePages.Prefix(Origin, UiLocale.De, version),
                latest.Version,
                lagging).Last());
        Assert.DoesNotContain($"{Origin}/de/changes", pages);
    }

    [Fact]
    public void PastVersionDatesItsPatchPageByThePromotionThatMadeItPast()
    {
        var entries = VersionOf(SeoStates.Previous);

        Assert.Equal(
            [
                new SitemapEntry(
                    $"{Origin}/de/16.18.1/changes",
                    SeoStates.LatestPromotedAt),
                new SitemapEntry(
                    $"{Origin}/de/16.18.1/items/3078-trinity-force",
                    SeoStates.TrinityClosedAt),
            ],
            entries);
    }

    [Fact]
    public void RebuiltHistoryIsDatedByTheBuild()
    {
        // 8.7.1 left the latest rank before the generation was built.
        var entries = VersionOf(SeoStates.Archived);

        Assert.Equal(
            [
                new SitemapEntry($"{Origin}/de/8.7.1/changes", TestStates.BuiltAt),
                new SitemapEntry($"{Origin}/de/8.7.1/items/3371-molten-edge", TestStates.BuiltAt),
            ],
            entries);
    }

    [Fact]
    public void OpenStatesAndUnchangedVersionsListNothing()
    {
        Assert.Equal(
            [$"{Origin}/de/7.21.1/items/1001-boots"],
            VersionOf(SeoStates.Start).Select(static entry => entry.Location));
        Assert.Empty(VersionOf(SeoStates.Unchanged));
    }

    private static List<SitemapEntry> VersionOf(string version)
    {
        var patch = PatchVersion.Parse(version);
        var prefix = SitePages.Prefix(Origin, UiLocale.De, patch);
        return [.. SitemapLocations.Version(prefix, patch, Index)];
    }
}
