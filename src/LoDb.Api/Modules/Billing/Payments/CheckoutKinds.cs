using LoDb.Api.Modules.Billing.Checkout;
using LoDb.Api.Modules.Billing.Fulfilment;
using LoDb.Infrastructure.Persistence.Billing.Payments;
using Stripe.Checkout;

namespace LoDb.Api.Modules.Billing.Payments;

/// <summary>What a session sold, read from the <c>kind</c> of its metadata.</summary>
internal static class CheckoutKinds
{
    /// <summary>
    /// The kind of <paramref name="session"/>; null for one the site does not sell.
    /// </summary>
    /// <remarks>
    /// The Stripe account is shared with other sites, whose webhooks receive the same events:
    /// a donation is one only with the <c>source</c> the site's donation sessions carry, its
    /// <c>kind</c> being <c>donation</c> or, older than kinds, absent. Any other session,
    /// another site's donation included, is left alone.
    /// </remarks>
    public static StripeCheckoutKind? Of(Session session) =>
        SessionFields.Metadata(session, CheckoutMetadata.Kind) switch
        {
            CheckoutMetadata.PackKind => StripeCheckoutKind.Pack,
            CheckoutMetadata.PlanKind => StripeCheckoutKind.Plan,
            null or "" or CheckoutMetadata.DonationKind when IsSiteDonation(session) =>
                StripeCheckoutKind.Donation,
            _ => null,
        };

    /// <summary>
    /// Whether <paramref name="session"/>, which the site does not sell, is a donation of
    /// another site sharing the Stripe account rather than a kind the site does not know.
    /// </summary>
    public static bool IsForeignDonation(Session session) =>
        SessionFields.Metadata(session, CheckoutMetadata.Kind)
            is null or "" or CheckoutMetadata.DonationKind
        && !IsSiteDonation(session);

    private static bool IsSiteDonation(Session session) =>
        SessionFields.Metadata(session, CheckoutMetadata.Source) == CheckoutMetadata.DonationSource;
}
