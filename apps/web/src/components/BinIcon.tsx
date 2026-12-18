interface BinIconProps {
  name: string;
}

export default function BinIcon({ name }: BinIconProps) {
  const common = {
    width: 30,
    height: 30,
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true
  };

  switch (name) {
    case 'cube':
      return (
        <svg {...common}>
          <path d="M16 3 28 9.5v13L16 29 4 22.5v-13Z" />
          <path d="M4 9.5 16 16l12-6.5" />
          <path d="M16 16v13" />
        </svg>
      );
    case 'drop':
      return (
        <svg {...common}>
          <path d="M16 3s9 10.2 9 17a9 9 0 0 1-18 0c0-6.8 9-17 9-17Z" />
          <path d="M12 20a4 4 0 0 0 4 4" />
        </svg>
      );
    case 'cloud':
      return (
        <svg {...common}>
          <path d="M10 24h13a6 6 0 0 0 1-11.9A8 8 0 0 0 8.4 14 5.5 5.5 0 0 0 10 24Z" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...common}>
          <path d="M18 2 6 18h8l-2 12 14-18h-8Z" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M16 3 27 7v8c0 7-4.5 11.5-11 14C9.5 26.5 5 22 5 15V7Z" />
          <path d="m11 15 3.5 3.5L22 11" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...common}>
          <path d="M27 5C15 5 7 11 7 22c0 3 2 5 5 5 11 0 15-10 15-22Z" />
          <path d="M7 27c4-8 9-13 16-18" />
        </svg>
      );
    case 'paw':
      return (
        <svg {...common}>
          <circle cx="10" cy="9" r="3" />
          <circle cx="22" cy="9" r="3" />
          <circle cx="6" cy="16" r="3" />
          <circle cx="26" cy="16" r="3" />
          <path d="M16 15c-4 0-8 4-8 8 0 3 2 5 5 4 1.5-.5 4.5-.5 6 0 3 1 5-1 5-4 0-4-4-8-8-8Z" />
        </svg>
      );
    case 'cycle':
      return (
        <svg {...common}>
          <path d="M26 12a9 9 0 0 0-16-4" />
          <path d="M10 4v4h4" />
          <path d="M6 20a9 9 0 0 0 16 4" />
          <path d="M22 28v-4h-4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <path d="M16 10v6l4 3" />
        </svg>
      );
  }
}
