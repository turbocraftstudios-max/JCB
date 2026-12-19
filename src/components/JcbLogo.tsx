export function JcbLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle ground shadow */}
      <ellipse cx="30" cy="43.5" rx="23" ry="2.2" fill="#CBD5E1" />

      {/* Rear Excavator Boom & Arm */}
      <path
        d="M17 24L9.5 11L13.5 9L21.5 22.5L17 24Z"
        fill="#F59E0B"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 11L3.5 24L6.5 26L13.2 12.2L9.5 11Z"
        fill="#EAB308"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Hydraulic cylinder on rear boom */}
      <line x1="16.5" y1="18.5" x2="11.5" y2="12" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="7.5" y1="19" x2="10.2" y2="13.5" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />

      {/* Rear digging bucket */}
      <path
        d="M3.5 24L1.5 28.5C1.2 29.8 2.1 31 3.4 31H8.2L7.5 26.5L3.5 24Z"
        fill="#1E293B"
        stroke="#1E293B"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Front Loader Arm */}
      <path
        d="M36 22L50.5 31L48 34.5L33 25.5L36 22Z"
        fill="#F59E0B"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="40" y1="29" x2="47.5" y2="33" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />

      {/* Front Heavy Bucket */}
      <path
        d="M50 28.5L59.5 33.5C60.5 34.1 60.6 35.6 59.5 36.2L57 37.5H48L47.5 31L50 28.5Z"
        fill="#1E293B"
        stroke="#1E293B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Main Engine Hood & Chassis */}
      <path
        d="M17 22H36L41.5 25V33H17V22Z"
        fill="#F59E0B"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Black industrial stripe on hood */}
      <rect x="31" y="25.5" width="7.5" height="3.2" rx="0.8" fill="#1E293B" />

      {/* Exhaust Pipe */}
      <path d="M35.5 22V14.5C35.5 13.7 36.1 13.2 37 13.2H38" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />

      {/* Operator Cab */}
      <path
        d="M18.5 22L20.5 10.5H31.5L33 22H18.5Z"
        fill="#1E293B"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Cab Roof Cap */}
      <path d="M18.8 10.5H33.2" stroke="#EAB308" strokeWidth="3.2" strokeLinecap="round" />
      {/* Cab Windows */}
      <path d="M22.2 12.6H26.2V20.2H20.8L22.2 12.6Z" fill="#BAE6FD" />
      <path d="M27.6 12.6H30.3L31.4 20.2H27.6V12.6Z" fill="#BAE6FD" />

      {/* Beacon light on roof */}
      <rect x="24.8" y="6.8" width="2.8" height="2.4" rx="1" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.2" />

      {/* Rear Big Wheel */}
      <circle cx="22.5" cy="34.5" r="7.5" fill="#1E293B" />
      <circle cx="22.5" cy="34.5" r="4" fill="#FACC15" stroke="#1E293B" strokeWidth="1.2" />
      <circle cx="22.5" cy="34.5" r="1.4" fill="#1E293B" />

      {/* Front Smaller Wheel */}
      <circle cx="40.5" cy="36.5" r="5.5" fill="#1E293B" />
      <circle cx="40.5" cy="36.5" r="2.8" fill="#FACC15" stroke="#1E293B" strokeWidth="1.1" />
      <circle cx="40.5" cy="36.5" r="1.1" fill="#1E293B" />

      {/* Pivot pin joint */}
      <circle cx="17.5" cy="24" r="1.8" fill="#EAB308" stroke="#1E293B" strokeWidth="1.2" />
    </svg>
  );
}
