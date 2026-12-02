import React from 'react';
import { CategoryId } from '../types/restaurant';

export function FreezeLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <span className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#141110] border-2 border-[#F5820D] shadow-[0_0_16px_rgba(245,130,13,0.3)] shrink-0">
        <svg
          viewBox="0 0 40 40"
          className="w-7 h-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 22c0-5 4-9 9-9s9 4 9 9"
            stroke="#F5820D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M9 22h22"
            stroke="#FBBF24"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M11 26h18c0 2.5-2 4-4.5 4h-9C13 30 11 28.5 11 26Z"
            stroke="#F5820D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16 10c.5-1.5 1.5-2.5 2-3.5M21 9c.5-1.5 1.5-2.5 2-3.5"
            stroke="#FF9F1C"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none text-right">
        <span className="font-brand text-xl sm:text-2xl text-white tracking-wide">
          Freeze
        </span>
        {!compact && (
          <span className="text-[9px] font-bold tracking-[0.22em] text-[#F5820D] uppercase mt-0.5">
            RESTAURANT
          </span>
        )}
      </span>
    </span>
  );
}

export function CategoryIcon({
  categoryId,
  className = 'w-9 h-9',
}: {
  categoryId: CategoryId;
  className?: string;
}) {
  switch (categoryId) {
    case 'pizza':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 6L41 37C35.5 40 29.8 41.5 24 41.5C18.2 41.5 12.5 40 7 37L24 6Z"
            stroke="#F5820D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M9.5 32.5C14.2 35 19 36.2 24 36.2C29 36.2 33.8 35 38.5 32.5" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="21" r="2.6" stroke="#F5820D" strokeWidth="2" />
          <circle cx="19" cy="29" r="2.3" stroke="#F5820D" strokeWidth="2" />
          <circle cx="29.5" cy="28" r="2.3" stroke="#F5820D" strokeWidth="2" />
        </svg>
      );
    case 'burger':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M9 21C9 13.8 15.7 9 24 9C32.3 9 39 13.8 39 21H9Z" stroke="#F5820D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M7 26.5C10 24.5 13 28.5 16 26.5C19 24.5 22 28.5 25 26.5C28 24.5 31 28.5 34 26.5C37 24.5 39.5 27.5 41 26.5" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="9" y="31" width="30" height="4.5" rx="2.2" stroke="#F5820D" strokeWidth="2.2" />
          <path d="M11 35.5V37C11 39.2 12.8 41 15 41H33C35.2 41 37 39.2 37 37V35.5" stroke="#F5820D" strokeWidth="2.4" />
        </svg>
      );
    case 'fried-chicken':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M10 20C10 13 16 9 24 9C32 9 38 13 38 20H10Z" stroke="#F5820D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M7 24L11 21.5L15 24.5L20 21L24 24.5L29 21L33 24.5L37 21.5L41 24L38 31H10L7 24Z" stroke="#FBBF24" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M11 35H37C37 38.5 34.5 40.5 31 40.5H17C13.5 40.5 11 38.5 11 35Z" stroke="#F5820D" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'crepe':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 41L9 17C14 13 34 13 39 17L24 41Z" stroke="#F5820D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M13 15.5C16.5 11 21 9 24 9C27 9 31.5 11 35 15.5" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 22L24 27L30 22" stroke="#F5820D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'syrian':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="11" y="18" width="26" height="12" rx="6" transform="rotate(-32 24 24)" stroke="#F5820D" strokeWidth="2.5" />
          <path d="M18 19L29 29M23 15L33 25" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'feteer':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="15" stroke="#F5820D" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="10" stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="3 3" />
          <path d="M24 9V39M9 24H39" stroke="#F5820D" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pasta':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M8 25H40C39 34 33 39 24 39C15 39 9 34 8 25Z" stroke="#F5820D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M13 21C16 17 20 17 24 20C28 17 32 17 35 21" stroke="#FBBF24" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M18 13C19 10.5 19 9 18 7M24 12C25 9.5 25 8 24 6M30 13C31 10.5 31 9 30 7" stroke="#F5820D" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'addons':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M14 22H34L31 40H17L14 22Z" stroke="#F5820D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M17 22L15 11H19L20 22M22 22V9H26V22M28 22L29 11H33L31 22" stroke="#FBBF24" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function HeroBrushUnderline() {
  return (
    <svg
      viewBox="0 0 320 22"
      fill="none"
      className="w-56 sm:w-72 md:w-80 h-auto mt-2"
      aria-hidden="true"
    >
      <path
        d="M4 16C74 7 186 4 314 11"
        stroke="#F5820D"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M28 19C106 13 206 11 286 15"
        stroke="#FF9F1C"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
