import { Tier, TIER_COLORS } from "../types";

interface TierBadgeProps {
  tier: Tier;
}

export const TierBadge = ({ tier }: TierBadgeProps) => {
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${TIER_COLORS[tier]}`}>
      {tier}
    </span>
  );
};
