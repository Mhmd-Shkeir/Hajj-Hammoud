import type { SVGProps } from 'react'

function Line({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export const StarIcon = () => (
  <Line fill="currentColor" strokeWidth="1">
    <path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z" />
  </Line>
)

export const SearchIcon = () => (
  <Line>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.500 4.500" />
  </Line>
)

export const PlusIcon = () => (
  <Line>
    <path d="M12 5v14M5 12h14" />
  </Line>
)

export const MinusIcon = () => (
  <Line>
    <path d="M5 12h14" />
  </Line>
)

export const CloseIcon = () => (
  <Line>
    <path d="M6 6l12 12M18 6L6 18" />
  </Line>
)

export const BagIcon = () => (
  <Line>
    <path d="M5 8h14l-1 12H6L5 8z" />
    <path d="M9 10V7a3 3 0 016 0v3" />
  </Line>
)

export const PinIcon = () => (
  <Line>
    <path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.900 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Line>
)

/** Fork and knife, for the menu button and the logo placeholder. */
export const CutleryIcon = () => (
  <Line>
    {/* A plate between a fork and a knife: reads as "food" at any size, not as two digits. */}
    <circle cx="12" cy="12" r="4.5" />
    <path d="M3.5 3v5a1.5 1.5 0 003 0V3M5 3v18" />
    <path d="M20.5 21V3c-1.700 1.500-2.500 4-2.500 7v2.500h2.500" />
  </Line>
)

export const HomeIcon = () => (
  <Line>
    <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
  </Line>
)

export const TrashIcon = () => (
  <Line>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </Line>
)

/** "This goes somewhere": points toward the reading end, mirrored by CSS in right-to-left pages. */
export const ForwardIcon = () => (
  <Line className="flip-rtl">
    <path d="M9 5l7 7-7 7" />
  </Line>
)

/** Points back toward the reading start: mirrored by CSS in right-to-left pages. */
export const BackIcon = () => (
  <Line className="flip-rtl">
    <path d="M15 5l-7 7 7 7" />
  </Line>
)
