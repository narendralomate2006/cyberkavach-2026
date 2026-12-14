import type { CyberEvent } from '../data/events';
import { SITE_CONFIG } from '../data/config';
import { isTodo } from '../data/helpers';

function toIcsUtc(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function buildVEventBlock(event: CyberEvent, stamp: string): string {
  const dtStart = toIcsUtc(SITE_CONFIG.eventStartIso);
  const dtEnd = toIcsUtc(SITE_CONFIG.eventEndIso);
  const loc = isTodo(event.venueHall)
    ? SITE_CONFIG.venueAddress
    : `${event.venueHall}, ${SITE_CONFIG.venueAddress}`;
  const desc = isTodo(event.whatHappens)
    ? `${event.title} (${event.districtName}) at ${SITE_CONFIG.eventName}. ${event.pitch}`
    : event.whatHappens.replace(/\n/g, '\\n');

  return [
    'BEGIN:VEVENT',
    `UID:ck26-${event.slug}@owasp-pccoe.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${SITE_CONFIG.eventName} - ${event.title} (${event.districtName})`,
    `LOCATION:${loc}`,
    `DESCRIPTION:${desc}`,
    'END:VEVENT',
  ].join('\r\n');
}

function triggerIcsDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  // Keep blob URL alive long enough for browser download manager to finish reading
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 2000);
}

export function getGoogleCalendarUrl(event?: CyberEvent): string {
  const dtStart = toIcsUtc(SITE_CONFIG.eventStartIso);
  const dtEnd = toIcsUtc(SITE_CONFIG.eventEndIso);
  const title = event
    ? `${SITE_CONFIG.eventName} — ${event.title}`
    : `${SITE_CONFIG.eventName} (${SITE_CONFIG.organiser})`;
  const details = event
    ? `${event.pitch} Register: ${SITE_CONFIG.mainRegistrationUrl}`
    : `CyberKavach 2026 by ${SITE_CONFIG.organiser}. Portal: ${SITE_CONFIG.mainRegistrationUrl}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${dtStart}/${dtEnd}`,
    location: SITE_CONFIG.venueAddress,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadEventIcs(event: CyberEvent): void {
  const stamp = toIcsUtc(new Date().toISOString());
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'METHOD:PUBLISH',
    'PRODID:-//OWASP PCCOE//CyberKavach 2026//EN',
    buildVEventBlock(event, stamp),
    'END:VCALENDAR',
  ].join('\r\n');
  triggerIcsDownload(`cyberkavach-2026-${event.slug}.ics`, ics);
}

export function downloadBundledEventsIcs(events: CyberEvent[]): void {
  if (events.length === 0) return;
  const stamp = toIcsUtc(new Date().toISOString());
  const blocks = events.map((ev) => buildVEventBlock(ev, stamp)).join('\r\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'METHOD:PUBLISH',
    'PRODID:-//OWASP PCCOE//CyberKavach 2026//EN',
    blocks,
    'END:VCALENDAR',
  ].join('\r\n');
  triggerIcsDownload('cyberkavach-2026-my-schedule.ics', ics);
}
