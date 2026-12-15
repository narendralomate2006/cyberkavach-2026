import React, { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import { EVENTS } from '../data/events';
import { ACTIVE_CHANNELS, CONTACT_EMAIL, GMAIL_COMPOSE_URL, NETWORK_CHANNELS } from '../data/channels';
import { SITE_CONFIG } from '../data/config';
import { useAppState } from '../context/AppStateContext';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'ok' | 'err';
  text: string;
}

const ENCODED_FLAG_PAYLOAD = 'Q1lCRVJLQVZBQ0hfMjAyNl9QQ0NPRV9ORVRSVU5ORVI='; // base64 -> CYBERKAVACH_2026_PCCOE_NETRUNNER
const EXPECTED_FLAG = 'FLAG{CYBERKAVACH_2026_PCCOE_NETRUNNER}';

export const JackInTerminal: React.FC = () => {
  const {
    terminalOpen,
    setTerminalOpen,
    selectStageEvent,
    setStageMode,
    openJackInWithEvent,
    scrollToSection,
  } = useAppState();

  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: 'ok',
      text: 'OWASP_PCCOE JACK-IN SHELL v2.6 READY. Type "help" to list commands.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(2);

  // Plant subtle CTF base64 clue in DOM dataset & console on initial load
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.netrunnerTrace = ENCODED_FLAG_PAYLOAD;
    }
    if (typeof console !== 'undefined' && console.info) {
      console.info(
        `%c[CYBERKAVACH_2026 ICE] Trace token=${ENCODED_FLAG_PAYLOAD} -> submit in terminal with: flag FLAG{...}`,
        'color:#00F0FF;background:#050608;padding:3px 6px;'
      );
    }
  }, []);

  useEffect(() => {
    if (terminalOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [terminalOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const pushLines = (entries: Array<Omit<TerminalLine, 'id'>>) => {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({ ...entry, id: seqRef.current++ })),
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    const nextOut: Array<Omit<TerminalLine, 'id'>> = [
      { kind: 'cmd', text: `edgerunner@nightcity-pccoe:~$ ${trimmed}` },
    ];

    if (cmd === 'help') {
      nextOut.push(
        { kind: 'ok', text: 'Available commands:' },
        { kind: 'out', text: '  events          List all 9 CyberKavach events (slugs + numbers)' },
        { kind: 'out', text: '  goto <slug|1-9> Jump to an event stage inside Night City' },
        { kind: 'out', text: '  map             Switch Night City stage to sector skyline map' },
        { kind: 'out', text: '  date            Show confirmed event dates and venue' },
        { kind: 'out', text: '  register        Open the Jack-In queue & registration drawer' },
        { kind: 'out', text: '  sponsor         Jump to sponsorship / backer section' },
        { kind: 'out', text: '  socials         List all active OWASP PCCOE channels' },
        { kind: 'out', text: '  discord / whatsapp / insta / linkedin / mail' },
        { kind: 'out', text: '  whoami          Print operator session identity' },
        { kind: 'out', text: '  flag [FLAG{..}] Show CTF clue or verify captured flag' },
        { kind: 'out', text: '  clear / exit    Clear terminal or close shell' }
      );
    } else if (cmd === 'events') {
      EVENTS.forEach((ev) => {
        nextOut.push({
          kind: 'out',
          text: `  [0${ev.order}] ${ev.slug.padEnd(18, ' ')} :: ${ev.title} (${ev.districtName})`,
        });
      });
    } else if (cmd === 'goto') {
      const targetEv =
        EVENTS.find((ev) => String(ev.order) === arg || ev.slug === arg.toLowerCase()) || null;
      if (targetEv) {
        nextOut.push({ kind: 'ok', text: `Routing to Sector 0${targetEv.order} (${targetEv.title})...` });
        selectStageEvent(targetEv.slug, true);
        setTerminalOpen(false);
        scrollToSection('night-city');
      } else {
        nextOut.push({ kind: 'err', text: `Unknown district "${arg}". Run "events" to inspect slugs.` });
      }
    } else if (cmd === 'map') {
      setStageMode('map');
      setTerminalOpen(false);
      scrollToSection('night-city');
      nextOut.push({ kind: 'ok', text: 'Switching Night City stage to SECTOR MAP...' });
    } else if (cmd === 'date') {
      nextOut.push({
        kind: 'ok',
        text: `${SITE_CONFIG.datesDisplay} · ${SITE_CONFIG.venueAddress}`,
      });
    } else if (cmd === 'register') {
      setTerminalOpen(false);
      openJackInWithEvent();
      nextOut.push({ kind: 'ok', text: 'Opening Jack-In registration queue...' });
    } else if (cmd === 'sponsor') {
      setTerminalOpen(false);
      scrollToSection('crew');
      nextOut.push({ kind: 'ok', text: 'Jumping to Backers & Sponsorships...' });
    } else if (cmd === 'socials') {
      nextOut.push({ kind: 'ok', text: 'Active OWASP PCCOE Network Channels:' });
      ACTIVE_CHANNELS.forEach((ch) => {
        nextOut.push({ kind: 'out', text: `  ${ch.name.padEnd(18, ' ')} -> ${ch.url}` });
      });
    } else if (cmd === 'discord') {
      const ch = NETWORK_CHANNELS.find((c) => c.id === 'discord');
      if (ch) nextOut.push({ kind: 'ok', text: `Discord (${ch.description}): ${ch.url}` });
    } else if (cmd === 'whatsapp') {
      const waC = NETWORK_CHANNELS.find((c) => c.id === 'whatsapp-channel');
      const waG = NETWORK_CHANNELS.find((c) => c.id === 'whatsapp-group');
      if (waC) nextOut.push({ kind: 'ok', text: `WhatsApp Channel: ${waC.url}` });
      if (waG) nextOut.push({ kind: 'out', text: `WhatsApp Group:   ${waG.url}` });
    } else if (cmd === 'insta' || cmd === 'instagram') {
      const ch = NETWORK_CHANNELS.find((c) => c.id === 'instagram');
      if (ch) nextOut.push({ kind: 'ok', text: `Instagram: ${ch.url}` });
    } else if (cmd === 'linkedin') {
      const ch = NETWORK_CHANNELS.find((c) => c.id === 'linkedin');
      if (ch) nextOut.push({ kind: 'ok', text: `LinkedIn: ${ch.url}` });
    } else if (cmd === 'mail' || cmd === 'email') {
      nextOut.push(
        { kind: 'ok', text: `Email: ${CONTACT_EMAIL}` },
        { kind: 'out', text: `Gmail Compose: ${GMAIL_COMPOSE_URL}` }
      );
    } else if (cmd === 'whoami') {
      nextOut.push({
        kind: 'out',
        text: 'uid=2026(edgerunner) gid=1337(owasp_pccoe) sector=pccoe_pune',
      });
    } else if (cmd === 'sudo') {
      nextOut.push({
        kind: 'err',
        text: 'Permission denied, choom. Check DevTools console or <html data-netrunner-trace> for ICE bypass.',
      });
    } else if (cmd === 'flag') {
      if (!arg) {
        nextOut.push({
          kind: 'out',
          text: `Clue: decode base64(document.documentElement.dataset.netrunnerTrace) -> submit as: flag FLAG{...}`,
        });
      } else if (arg.trim().toUpperCase() === EXPECTED_FLAG) {
        nextOut.push({
          kind: 'ok',
          text: `ICE BREACHED! Verified ${EXPECTED_FLAG}. Respect, netrunner.`,
        });
      } else {
        nextOut.push({
          kind: 'err',
          text: 'Invalid hash. Hint: base64 decode the data-netrunner-trace attribute on <html>.',
        });
      }
    } else if (cmd === 'clear') {
      setLines([]);
      return;
    } else if (cmd === 'exit' || cmd === 'quit') {
      setTerminalOpen(false);
      return;
    } else {
      nextOut.push({
        kind: 'err',
        text: `Command not found: "${cmd}". Type "help" for available commands.`,
      });
    }

    pushLines(nextOut);
  };

  if (!terminalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CyberKavach Jack-In Command Terminal"
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={() => setTerminalOpen(false)}
    >
      <div
        className="w-full max-w-2xl panel-plate border-2 border-[#00F0FF]/70 bg-[#050608] shadow-[0_0_40px_rgba(0,240,255,0.28)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal Header Bar */}
        <div className="px-4 py-2.5 bg-[#0B0F14] border-b border-white/15 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono-hud text-xs text-[#00F0FF]">
            <TerminalIcon className="w-4 h-4" aria-hidden="true" />
            <span>JACK_IN_SHELL &bull; OWASP_PCCOE</span>
          </div>
          <button
            type="button"
            onClick={() => setTerminalOpen(false)}
            aria-label="Close terminal"
            className="p-1.5 text-[#A6B4C4] hover:text-[#FF2E88] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollback Buffer */}
        <div className="p-4 h-72 overflow-y-auto font-mono-hud text-xs sm:text-sm space-y-1.5">
          {lines.map((line) => (
            <div
              key={line.id}
              className={
                line.kind === 'cmd'
                  ? 'text-[#FCEE0A]'
                  : line.kind === 'ok'
                    ? 'text-[#0CFF0E]'
                    : line.kind === 'err'
                      ? 'text-[#FF2E88]'
                      : 'text-[#EEF2F6]'
              }
            >
              {line.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Command Prompt Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
          className="px-4 py-3 border-t border-white/15 bg-[#0B0F14] flex items-center gap-2 font-mono-hud text-xs sm:text-sm"
        >
          <span className="text-[#00F0FF] shrink-0">edgerunner@pccoe:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type help, events, goto questcon-ctf, flag..."
            aria-label="Terminal command input"
            className="w-full bg-transparent text-white placeholder-[#A6B4C4]/50 focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
};
