using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using LoDb.Domain.Languages;
using LoDb.Domain.Versions;

namespace LoDb.Api.Modules.Seo.Sitemaps;

/// <summary>
/// The name of a sitemap file below <c>/sitemaps/</c>: <c>latest.xml</c>,
/// <c>history-{part}.xml</c> or <c>{version}.xml</c>, and the paths the site serves them at.
/// </summary>
internal sealed record SitemapFile
{
    /// <summary>Path of the sitemap index.</summary>
    public const string IndexPath = "/sitemap.xml";

    /// <summary>The number of a locale's first history part, the oldest pages.</summary>
    public const int FirstPart = 1;

    private const string Prefix = "/sitemaps/";
    private const string Extension = ".xml";
    private const string LatestName = "latest";
    private const string HistoryName = "history-";

    private SitemapFile(PatchVersion? version, int? historyPart)
    {
        Version = version;
        HistoryPart = historyPart;
    }

    private static SitemapFile Latest { get; } = new(version: null, historyPart: null);

    /// <summary>The version a version file lists; null for the other forms.</summary>
    public PatchVersion? Version { get; }

    /// <summary>
    /// The history part the file lists, from <see cref="FirstPart"/>; null for the other forms.
    /// </summary>
    public int? HistoryPart { get; }

    public bool IsLatest => Version is null && HistoryPart is null;

    /// <summary>Reads a file name; false for anything but the three forms.</summary>
    public static bool TryRead(string? name, [NotNullWhen(true)] out SitemapFile? file)
    {
        file = null;
        if (name is null || !name.EndsWith(Extension, StringComparison.Ordinal))
        {
            return false;
        }

        var stem = name[..^Extension.Length];
        if (stem == LatestName)
        {
            file = Latest;
        }
        else if (TryReadPart(stem, out var part))
        {
            file = new SitemapFile(version: null, part);
        }
        else if (PatchVersion.TryParse(stem, out var version))
        {
            file = new SitemapFile(version, historyPart: null);
        }

        return file is not null;
    }

    /// <summary>
    /// Path of a locale's sitemap: <paramref name="version"/> null for the latest one.
    /// </summary>
    public static string PathOf(UiLocale locale, PatchVersion? version) =>
        $"{Prefix}{UiLocales.Code(locale)}/{version?.Value ?? LatestName}{Extension}";

    /// <summary>Path of a part of a locale's history, numbered from <see cref="FirstPart"/>.</summary>
    public static string HistoryPathOf(UiLocale locale, int part)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(part, FirstPart);
        var number = part.ToString(CultureInfo.InvariantCulture);
        return $"{Prefix}{UiLocales.Code(locale)}/{HistoryName}{number}{Extension}";
    }

    // Only the form the index writes, so that one part has one URL: no sign, no leading zero.
    private static bool TryReadPart(string stem, out int part)
    {
        part = 0;
        if (!stem.StartsWith(HistoryName, StringComparison.Ordinal))
        {
            return false;
        }

        var digits = stem[HistoryName.Length..];
        return int.TryParse(digits, NumberStyles.None, CultureInfo.InvariantCulture, out part)
            && part >= FirstPart
            && string.Equals(
                part.ToString(CultureInfo.InvariantCulture),
                digits,
                StringComparison.Ordinal);
    }
}
