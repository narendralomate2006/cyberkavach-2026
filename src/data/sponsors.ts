export type SponsorTier = 'Title' | 'Platinum' | 'Gold' | 'Community & Knowledge';

export interface SponsorSlot {
  id: string;
  tier: SponsorTier;
  name: string;
  logoPath: string;
  url: string;
}

export const SPONSOR_SLOTS: SponsorSlot[] = [
  {
    id: 'title-1',
    tier: 'Title',
    name: 'TODO_TITLE_SPONSOR_NAME',
    logoPath: 'TODO_TITLE_SPONSOR_LOGO',
    url: 'TODO_TITLE_SPONSOR_URL',
  },
  {
    id: 'platinum-1',
    tier: 'Platinum',
    name: 'TODO_PLATINUM_SPONSOR_1_NAME',
    logoPath: 'TODO_PLATINUM_SPONSOR_1_LOGO',
    url: 'TODO_PLATINUM_SPONSOR_1_URL',
  },
  {
    id: 'platinum-2',
    tier: 'Platinum',
    name: 'TODO_PLATINUM_SPONSOR_2_NAME',
    logoPath: 'TODO_PLATINUM_SPONSOR_2_LOGO',
    url: 'TODO_PLATINUM_SPONSOR_2_URL',
  },
  {
    id: 'gold-1',
    tier: 'Gold',
    name: 'TODO_GOLD_SPONSOR_1_NAME',
    logoPath: 'TODO_GOLD_SPONSOR_1_LOGO',
    url: 'TODO_GOLD_SPONSOR_1_URL',
  },
  {
    id: 'gold-2',
    tier: 'Gold',
    name: 'TODO_GOLD_SPONSOR_2_NAME',
    logoPath: 'TODO_GOLD_SPONSOR_2_LOGO',
    url: 'TODO_GOLD_SPONSOR_2_URL',
  },
  {
    id: 'community-1',
    tier: 'Community & Knowledge',
    name: 'TODO_COMMUNITY_PARTNER_1_NAME',
    logoPath: 'TODO_COMMUNITY_PARTNER_1_LOGO',
    url: 'TODO_COMMUNITY_PARTNER_1_URL',
  },
];
