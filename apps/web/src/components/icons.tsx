import type { SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number; strokeWidth?: number };

function Icon({ size = 18, strokeWidth = 2, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const BallIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5l3.5 2.5-1.3 4.2H9.8L8.5 10z" />
    <path d="M12 7.5V3.2M15.5 10l4.1-1.3M14.2 14.2l2.5 3.4M9.8 14.2l-2.5 3.4M8.5 10L4.4 8.7" />
  </Icon>
);

export const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
    <path d="M3 10h18M8 2.5v4M16 2.5v4" />
  </Icon>
);

export const PinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Icon>
);

export const GoalIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 20V8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12" />
    <path d="M3 11h18M8 6v14M12 6v14M16 6v14" />
  </Icon>
);

export const PersonIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="7.5" r="3.5" />
    <path d="M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
  </Icon>
);

export const PlusIcon = (p: IconProps) => (
  <Icon strokeWidth={2.6} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
);

export const PauseIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 5v14M15 5v14" />
  </Icon>
);

export const PlayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5l11 7-11 7z" />
  </Icon>
);

export const GloveIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8.5 11V5.5a1.5 1.5 0 0 1 3 0V10" />
    <path d="M11.5 10V4a1.5 1.5 0 0 1 3 0v6" />
    <path d="M14.5 10V5.5a1.5 1.5 0 0 1 3 0V12" />
    <path d="M17.5 9a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 15 19h-2.5a5.5 5.5 0 0 1-4-1.6l-3.9-3.9a1.5 1.5 0 0 1 2.1-2.1l1.8 1.8V11" />
    <path d="M10 19.5V22h6v-2.5" />
  </Icon>
);

export const StarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
  </Icon>
);

export const FishIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 12c3-5 9-6.5 13-3.5 1.6 1.2 3 2.6 5 3.5-2 .9-3.4 2.3-5 3.5C12 18.5 6 17 3 12z" />
    <path d="M16 8.5l3-3M16 15.5l3 3" />
    <circle cx="8.5" cy="11" r=".6" fill="currentColor" />
  </Icon>
);

export const FlagIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </Icon>
);

export const PassIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="5" cy="12" r="2.5" />
    <path d="M9 12h11M16 8l4 4-4 4" />
  </Icon>
);

export const ShareIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
  </Icon>
);

export const BootIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 4h6v6c0 1.5 1 2.5 2.5 3l6 2c1.5.5 2.5 1.5 2.5 3v1H4z" />
    <path d="M8 18v2M12 18v2M16 18v2M4 9h6" />
  </Icon>
);

export const ClocheIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 5V3.5M10.5 3.5h3" />
    <path d="M4 16a8 8 0 0116 0" />
    <path d="M2.5 19h19" />
  </Icon>
);

export const TrophyIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 4h8v5a4 4 0 01-8 0z" />
    <path d="M8 6H4.5v1.5A3.5 3.5 0 008 11M16 6h3.5v1.5A3.5 3.5 0 0116 11" />
    <path d="M12 13v4M8.5 20h7M9.5 17h5v3h-5z" />
  </Icon>
);
