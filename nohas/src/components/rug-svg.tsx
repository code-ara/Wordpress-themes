/**
 * فرش ترنج‌دار تخت — هندسهٔ خالص SVG بدون گرادیان.
 * ساخته‌شده از ستاره‌های هشت‌پر، ترنج مرکزی، لچک‌ها و گل‌های هندسی.
 */
export function RugSVG({ className = "" }: { className?: string }) {
  const ring1 = Array.from({ length: 24 }, (_, i) => i * 15);
  const ring2 = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const innerPetals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const borderDots = Array.from({ length: 28 }, (_, i) => 70 + i * 32);

  const starPoints = (r1: number, r2: number, points = 8) => {
    const pts: string[] = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? r1 : r2;
      const angle = (Math.PI * i) / points - Math.PI / 2;
      pts.push(`${(r * Math.cos(angle)).toFixed(2)},${(r * Math.sin(angle)).toFixed(2)}`);
    }
    return pts.join(" ");
  };

  return (
    <svg viewBox="0 0 1000 1000" className={className} aria-hidden="true">
      <defs>
        <g id="boteh-star">
          <polygon points={starPoints(46, 22)} fill="#8E3A20" />
          <polygon points={starPoints(30, 14)} fill="#C99A45" opacity="0.75" />
          <circle r="8" fill="#1F1A15" />
        </g>
        <g id="small-rosette">
          <polygon points={starPoints(20, 9)} fill="#7C8B73" opacity="0.85" />
          <circle r="5" fill="#C99A45" opacity="0.8" />
        </g>
      </defs>

      {/* زمینه و حاشیه‌های فرش */}
      <rect x="14" y="14" width="972" height="972" fill="#1B1712" stroke="#8E3A20" strokeWidth="8" />
      <rect x="42" y="42" width="916" height="916" fill="#261F18" stroke="#C99A45" strokeWidth="2" opacity="0.9" />
      <rect x="86" y="86" width="828" height="828" fill="#231C16" stroke="#8E3A20" strokeWidth="4" />

      {/* نقوش حاشیه (۴ طرف) */}
      <g opacity="0.65">
        {borderDots.map((x, idx) => (
          <g key={`top-${idx}`}>
            <circle cx={x} cy={64} r="7" fill={idx % 2 === 0 ? "#B45032" : "#C99A45"} />
            <circle cx={x} cy={936} r="7" fill={idx % 2 === 0 ? "#B45032" : "#C99A45"} />
            <circle cx={64} cy={x} r="7" fill={idx % 2 === 0 ? "#C99A45" : "#7C8B73"} />
            <circle cx={936} cy={x} r="7" fill={idx % 2 === 0 ? "#C99A45" : "#7C8B73"} />
          </g>
        ))}
      </g>

      {/* لچک‌های گوشه */}
      {[0, 90, 180, 270].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 500 500)`}>
          <polygon
            points="95,95 360,95 95,360"
            fill="#8E3A20"
            opacity="0.45"
          />
          <polygon points="110,110 300,110 110,300" fill="#7C8B73" opacity="0.3" />
          <g transform="translate(175,175)">
            <use href="#boteh-star" transform="scale(1.3)" />
          </g>
        </g>
      ))}

      {/* حلقه‌های بیرونی ستاره‌های هشت‌پر */}
      {ring1.map((angle, i) => (
        <g key={`r1-${angle}`} transform={`rotate(${angle} 500 500) translate(500 162)`}>
          <use href="#small-rosette" />
          <circle cx="0" cy="-34" r="3.5" fill="#B45032" />
          {i % 2 === 0 && <circle cx="0" cy="36" r="4" fill="#C99A45" />}
        </g>
      ))}

      {ring2.map((angle) => (
        <g key={`r2-${angle}`} transform={`rotate(${angle} 500 500) translate(500 248)`}>
          <use href="#boteh-star" />
        </g>
      ))}

      {/* خطوط مورب زینتی بین ترنج‌ها */}
      <polygon
        points={starPoints(370, 345, 16)}
        transform="translate(500 500)"
        fill="none"
        stroke="#C99A45"
        strokeWidth="2"
        opacity="0.45"
      />
      <circle cx="500" cy="500" r="275" fill="none" stroke="#8E3A20" strokeWidth="3" opacity="0.6" />

      {/* ترنج مرکزی */}
      <g transform="translate(500 500)">
        <polygon points={starPoints(255, 185, 8)} fill="#8E3A20" opacity="0.88" />
        <polygon points={starPoints(205, 150, 8)} fill="#B45032" opacity="0.85" />
        <circle r="150" fill="#211B14" stroke="#C99A45" strokeWidth="3" />
        {innerPetals.map((angle) => (
          <g key={`p-${angle}`} transform={`rotate(${angle})`}>
            <ellipse cx="0" cy="-106" rx="11" ry="28" fill="#7C8B73" opacity="0.85" />
            <circle cx="0" cy="-66" r="4" fill="#C99A45" />
          </g>
        ))}
        <polygon points={starPoints(95, 45, 8)} fill="#C99A45" opacity="0.9" />
        <polygon points={starPoints(52, 26, 8)} fill="#8E3A20" />
        <circle r="16" fill="#F3EDE2" opacity="0.85" />
      </g>
    </svg>
  );
}
