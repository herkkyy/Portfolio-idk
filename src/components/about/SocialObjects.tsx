import styles from "./HobbyGallery.module.css";

function Holes({ radius }: { radius: number }) {
  const dots = [];
  for (let row = -5; row <= 5; row++) {
    for (let col = -5; col <= 5; col++) {
      const x = 4.25 * col + (row % 2) * 2.125;
      const y = 4 * row;
      if (Math.hypot(x, y) < radius) {
        dots.push(<circle key={row + "-" + col} cx={x} cy={y} r=".85" />);
      }
    }
  }
  return dots;
}

export function SocialObjects() {
  return (
    <svg aria-hidden className={styles.objects} viewBox="0 0 52 52" fill="none"
      stroke="currentColor" strokeWidth=".8" strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-39 26 26)">
        <path d="M23 36C22 31 10 26 10 16a16 15 0 1 1 32 0c0 10-12 15-13 20zM23 36h6v14h-6zM23 37l6 2m-6 1 6 2m-6 1 6 2m-6 1 6 2M22 50h8v1H22z" />
        <path d="M21 29q5 1.5 10 0l-3 4h-4z" />
        <circle cx="26" cy="16" r="13" />
        <g transform="translate(26 16)"><Holes radius={11.7} /></g>
      </g>
      <g>
        <path d="M9 10C5 11 1 33 2 39c.5 4 4 5 6 2l6-10q4-4 7 0h10q3-4 7 0l6 10c2 3 5.5 2 6-2 1-6-3-28-7-29zM19 11l1 8h12l1-8M24 14h4M26 13v3" />
        <path d="M10 15h3v3h3v3h-3v3h-3v-3H7v-3h3zM5 39l6-12q4-6 10-1h10q6-5 10 1l6 12" />
        {[17,35].map((x) => <g key={x}><circle cx={x} cy="26" r="4" /><circle cx={x} cy="26" r="2.4" /></g>)}
        <circle cx="40" cy="15" r="1.5" /><circle cx="40" cy="22" r="1.5" />
        <circle cx="36.5" cy="18.5" r="1.5" /><circle cx="43.5" cy="18.5" r="1.5" />
      </g>
      <g>
        <rect x="2" y="13" width="48" height="26" rx="7" />
        <path d="M13 13v26M34 13v26M35 22h15M37 22v17m3-17v17m3-17v17m3-17v16M5 18v6m4-6v6m-4-3h4" />
        <rect x="37" y="16" width="7" height="2" rx="1" />
        <rect x="19" y="15" width="10" height="5" rx="2" />
        <circle cx="24" cy="17.5" r="1.4" /><circle cx="8" cy="34" r="1.3" />
        <circle cx="23.5" cy="28.5" r="6.6" /><circle cx="23.5" cy="28.5" r="5.5" />
        <circle cx="23.5" cy="28.5" r="1.4" />
      </g>
      <g transform="translate(26 26) rotate(20)">
        <circle r="20.5" /><Holes radius={19} />
      </g>
    </svg>
  );
}
