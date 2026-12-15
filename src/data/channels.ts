export type ChannelId =
  | 'whatsapp-channel'
  | 'whatsapp-group'
  | 'discord'
  | 'instagram'
  | 'linkedin'
  | 'substack'
  | 'medium'
  | 'website'
  | 'email';

export interface NetworkChannel {
  id: ChannelId;
  name: string;
  shortName: string;
  description: string;
  url: string;
  accentHex: string;
  hidden?: boolean;
  isEmail?: boolean;
}

export const CONTACT_EMAIL = 'owasp@pccoepune.org';
export const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
  CONTACT_EMAIL
)}`;

/**
 * Single source of truth for CyberKavach / OWASP PCCOE community channels.
 * WhatsApp Channel is ordered first for "Follow for updates".
 * Medium stays hidden until its public profile URL is provided.
 */
export const NETWORK_CHANNELS: NetworkChannel[] = [
  {
    id: 'whatsapp-channel',
    name: 'WhatsApp Channel',
    shortName: 'WA Channel',
    description: 'Official updates',
    url: 'https://whatsapp.com/channel/0029Vb9BjZj11ulYGdBYyq35',
    accentHex: '#25D366',
  },
  {
    id: 'whatsapp-group',
    name: 'WhatsApp Group',
    shortName: 'WA Group',
    description: 'Community chat',
    url: 'https://chat.whatsapp.com/E8QvjRPKpu901NczkOG0nh',
    accentHex: '#0CFF0E',
  },
  {
    id: 'discord',
    name: 'Discord',
    shortName: 'Discord',
    description: 'Community and CTF teams',
    url: 'https://discord.gg/ucs7zqR78U',
    accentHex: '#5865F2',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    shortName: 'Instagram',
    description: 'Behind the scenes',
    url: 'https://www.instagram.com/pccoe_owasp/',
    accentHex: '#FF2E88',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    shortName: 'LinkedIn',
    description: 'News',
    url: 'https://www.linkedin.com/company/owasp-student-chapter-pccoe/',
    accentHex: '#0A66C2',
  },
  {
    id: 'substack',
    name: 'Substack',
    shortName: 'Substack',
    description: 'Articles',
    url: 'https://substack.com/@owasppccoe',
    accentHex: '#FF6719',
  },
  {
    id: 'medium',
    name: 'Medium',
    shortName: 'Medium',
    description: 'Articles',
    url: 'https://medium.com/me/following-feed/writers/5196284c059f',
    accentHex: '#EEF2F6',
    hidden: true,
  },
  {
    id: 'website',
    name: 'Chapter Website',
    shortName: 'Website',
    description: 'OWASP PCCOE portal',
    url: 'https://owasppccoe.vercel.app/',
    accentHex: '#00F0FF',
  },
  {
    id: 'email',
    name: 'Email',
    shortName: 'Email',
    description: CONTACT_EMAIL,
    url: `mailto:${CONTACT_EMAIL}`,
    accentHex: '#FCEE0A',
    isEmail: true,
  },
];

export const ACTIVE_CHANNELS = NETWORK_CHANNELS.filter((c) => !c.hidden);
export const SOCIAL_ONLY_CHANNELS = ACTIVE_CHANNELS.filter((c) => !c.isEmail);
