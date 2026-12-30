import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  QrCode,
  Radio,
  Send,
} from 'lucide-react';
import {
  ACTIVE_CHANNELS,
  CONTACT_EMAIL,
  GMAIL_COMPOSE_URL,
  type NetworkChannel,
} from '../data/channels';
import { SITE_CONFIG } from '../data/config';
import { isTodo } from '../data/helpers';
import { FIXER_LINES } from '../data/fixerLines';
import { useAppState } from '../context/AppStateContext';
import { sfx } from '../utils/sfx.js';
import { CharacterHoloStage } from './CharacterHoloStage';
import { CyberHeading } from './CyberpunkTitle';
import { ChannelIcon } from './ChannelIcon';

const PRIMARY_IDS = new Set(['discord', 'whatsapp-channel', 'instagram', 'linkedin', 'email']);

function toHexPreview(text: string): string {
  if (!text.trim()) return '00 00 00 00 • AWAITING SIGNAL';
  return text
    .slice(0, 28)
    .split('')
    .map((ch) => ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');
}

export const FixerBooth: React.FC = () => {
  const { fxPaused, reducedMotion } = useAppState();

  const primaryShards = useMemo(
    () => ACTIVE_CHANNELS.filter((c) => PRIMARY_IDS.has(c.id)),
    []
  );
  const secondaryShards = useMemo(
    () => ACTIVE_CHANNELS.filter((c) => !PRIMARY_IDS.has(c.id)),
    []
  );

  const [activeShard, setActiveShard] = useState<NetworkChannel>(
    () => primaryShards[0] || ACTIVE_CHANNELS[0]
  );
  const [scanning, setScanning] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lineIdx, setLineIdx] = useState(0);

  // Send a signal console
  const [senderName, setSenderName] = useState('');
  const [senderMsg, setSenderMsg] = useState('');

  // QR generator
  const qrTargets = useMemo(() => {
    const wa = ACTIVE_CHANNELS.find((c) => c.id === 'whatsapp-channel');
    const dc = ACTIVE_CHANNELS.find((c) => c.id === 'discord');
    const ig = ACTIVE_CHANNELS.find((c) => c.id === 'instagram');
    return [wa, dc, ig].filter((x): x is NetworkChannel => Boolean(x));
  }, []);
  const [qrTabId, setQrTabId] = useState<string>(() => qrTargets[0]?.id || 'whatsapp-channel');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const activeQrChannel = qrTargets.find((c) => c.id === qrTabId) || qrTargets[0];

  useEffect(() => {
    if (!activeQrChannel) return;
    let cancelled = false;
    QRCode.toDataURL(activeQrChannel.url, {
      width: 220,
      margin: 2,
      color: {
        dark: '#00F0FF',
        light: '#050608',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeQrChannel]);

  const insertShard = (shard: NetworkChannel) => {
    sfx.playUiSwitch();
    setActiveShard(shard);
    setLineIdx((prev) => (prev + 1) % FIXER_LINES.length);
    if (!reducedMotion && !fxPaused) {
      setScanning(true);
      window.setTimeout(() => setScanning(false), 480);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2400);
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      sfx.playCommsMsg();
      setCopiedId(id);
      showToast('Copied to clipboard');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const plainSubject = senderName.trim()
    ? `CyberKavach 2027 enquiry from ${senderName.trim()}`
    : 'CyberKavach 2027 enquiry';
  const plainBody = `From: ${senderName.trim() || 'Operator'}\n\n${senderMsg.trim() || 'Hello OWASP PCCOE team,'}`;
  const composeSubject = encodeURIComponent(plainSubject);
  const composeBody = encodeURIComponent(plainBody);
  const gmailTransmitUrl = `https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${encodeURIComponent(
    CONTACT_EMAIL
  )}&su=${composeSubject}&body=${composeBody}`;
  const mailtoTransmitUrl = `mailto:${CONTACT_EMAIL}?subject=${composeSubject}&body=${composeBody}`;
  const mapsUrl =
    SITE_CONFIG.googleMapsUrl && !isTodo(SITE_CONFIG.googleMapsUrl)
      ? SITE_CONFIG.googleMapsUrl
      : 'https://www.google.com/maps/search/?api=1&query=Pimpri+Chinchwad+College+of+Engineering+Pune';

  return (
    <div id="contact" className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-[0.22em]">
            SECTOR-07 BOOTH • COMMS &amp; DISPATCH
          </div>
          <CyberHeading as="h2" sizeClass="text-3xl sm:text-5xl">
            CONTACT
          </CyberHeading>
        </div>
        <div className="font-mono-hud text-xs text-[#A6B4C4]">
          DRAG OR TAP A DATA SHARD INTO THE READER
        </div>
      </div>

      {/* Main Fixer's Booth Scene */}
      <div className="relative w-full min-h-[620px] border border-[#00F0FF]/35 bg-[#050608] overflow-hidden">
        {/* Booth Backdrop */}
        <img
          src="./assets/contact/contact-booth-bg.webp"
          alt="Neon-lit fixer booth interior"
          className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/45 to-[#050608]/75 pointer-events-none"
        />

        {/* Ambient scanline + neon COMMS sign (stops on Pause FX / reduced motion) */}
        {!fxPaused && !reducedMotion && (
          <div
            aria-hidden="true"
            className="hud-scanlines absolute inset-0 opacity-25 pointer-events-none"
          />
        )}
        <div
          className={`absolute top-3 right-4 sm:top-4 sm:right-5 z-20 px-2.5 sm:px-3 py-1 border border-[#FF2E88]/70 bg-[#050608]/90 font-cyber text-xs sm:text-sm tracking-widest text-[#FF2E88] shadow-[0_0_16px_rgba(255,46,136,0.45)] ${
            !fxPaused && !reducedMotion ? 'animate-[pulse_3s_ease-in-out_infinite]' : ''
          }`}
        >
          COMMS • LIVE
        </div>

        {/* Booth Grid: Left/Centre Maine + Counter Shards | Right Shard Reader */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-14 sm:pt-12 lg:pt-8 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end min-h-[620px]">
          {/* Left-Centre: Maine behind the counter + Shards */}
          <div className="lg:col-span-7 flex flex-col justify-end relative">
            {/* Maine Speech Bubble */}
            <button
              type="button"
              onClick={() => {
                sfx.playUiSwitch();
                setLineIdx((prev) => (prev + 1) % FIXER_LINES.length);
              }}
              className="panel-hud self-start max-w-md p-3.5 text-left border-l-4 border-[#F29A2E] mb-3 cursor-pointer hover:border-[#00F0FF] transition-colors z-30"
            >
              <div className="font-mono-hud text-xs text-[#F29A2E] uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                <span>MAINE • FIXER (CLICK TO TALK)</span>
              </div>
              <p className="text-sm sm:text-base text-[#EEF2F6] mt-1">
                &ldquo;{FIXER_LINES[lineIdx]}&rdquo;
              </p>
            </button>

            {/* Maine in autonomous Sandevistan pseudo-3D behind counter */}
            <div className="relative h-[360px] sm:h-[410px] flex items-end justify-center lg:justify-start lg:pl-4 overflow-hidden">
              <CharacterHoloStage
                character="maine"
                accentHex="#F29A2E"
                showInfoCard={false}
                heightClass="h-[360px] sm:h-[410px]"
                onTalk={() => setLineIdx((prev) => (prev + 1) % FIXER_LINES.length)}
              />
            </div>

            {/* Foreground Counter Bar with Primary & Secondary Data Shards */}
            <div className="relative z-20 -mt-3 bg-[#080C12]/95 border-t-2 border-[#00F0FF]/60 p-4 shadow-2xl space-y-3">
              <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-wider">
                PRIMARY SHARDS
              </div>
              <div className="flex flex-wrap gap-2">
                {primaryShards.map((ch) => {
                  const isActive = activeShard?.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', ch.id)}
                      onClick={() => insertShard(ch)}
                      style={{ borderColor: isActive ? '#FFEC00' : ch.accentHex }}
                      className={`px-3 py-2 font-mono-hud text-xs uppercase tracking-wider border min-h-[40px] cursor-pointer transition-all inline-flex items-center gap-2.5 hover:brightness-125 hover:-translate-y-0.5 ${
                        isActive
                          ? 'bg-[#FFEC00] text-[#050608] font-bold shadow-[0_0_14px_rgba(255,236,0,0.45)]'
                          : 'bg-[#0B0F14] text-white hover:bg-white/10'
                      }`}
                    >
                      <ChannelIcon id={ch.id} className="w-4 h-4 shrink-0" />
                      <span>{ch.shortName}</span>
                    </button>
                  );
                })}
              </div>

              {secondaryShards.length > 0 && (
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                  <span className="font-mono-hud text-[11px] text-[#A6B4C4] uppercase mr-1">
                    SHELF 02:
                  </span>
                  {secondaryShards.map((ch) => {
                    const isActive = activeShard?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', ch.id)}
                        onClick={() => insertShard(ch)}
                        className={`px-2.5 py-1.5 font-mono-hud text-xs uppercase border cursor-pointer transition-all inline-flex items-center gap-2.5 hover:brightness-125 hover:-translate-y-0.5 ${
                          isActive
                            ? 'bg-[#00F0FF] text-[#050608] border-[#00F0FF] font-bold'
                            : 'bg-[#050608] text-[#A6B4C4] border-white/20 hover:text-white hover:border-[#00F0FF]'
                        }`}
                      >
                        <ChannelIcon id={ch.id} className="w-3.5 h-3.5 shrink-0" />
                        <span>{ch.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Shard Reader Device (Magnetic Drop Target + Snap Feedback) */}
          <div className="lg:col-span-5 flex flex-col justify-end">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const id = e.dataTransfer.getData('text/plain');
                const found = ACTIVE_CHANNELS.find((c) => c.id === id);
                if (found) {
                  insertShard(found);
                  showToast(`Shard loaded: ${found.shortName}`);
                }
              }}
              className={`panel-hud p-5 space-y-4 relative overflow-hidden shadow-2xl transition-all duration-200 ${
                isDragOver
                  ? 'border-2 border-dashed border-[#FFEC00] scale-[1.01] shadow-[0_0_28px_rgba(255,236,0,0.35)]'
                  : 'border-2 border-[#00F0FF]/55'
              }`}
            >
              {scanning && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-[#FFEC00] shadow-[0_0_16px_#FFEC00] animate-bounce"
                />
              )}
              <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                <span className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-widest">
                  SHARD READER • DECODED
                </span>
                <span className="font-mono-hud text-xs text-[#0CFF0E]">
                  {scanning ? 'SCANNING...' : 'READY'}
                </span>
              </div>

              {activeShard && (
                <div className="space-y-3">
                  <div
                    className="font-cyber text-2xl uppercase flex items-center gap-2.5"
                    style={{ color: activeShard.accentHex }}
                  >
                    <ChannelIcon id={activeShard.id} className="w-6 h-6 shrink-0" />
                    <span>{activeShard.name}</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#EEF2F6]">
                    {activeShard.description}
                  </p>
                  <div className="font-mono-hud text-xs text-[#A6B4C4] break-all bg-[#050608] px-3 py-2 border border-white/10">
                    {activeShard.id === 'email' ? CONTACT_EMAIL : activeShard.url}
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <a
                      href={activeShard.id === 'email' ? GMAIL_COMPOSE_URL : activeShard.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${activeShard.name} — ${activeShard.description}`}
                      className="cyber-btn cyber-btn-primary w-full sm:w-auto font-cyber uppercase tracking-wider"
                    >
                      <span>OPEN</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          activeShard.id === 'email' ? CONTACT_EMAIL : activeShard.url,
                          activeShard.id
                        )
                      }
                      className="px-4 py-2.5 border border-[#00F0FF]/55 bg-[#050608] hover:bg-[#00F0FF]/15 text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === activeShard.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0CFF0E]" aria-hidden="true" />
                          <span className="text-[#0CFF0E]">COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>COPY</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Booth Consoles: Send a Signal + Dead-Drop Map + Scan to Jack In (QR) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Send a Signal Console */}
        <div className="lg:col-span-5 panel-plate p-5 border border-white/15 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-hud text-xs text-[#FF2E88] uppercase tracking-widest">
              SEND A SIGNAL • ENCRYPTED
            </span>
            <span className="font-mono-hud text-xs text-[#A6B4C4]">{CONTACT_EMAIL}</span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your Name / Handle"
              aria-label="Your Name"
              className="w-full px-3 py-2.5 bg-[#050608] border border-white/20 focus:border-[#00F0FF] text-sm text-white outline-none"
            />
            <textarea
              rows={3}
              value={senderMsg}
              onChange={(e) => setSenderMsg(e.target.value)}
              placeholder="Message for OWASP PCCOE..."
              aria-label="Message"
              className="w-full px-3 py-2.5 bg-[#050608] border border-white/20 focus:border-[#00F0FF] text-sm text-white outline-none resize-none"
            />
            <div className="px-3 py-2 bg-[#050608] border border-[#00F0FF]/25 font-mono-hud text-[11px] text-[#0CFF0E] truncate">
              HEX: {toHexPreview(senderMsg || senderName)}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={gmailTransmitUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!senderName.trim() && !senderMsg.trim()) {
                  e.preventDefault();
                  sfx.playUiSwitch();
                  showToast('Enter your name or message first');
                  return;
                }
                navigator.clipboard?.writeText(plainBody).catch(() => {});
                sfx.playCommsMsg();
                showToast('Message copied & opening Gmail compose');
              }}
              aria-label={`Transmit message via Gmail to ${CONTACT_EMAIL}`}
              className="cyber-btn cyber-btn-magenta w-full sm:w-auto font-cyber uppercase tracking-wider"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>TRANSMIT</span>
            </a>
            <a
              href={mailtoTransmitUrl}
              aria-label={`Send via default mail app to ${CONTACT_EMAIL}`}
              className="px-3.5 py-2.5 border border-white/25 bg-[#050608] hover:border-[#00F0FF] text-white font-mono-hud text-xs uppercase min-h-[44px] inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>MAILTO</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopy(plainBody, 'console-msg')}
              className="px-3.5 py-2.5 border border-[#00F0FF]/45 bg-[#050608] hover:border-[#00F0FF] text-[#00F0FF] font-mono-hud text-xs uppercase min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'console-msg' ? 'MSG COPIED' : 'COPY MSG'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy(CONTACT_EMAIL, 'console-email')}
              className="px-3.5 py-2.5 border border-[#FFEC00]/40 bg-[#050608] text-[#FFEC00] font-mono-hud text-xs uppercase min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'console-email' ? 'COPIED' : 'COPY EMAIL'}
            </button>
          </div>
        </div>

        {/* Dead-Drop Campus Map */}
        <div className="lg:col-span-4 panel-plate p-5 border border-white/15 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-widest flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>DEAD-DROP MAP • PCCOE</span>
            </div>
            <p className="text-sm text-[#EEF2F6]">{SITE_CONFIG.venueAddress}</p>
          </div>

          {/* Stylized Neon Grid Campus Radar */}
          <div className="relative h-32 bg-[#050608] border border-[#00F0FF]/30 overflow-hidden flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #00F0FF 1px, transparent 1px), linear-gradient(to bottom, #00F0FF 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
            <div className="relative flex items-center justify-center">
              <span className="w-10 h-10 rounded-full bg-[#FF2E88]/25 animate-ping absolute" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#FFEC00] border-2 border-[#050608] relative z-10" />
            </div>
            <span className="absolute bottom-2 left-2.5 font-mono-hud text-[11px] text-[#00F0FF]">
              18.6517&deg; N, 73.7616&deg; E
            </span>
          </div>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open PCCOE Campus in Google Maps"
            className="chamfer-btn w-full py-2.5 px-4 bg-[#00F0FF] hover:bg-[#4ff5ff] text-[#050608] font-cyber text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center justify-center gap-1.5"
          >
            <span>NAVIGATE</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Scan to Jack In (QR Generator) */}
        <div className="lg:col-span-3 panel-plate p-5 border border-white/15 flex flex-col justify-between gap-3">
          <div className="font-mono-hud text-xs text-[#FFEC00] uppercase tracking-widest flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
            <span>SCAN TO JACK IN</span>
          </div>

          <div className="flex gap-1.5">
            {qrTargets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setQrTabId(t.id)}
                className={`px-2 py-1 font-mono-hud text-[11px] uppercase border cursor-pointer flex-1 ${
                  qrTabId === t.id
                    ? 'bg-[#FFEC00] text-[#050608] border-[#FFEC00] font-bold'
                    : 'bg-[#050608] text-[#A6B4C4] border-white/20'
                }`}
              >
                {t.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center bg-[#050608] border border-white/15 p-2.5">
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt={`QR code for ${activeQrChannel?.name || 'CyberKavach'}`}
                width={140}
                height={140}
                className="w-[140px] h-[140px]"
              />
            )}
          </div>

          {qrDataUrl && activeQrChannel && (
            <a
              href={qrDataUrl}
              download={`cyberkavach-${activeQrChannel.id}-qr.png`}
              onClick={() => showToast(`Downloaded ${activeQrChannel.shortName} QR`)}
              className="w-full py-2 px-3 border border-[#00F0FF]/50 bg-[#050608] hover:bg-[#00F0FF]/15 text-[#00F0FF] font-mono-hud text-xs uppercase min-h-[40px] inline-flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>DOWNLOAD PNG</span>
            </a>
          )}
        </div>
      </div>

      {/* Non-intrusive Booth Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[90] px-4 py-2.5 bg-[#050811]/95 border border-[#0CFF0E]/70 text-[#0CFF0E] font-mono-hud text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(12,255,14,0.3)]"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
};
