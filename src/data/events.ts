import { isTodo } from './helpers';

export type CharacterId = 'david' | 'lucy' | 'rebecca' | 'maine' | 'crew';
export type EventStatus = 'Open' | 'Closed' | 'Coming soon' | 'TODO_STATUS';
export type SceneMood = 'yellow-dawn' | 'night-neon' | 'data-tunnel';

export interface CyberEvent {
  slug: string;
  order: number;
  title: string;
  districtName: string;
  pitch: string;
  guideLines: string[];
  guideCharacter: CharacterId;
  mood: SceneMood;
  accentHex: string;
  isFlagship?: boolean;
  day: string;
  timeIst: string;
  venueHall: string;
  whoCanJoin: string;
  teamSize: string;
  fee: string;
  deadline: string;
  status: EventStatus;
  registerUrl: string;
  whatHappens: string;
  rules: string;
  prizes: string;
  whatToBring: string;
  coordinator: string;
  extras?: {
    type: 'speaker' | 'ctf' | 'talent';
    details: string;
  };
}

export const EVENTS: CyberEvent[] = [
  {
    slug: 'inauguration',
    order: 1,
    title: 'Inauguration',
    districtName: 'Gate Opening',
    pitch: 'Opening ceremonial keynote booting the month-long CyberKavach grid at PCCOE.',
    guideLines: [
      'System cold-boot starts here. Grab your operator badge early.',
      'Opening signal goes out across all nine Night City districts.',
      'Stay locked in once the main stage lights fire.',
    ],
    guideCharacter: 'maine',
    mood: 'yellow-dawn',
    accentHex: '#FCEE0A',
    day: 'TODO_INAUGURATION_DAY',
    timeIst: 'TODO_INAUGURATION_TIME_IST',
    venueHall: 'TODO_INAUGURATION_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_INAUGURATION_TEAM_SIZE',
    fee: 'TODO_INAUGURATION_FEE',
    deadline: 'TODO_INAUGURATION_DEADLINE',
    status: 'TODO_STATUS',
    registerUrl: '',
    whatHappens: 'TODO_INAUGURATION_WHAT_HAPPENS',
    rules: 'TODO_INAUGURATION_RULES',
    prizes: 'TODO_INAUGURATION_PRIZES',
    whatToBring: 'TODO_INAUGURATION_WHAT_TO_BRING',
    coordinator: 'TODO_INAUGURATION_COORDINATOR',
  },
  {
    slug: 'school-session',
    order: 2,
    title: 'School Session',
    districtName: 'Rookie Academy',
    pitch: 'Interactive cyber-hygiene and digital safety briefing tailored for school students.',
    guideLines: [
      'First run on the net? Watch how attackers spoof everyday links.',
      'No chrome required—sharp eyes beat every phishing trap.',
      'Start smart before stepping into deeper grid sectors.',
    ],
    guideCharacter: 'david',
    mood: 'night-neon',
    accentHex: '#FCEE0A',
    day: 'TODO_SCHOOL_SESSION_DAY',
    timeIst: 'TODO_SCHOOL_SESSION_TIME_IST',
    venueHall: 'TODO_SCHOOL_SESSION_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_SCHOOL_SESSION_TEAM_SIZE',
    fee: 'TODO_SCHOOL_SESSION_FEE',
    deadline: 'TODO_SCHOOL_SESSION_DEADLINE',
    status: 'TODO_STATUS',
    registerUrl: '',
    whatHappens: 'TODO_SCHOOL_SESSION_WHAT_HAPPENS',
    rules: 'TODO_SCHOOL_SESSION_RULES',
    prizes: 'TODO_SCHOOL_SESSION_PRIZES',
    whatToBring: 'TODO_SCHOOL_SESSION_WHAT_TO_BRING',
    coordinator: 'TODO_SCHOOL_SESSION_COORDINATOR',
  },
  {
    slug: 'college-session',
    order: 3,
    title: 'College Session',
    districtName: 'Campus Net',
    pitch: 'Applied cybersecurity session bridging classroom theory with live AppSec threats.',
    guideLines: [
      'Real-world attack surfaces go way beyond textbook slides.',
      'See how broken auth and leaky APIs open up whole networks.',
      'Bring your laptop curiosity—defenders think like breacher crews.',
    ],
    guideCharacter: 'david',
    mood: 'night-neon',
    accentHex: '#00F0FF',
    day: 'TODO_COLLEGE_SESSION_DAY',
    timeIst: 'TODO_COLLEGE_SESSION_TIME_IST',
    venueHall: 'TODO_COLLEGE_SESSION_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_COLLEGE_SESSION_TEAM_SIZE',
    fee: 'TODO_COLLEGE_SESSION_FEE',
    deadline: 'TODO_COLLEGE_SESSION_DEADLINE',
    status: 'TODO_STATUS',
    registerUrl: '',
    whatHappens: 'TODO_COLLEGE_SESSION_WHAT_HAPPENS',
    rules: 'TODO_COLLEGE_SESSION_RULES',
    prizes: 'TODO_COLLEGE_SESSION_PRIZES',
    whatToBring: 'TODO_COLLEGE_SESSION_WHAT_TO_BRING',
    coordinator: 'TODO_COLLEGE_SESSION_COORDINATOR',
  },
  {
    slug: 'linux',
    order: 4,
    title: 'Linux',
    districtName: 'Root Access',
    pitch: 'Hands-on Linux shell, permissions, and terminal fluency workshop.',
    guideLines: [
      'Everything in the grid answers faster from a clean bash prompt.',
      'Master pipes, processes, and permissions without touching a GUI.',
      'Root access belongs to whoever actually reads the logs.',
    ],
    guideCharacter: 'lucy',
    mood: 'night-neon',
    accentHex: '#00F0FF',
    day: 'TODO_LINUX_DAY',
    timeIst: 'TODO_LINUX_TIME_IST',
    venueHall: 'TODO_LINUX_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_LINUX_TEAM_SIZE',
    fee: 'TODO_LINUX_FEE',
    deadline: 'TODO_LINUX_DEADLINE',
    status: 'TODO_STATUS',
    // Dummy registration link — replace with actual Linux registration form URL
    registerUrl: 'https://example.com/register/linux',
    whatHappens: 'TODO_LINUX_WHAT_HAPPENS',
    rules: 'TODO_LINUX_RULES',
    prizes: 'TODO_LINUX_PRIZES',
    whatToBring: 'TODO_LINUX_WHAT_TO_BRING',
    coordinator: 'TODO_LINUX_COORDINATOR',
  },
  {
    slug: 'speaker-session',
    order: 5,
    title: 'Speaker Session',
    districtName: 'Signal Tower',
    pitch: 'Industry security practitioners decoding real breaches and career paths.',
    guideLines: [
      'Listen close—these operators fight live incidents on the front line.',
      'Good intelligence saves hours of brute-force trial and error.',
      'Take notes on how pros map threat actors under pressure.',
    ],
    guideCharacter: 'maine',
    mood: 'night-neon',
    accentHex: '#C77DFF',
    day: 'TODO_SPEAKER_SESSION_DAY',
    timeIst: 'TODO_SPEAKER_SESSION_TIME_IST',
    venueHall: 'TODO_SPEAKER_SESSION_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_SPEAKER_SESSION_TEAM_SIZE',
    fee: 'TODO_SPEAKER_SESSION_FEE',
    deadline: 'TODO_SPEAKER_SESSION_DEADLINE',
    status: 'TODO_STATUS',
    // Dummy registration link — replace with actual Speaker Session registration form URL
    registerUrl: 'https://example.com/register/speaker-session',
    whatHappens: 'TODO_SPEAKER_SESSION_WHAT_HAPPENS',
    rules: 'TODO_SPEAKER_SESSION_RULES',
    prizes: 'TODO_SPEAKER_SESSION_PRIZES',
    whatToBring: 'TODO_SPEAKER_SESSION_WHAT_TO_BRING',
    coordinator: 'TODO_SPEAKER_SESSION_COORDINATOR',
    extras: {
      type: 'speaker',
      details: 'TODO_SPEAKER_NAMES_TOPICS_BIOS',
    },
  },
  {
    slug: 'questcon-ctf',
    order: 6,
    title: 'QuestCon CTF',
    districtName: 'The Grid',
    pitch: 'Flagship Jeopardy-style Capture The Flag: web, crypto, forensics, and pwn.',
    guideLines: [
      'Deep-net ICE ahead. Read headers, inspect packets, chain the exploit.',
      'Every flag is buried beneath layers—don’t trust client-side checks.',
      'Fastest crew to extract the root hash owns the scoreboard.',
    ],
    guideCharacter: 'lucy',
    mood: 'data-tunnel',
    accentHex: '#00F0FF',
    isFlagship: true,
    day: 'TODO_QUESTCON_CTF_DAY',
    timeIst: 'TODO_QUESTCON_CTF_TIME_IST',
    venueHall: 'TODO_QUESTCON_CTF_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_QUESTCON_CTF_TEAM_SIZE',
    fee: 'TODO_QUESTCON_CTF_FEE',
    deadline: 'TODO_QUESTCON_CTF_DEADLINE',
    status: 'TODO_STATUS',
    registerUrl: 'https://questcon.ctf7.com/',
    whatHappens: 'TODO_QUESTCON_CTF_WHAT_HAPPENS',
    rules: 'TODO_QUESTCON_CTF_RULES',
    prizes: 'TODO_QUESTCON_CTF_PRIZES',
    whatToBring: 'TODO_QUESTCON_CTF_WHAT_TO_BRING',
    coordinator: 'TODO_QUESTCON_CTF_COORDINATOR',
    extras: {
      type: 'ctf',
      details: 'TODO_QUESTCON_CTF_PLATFORM_AND_RULES',
    },
  },
  {
    slug: 'escape-room',
    order: 7,
    title: 'Escape Room',
    districtName: 'Lockdown',
    pitch: 'Timed physical-and-cipher puzzle gauntlet under lockdown countdown pressure.',
    guideLines: [
      'Doors sealed, clock ticking! Crack every cipher before lockdown hits.',
      'Don’t overthink the lock—check under the terminal and team up!',
      'Loudest crew breaks out first, or gets flatlined by the timer.',
    ],
    guideCharacter: 'rebecca',
    mood: 'night-neon',
    accentHex: '#FF4D6D',
    day: 'TODO_ESCAPE_ROOM_DAY',
    timeIst: 'TODO_ESCAPE_ROOM_TIME_IST',
    venueHall: 'TODO_ESCAPE_ROOM_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_ESCAPE_ROOM_TEAM_SIZE',
    fee: 'TODO_ESCAPE_ROOM_FEE',
    deadline: 'TODO_ESCAPE_ROOM_DEADLINE',
    status: 'TODO_STATUS',
    // Dummy registration link — replace with actual Escape Room registration form URL
    registerUrl: 'https://example.com/register/escape-room',
    whatHappens: 'TODO_ESCAPE_ROOM_WHAT_HAPPENS',
    rules: 'TODO_ESCAPE_ROOM_RULES',
    prizes: 'TODO_ESCAPE_ROOM_PRIZES',
    whatToBring: 'TODO_ESCAPE_ROOM_WHAT_TO_BRING',
    coordinator: 'TODO_ESCAPE_ROOM_COORDINATOR',
  },
  {
    slug: 'owasp-got-talent',
    order: 8,
    title: 'OWASP Got Talent',
    districtName: 'Afterlife Stage',
    pitch: 'Open talent showcase where campus builders, hackers, and performers own the spotlight.',
    guideLines: [
      'Kill the terminal tabs for a minute—it’s showtime under neon lights!',
      'Music, lightning demos, comedy, raw skill—bring heat to the stage.',
      'PCCOE crowd decides who runs the Afterlife Stage tonight.',
    ],
    guideCharacter: 'rebecca',
    mood: 'night-neon',
    accentHex: '#FF2E88',
    day: 'TODO_OWASP_GOT_TALENT_DAY',
    timeIst: 'TODO_OWASP_GOT_TALENT_TIME_IST',
    venueHall: 'TODO_OWASP_GOT_TALENT_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_OWASP_GOT_TALENT_TEAM_SIZE',
    fee: 'TODO_OWASP_GOT_TALENT_FEE',
    deadline: 'TODO_OWASP_GOT_TALENT_DEADLINE',
    status: 'TODO_STATUS',
    // Dummy registration link — replace with actual OWASP Got Talent registration form URL
    registerUrl: 'https://example.com/register/owasp-got-talent',
    whatHappens: 'TODO_OWASP_GOT_TALENT_WHAT_HAPPENS',
    rules: 'TODO_OWASP_GOT_TALENT_RULES',
    prizes: 'TODO_OWASP_GOT_TALENT_PRIZES',
    whatToBring: 'TODO_OWASP_GOT_TALENT_WHAT_TO_BRING',
    coordinator: 'TODO_OWASP_GOT_TALENT_COORDINATOR',
    extras: {
      type: 'talent',
      details: 'TODO_OWASP_GOT_TALENT_CATEGORIES_AND_AUDITION',
    },
  },
  {
    slug: 'valedictory',
    order: 9,
    title: 'Valedictory',
    districtName: 'Last Transmission',
    pitch: 'Closing ceremony, winners recognition, and final CyberKavach 2026 sign-off.',
    guideLines: [
      'All districts reporting in—time to tally scores and crown the crew.',
      'A full month in the yellow dawn, and every packet counted.',
      'Stand by for prizes, credits, and the next OWASP PCCOE drop.',
    ],
    guideCharacter: 'crew',
    mood: 'yellow-dawn',
    accentHex: '#FCEE0A',
    day: 'TODO_VALEDICTORY_DAY',
    timeIst: 'TODO_VALEDICTORY_TIME_IST',
    venueHall: 'TODO_VALEDICTORY_VENUE',
    whoCanJoin: 'All',
    teamSize: 'TODO_VALEDICTORY_TEAM_SIZE',
    fee: 'TODO_VALEDICTORY_FEE',
    deadline: 'TODO_VALEDICTORY_DEADLINE',
    status: 'TODO_STATUS',
    registerUrl: '',
    whatHappens: 'TODO_VALEDICTORY_WHAT_HAPPENS',
    rules: 'TODO_VALEDICTORY_RULES',
    prizes: 'TODO_VALEDICTORY_PRIZES',
    whatToBring: 'TODO_VALEDICTORY_WHAT_TO_BRING',
    coordinator: 'TODO_VALEDICTORY_COORDINATOR',
  },
];

export function isRegistrationEnabled(ev: CyberEvent): boolean {
  return Boolean(ev.registerUrl && !isTodo(ev.registerUrl));
}

export const REGISTRABLE_EVENTS: CyberEvent[] = EVENTS.filter(isRegistrationEnabled);
