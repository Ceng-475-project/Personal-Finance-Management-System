/**
 * Icon.jsx – çizgi ikon (ek kütüphane yok, düz SVG).
 * PROPS: name (PATHS içindeki anahtar), size (piksel)
 */
import React from 'react';

// Her ikonun çizim yolu; yeni ikon için buraya bir satır eklemek yeterli
const PATHS = {
  dashboard: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  transactions: 'M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4',
  budgets: 'M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z',
  goals: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  reports: 'M4 20h16M7 17v-6M12 17V6M17 17v-4',
  bell: 'M18 9a6 6 0 0 0-12 0c0 6-2 7-2 8h16c0-1-2-2-2-8M10 21h4',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6',
  users: 'M9 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21c0-4 3-6 7-6s7 2 7 6M16 5a4 4 0 0 1 0 8M18 15c3 1 4 3 4 6',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  menu: 'M4 6h16M4 12h16M4 18h16',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  check: 'M5 12l5 5 9-10',
  warning: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  up: 'M4 17l6-6 4 4 6-8M15 7h5v5',
  down: 'M4 7l6 6 4-4 6 8M15 17h5v-5',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l13-3v3M16 13.5h2',
  tag: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5v.1',
  activity: 'M3 12h4l3-7 4 14 3-7h4',
};

const Icon = (props) => {
  const size = props.size || 18;
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[props.name]} />
    </svg>
  );
};

export default Icon;
