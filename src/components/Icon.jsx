// Ícones desenhados no mesmo traço (1.75) em vez de glifos unicode.
const paths = {
  right: 'M5 12h14M13 6l6 6-6 6',
  left: 'M19 12H5M11 6l-6 6 6 6',
  out: 'M7 17L17 7M9 7h8v8',
  down: 'M12 5v14M6 13l6 6 6-6',
  menu: 'M4 9h16M4 15h16',
  close: 'M6 6l12 12M18 6L6 18',
}

export default function Icon({ name, size = 18, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  )
}
