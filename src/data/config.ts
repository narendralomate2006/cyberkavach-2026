export interface SiteConfig {
  eventName: string;
  organiser: string;
  datesDisplay: string;
  datesConfirmNote: string;
  eventStartIso: string;
  eventEndIso: string;
  day1StartTimeIst: string;
  day2EndTimeIst: string;
  venueAddress: string;
  googleMapsUrl: string;
  mainRegistrationUrl: string;
  sponsorshipBrochureUrl: string;
  contactEmail: string;
  taglinePrimary: string;
  taglineSecondary: string;
  taglineTertiary: string;
  splashVideo: string;
  socials: {
    instagram: string;
    linkedin: string;
    github: string;
    x: string;
  };
  creditLine: string;
}

export const SITE_CONFIG: SiteConfig = {
  eventName: 'CyberKavach 2026',
  organiser: 'OWASP Student Chapter, PCCOE Pune',
  // From event-details-TEMPLATE.md: Start/End say 1-2 January 2027 (note discrepancy vs Dec 26-27 in README)
  datesDisplay: '1 – 2 Jan 2027',
  datesConfirmNote: 'TODO_CONFIRM_DATES_AND_CLOCK_TIMES',
  eventStartIso: '2027-01-01T00:00:00+05:30',
  eventEndIso: '2027-01-02T23:59:59+05:30',
  day1StartTimeIst: 'TODO_DAY1_START_TIME_IST',
  day2EndTimeIst: 'TODO_DAY2_END_TIME_IST',
  venueAddress: 'Pimpri Chinchwad College of Engineering (PCCOE), Pune',
  // Exact URLs from event-details-TEMPLATE.md (see README.md note on Maps & Brochure URLs)
  googleMapsUrl: 'https://www.instagram.com/pccoe_owasp?jplx=MXZiODg5c2htM3p4Yw==',
  mainRegistrationUrl:
    'https://unstop.com/hackathons/byteme-ctf-pimpri-chinchwad-college-of-engineering-pccoe-pune-1621442',
  sponsorshipBrochureUrl: 'https://www.instagram.com/pccoe_owasp?jplx=MXZiODg5c2htM3p4Yw==',
  contactEmail: 'narendralomate2@gmail.com',
  taglinePrimary: 'The future is not secure. Make it yours.',
  taglineSecondary: 'Enter the network. Break the limits.',
  taglineTertiary: 'Explore. Exploit. Defend.',
  splashVideo: 'splash',
  socials: {
    instagram: 'https://www.instagram.com/pccoe_owasp?jplx=MXZiODg5c2htM3p4Yw==',
    linkedin: 'TODO_LINKEDIN_URL',
    github: 'TODO_GITHUB_URL',
    x: 'TODO_X_URL',
  },
  creditLine:
    'Character art and glyph (c) their respective owners (Studio Trigger / CD Projekt Red). Fan tribute, non-commercial.',
};
