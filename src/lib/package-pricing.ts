import { formatINR } from "@/lib/utils";
import type {
  PackagePricingTier,
  PricingModel,
  SelectedOptionalActivity,
} from "@/types/database";

export interface PackageEstimateSummary {
  packageMin: number | null;
  packageMax: number | null;
  packagePriceLabel: string;
  travellerBreakdownLabel: string;
  activitiesSubtotal: number;
  estimatedMin: number | null;
  estimatedMax: number | null;
  estimatedTotalLabel: string;
}

function parseINRRange(text: string | undefined): [number | null, number | null] {
  if (!text) return [null, null];
  const matches = text.match(/[\d,]+/g);
  if (!matches || matches.length === 0) return [null, null];
  const nums = matches
    .map((m) => Number(m.replaceAll(",", "")))
    .filter((n) => !Number.isNaN(n) && n >= 100);
  if (nums.length === 0) return [null, null];
  if (nums.length === 1) return [nums[0], nums[0]];
  return [nums[0], Math.max(nums[0], nums[1])];
}

export function resolveTierNumericPrices(tier: PackagePricingTier | null): {
  adultMin: number | null;
  adultMax: number | null;
  childPrice: number | null;
} {
  if (!tier) {
    return { adultMin: null, adultMax: null, childPrice: null };
  }
  const [parsedMin, parsedMax] = parseINRRange(tier.adult_price);
  const adultMin = tier.adult_min_price ?? parsedMin;
  const adultMax = tier.adult_max_price ?? parsedMax ?? adultMin;
  const [parsedChild] = parseINRRange(tier.child_price);
  const childPrice = tier.child_price_amount ?? parsedChild ?? 0;
  return { adultMin, adultMax, childPrice };
}

export function formatMoneyRange(min: number | null, max: number | null): string {
  if (min === null) return "Confirmed on Enquiry";
  if (max === null || max === min) return formatINR(min);
  return `${formatINR(min)} – ${formatINR(max)}`;
}

export function calculatePackageEstimate(
  tier: PackagePricingTier | null,
  fallbackStartingPrice: number | null,
  adults: number,
  children: number,
  activitiesSubtotal: number,
  pricingModel: PricingModel = "per_person"
): PackageEstimateSummary {
  const safeAdults = Math.max(1, Math.floor(adults || 1));
  const safeChildren = Math.max(0, Math.floor(children || 0));

  if (pricingModel === "per_couple") {
    const couples = Math.max(1, Math.round(safeAdults / 2));
    const unitCouplePrice = fallbackStartingPrice;
    const packageMin =
      unitCouplePrice !== null ? unitCouplePrice * couples : null;
    const packageMax = packageMin;
    const packagePriceLabel =
      packageMin !== null
        ? couples === 1
          ? `${formatINR(packageMin)} for two people`
          : `${formatINR(packageMin)} (${couples} Couples)`
        : "Confirmed on Enquiry";
    const travellerBreakdownLabel = `${couples} Couple${
      couples > 1 ? "s" : ""
    } (${couples * 2} Guests)`;
    const estimatedMin =
      packageMin !== null ? packageMin + activitiesSubtotal : null;
    const estimatedMax = estimatedMin;
    const estimatedTotalLabel =
      estimatedMin !== null
        ? couples === 1 && activitiesSubtotal === 0
          ? `${formatINR(estimatedMin)} for two people`
          : formatINR(estimatedMin)
        : "Confirmed on Enquiry";

    return {
      packageMin,
      packageMax,
      packagePriceLabel,
      travellerBreakdownLabel,
      activitiesSubtotal,
      estimatedMin,
      estimatedMax,
      estimatedTotalLabel,
    };
  }

  const { adultMin, adultMax, childPrice } = resolveTierNumericPrices(tier);
  const unitAdultMin = adultMin ?? fallbackStartingPrice;
  const unitAdultMax = adultMax ?? unitAdultMin;
  const hasExplicitChildTariff = Boolean(
    tier && (tier.child_price_amount !== undefined || tier.child_price)
  );
  const unitChild = hasExplicitChildTariff ? childPrice ?? 0 : 0;

  const packageMin =
    unitAdultMin !== null
      ? unitAdultMin * safeAdults + unitChild * safeChildren
      : null;
  const packageMax =
    unitAdultMax !== null
      ? unitAdultMax * safeAdults + unitChild * safeChildren
      : packageMin;

  const packagePriceLabel = formatMoneyRange(packageMin, packageMax);

  const travellerParts = [
    `${safeAdults} Adult${safeAdults > 1 ? "s" : ""}`,
  ];
  if (safeChildren > 0) {
    travellerParts.push(
      hasExplicitChildTariff
        ? `${safeChildren} Child${safeChildren > 1 ? "ren" : ""}`
        : `${safeChildren} Child${safeChildren > 1 ? "ren" : ""} (child tariff on enquiry)`
    );
  }
  const travellerBreakdownLabel = `${travellerParts.join(" + ")}${
    tier ? ` • ${tier.name}` : ""
  }`;

  const estimatedMin =
    packageMin !== null ? packageMin + activitiesSubtotal : null;
  const estimatedMax =
    packageMax !== null ? packageMax + activitiesSubtotal : estimatedMin;
  const estimatedTotalLabel = formatMoneyRange(estimatedMin, estimatedMax);

  return {
    packageMin,
    packageMax,
    packagePriceLabel,
    travellerBreakdownLabel,
    activitiesSubtotal,
    estimatedMin,
    estimatedMax,
    estimatedTotalLabel,
  };
}

export function formatOptionalActivityTitle(act: SelectedOptionalActivity): string {
  return act.selected_option_label
    ? `${act.activity_name} — ${act.selected_option_label}`
    : act.activity_name;
}

export function formatActivityPriceText(
  price: number | null | undefined,
  priceUnit?: string | null
): string {
  if (price === null || price === undefined) {
    return priceUnit?.trim()
      ? `Price on Request (${priceUnit.trim()})`
      : "Price on Request";
  }
  const formatted = formatINR(price);
  return priceUnit?.trim() ? `${formatted} ${priceUnit.trim()}` : formatted;
}
