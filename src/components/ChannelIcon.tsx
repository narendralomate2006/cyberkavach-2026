import React from 'react';
import type { ChannelId } from '../data/channels';

interface ChannelIconProps {
  id: ChannelId;
  className?: string;
}

export const ChannelIcon: React.FC<ChannelIconProps> = ({ id, className = 'w-4 h-4 shrink-0' }) => {
  switch (id) {
    case 'whatsapp-channel':
    case 'whatsapp-group':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.25A9.75 9.75 0 0 0 3.55 16.9L2.25 21.75l4.98-1.28A9.75 9.75 0 1 0 12 2.25Z"
            stroke="#4ADE80"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M9.3 8.8c-.2-.45-.4-.46-.6-.47h-.5c-.18 0-.47.07-.72.34-.25.27-.95.92-.95 2.25s.97 2.61 1.1 2.79c.14.18 1.88 3 4.64 4.09 2.29.9 2.75.72 3.25.67.5-.05 1.6-.65 1.82-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.31-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.18-1.35-.81-.72-1.35-1.61-1.51-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.47.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.13-.59-1.46-.83-1.99Z"
            fill="#4ADE80"
          />
        </svg>
      );

    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M19.5 5.4A15.4 15.4 0 0 0 15.7 4.2l-.4.8a14 14 0 0 0-6.6 0l-.4-.8a15.4 15.4 0 0 0-3.8 1.2C2.1 9 1.4 12.5 1.7 16a15.7 15.7 0 0 0 4.7 2.4l1-1.4a9.8 9.8 0 0 1-1.6-.8l.4-.3a11 11 0 0 0 11.6 0l.4.3a9.8 9.8 0 0 1-1.6.8l1 1.4a15.7 15.7 0 0 0 4.7-2.4c.4-4-.7-7.5-2.8-10.6ZM8.9 13.8c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8c.9 0 1.6.8 1.6 1.8s-.7 1.8-1.6 1.8Zm6.2 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8c.9 0 1.6.8 1.6 1.8s-.7 1.8-1.6 1.8Z"
            fill="#818CF8"
          />
        </svg>
      );

    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="igGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="55%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="url(#igGrad)" strokeWidth="2" />
          <circle cx="12" cy="12" r="4" stroke="url(#igGrad)" strokeWidth="2" />
          <circle cx="17.2" cy="6.8" r="1.2" fill="#F472B6" />
        </svg>
      );

    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="#38BDF8" strokeWidth="1.8" />
          <circle cx="8" cy="8.2" r="1.15" fill="#38BDF8" />
          <path d="M8 11v6M12 17v-6m0 2.2c.6-1.2 1.6-1.8 2.8-1.8 1.5 0 2.2 1 2.2 2.7V17" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'substack':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 4h15v2.4h-15V4Zm0 4.4h15v2.4h-15V8.4Zm0 4.4h15V20.5L12 16.4l-7.5 4.1v-7.7Z" fill="#FB923C" />
        </svg>
      );

    case 'email':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="#FCEE0A" strokeWidth="1.8" />
          <path d="m4 7 8 6 8-6" stroke="#FCEE0A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="#00F0FF" strokeWidth="1.8" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" stroke="#00F0FF" strokeWidth="1.6" />
        </svg>
      );
  }
};
