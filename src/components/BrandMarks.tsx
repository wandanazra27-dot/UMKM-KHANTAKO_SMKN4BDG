/**
 * Mark brand KHANTAKO, aksen api kecil di atas huruf "O" (selaras dengan hero),
 * dan ikon TikTok/Instagram sederhana (menggunakan palette resmi KHANTAKO / currentColor).
 * Ikon UI standar lainnya memakai `lucide-react` agar konsisten dengan repo utama tim.
 */

interface IconProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 34, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="19" fill="#FFFDF9" stroke="#4A2218" strokeWidth="1.5" />
      <circle cx="20" cy="23.5" r="9.5" fill="#EAA221" />
      <circle cx="16.8" cy="21" r="1.7" fill="#4A2218" />
      <circle cx="23.2" cy="22.4" r="1.5" fill="#4A2218" />
      <circle cx="20" cy="26.8" r="1.3" fill="#4A2218" />
      <path
        d="M20 6.5C22.2 9.1 23.4 10.9 23.4 13.1C23.4 15 21.9 16.5 20 16.5C18.1 16.5 16.6 15 16.6 13.1C16.6 11.6 17.4 10.4 18.5 9.3C18.4 10.5 18.9 11.2 19.6 11.4C19.1 9.7 19.4 8.1 20 6.5Z"
        fill="#C92A2A"
      />
      <path
        d="M20.1 10.8C20.9 11.7 21.3 12.4 21.3 13.2C21.3 13.9 20.7 14.5 20 14.5C19.3 14.5 18.7 13.9 18.7 13.2C18.7 12.5 19.3 11.7 20.1 10.8Z"
        fill="#F7BE38"
      />
    </svg>
  );
}

export function FlameAccent({ size = 13, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 18"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 1C11 4.8 13.5 7.4 13.5 11.2C13.5 14.4 11 17 8 17C5 17 2.5 14.4 2.5 11.2C2.5 9 3.6 7.1 5.3 5.5C5.1 7.2 5.9 8.3 6.9 8.7C6.2 6 6.8 3.5 8 1Z"
        fill="#EAA221"
      />
      <path
        d="M8.1 7.8C9.6 9.3 10.3 10.4 10.3 11.7C10.3 13 9.3 14 8 14C6.7 14 5.7 13 5.7 11.7C5.7 10.5 6.6 9.3 8.1 7.8Z"
        fill="#C92A2A"
      />
    </svg>
  );
}

export function InstagramGlyph({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokGlyph({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}
