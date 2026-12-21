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
  // Unified official CyberKavach 2026 dates: 26–27 December 2026
  datesDisplay: '26 – 27 Dec 2026',
  datesConfirmNote: 'Official dates: 26–27 December 2026',
  eventStartIso: '2026-12-26T09:00:00+05:30',
  eventEndIso: '2026-12-27T18:00:00+05:30',
  day1StartTimeIst: 'TODO_DAY1_START_TIME_IST',
  day2EndTimeIst: 'TODO_DAY2_END_TIME_IST',
  venueAddress: 'Pimpri Chinchwad College of Engineering (PCCOE), Pune',
  // Exact URLs from event-details-TEMPLATE.md (see README.md note on Maps & Brochure URLs)
  googleMapsUrl: 'https://www.instagram.com/pccoe_owasp?jplx=MXZiODg5c2htM3p4Yw==',
  mainRegistrationUrl:
    'https://questcon.ctf7.com/',
  sponsorshipBrochureUrl: 'https://www.instagram.com/pccoe_owasp/',
  contactEmail: 'owasp@pccoepune.org',
  taglinePrimary: 'The future is not secure. Make it yours.',
  taglineSecondary: 'Enter the network. Break the limits.',
  taglineTertiary: 'Explore. Exploit. Defend.',
  splashVideo: 'splash',
  socials: {
    instagram: 'https://www.instagram.com/pccoe_owasp/',
    linkedin: 'https://www.linkedin.com/company/owasp-student-chapter-pccoe/',
    github: 'TODO_GITHUB_URL',
    x: 'TODO_X_URL',
  },
  creditLine:
    'Character art and glyph (c) their respective owners (Studio Trigger / CD Projekt Red). Fan tribute, non-commercial.',
};
