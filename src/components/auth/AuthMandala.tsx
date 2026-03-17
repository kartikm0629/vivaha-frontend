'use client'
export function AuthMandala({ opacity = 0.08 }: { opacity?: number }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        pointerEvents: 'none', zIndex: 0,
      }}
    >
      {/* Outer ring — slow rotate */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        width: '140vmax', height: '140vmax',
        transform: 'translate(-50%, -50%)',
        animation: 'mandala-spin 110s linear infinite',
        opacity,
      }}>
        <svg viewBox="0 0 1000 1000" fill="none" width="100%" height="100%">
          {[490,430,365,295,225,155,85].map(r => (
            <circle key={r} cx="500" cy="500" r={r} stroke="#e8904a" strokeWidth={r > 400 ? 0.6 : 0.35}/>
          ))}
          {[0,22.5,45,67.5,90,112.5,135,157.5].map(a => (
            <line key={a} x1="500" y1="10" x2="500" y2="990"
              stroke="#e8904a" strokeWidth="0.2"
              transform={`rotate(${a} 500 500)`}/>
          ))}
        </svg>
      </div>
      {/* Inner ring — counter-rotate */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        width: '80vmax', height: '80vmax',
        transform: 'translate(-50%, -50%)',
        animation: 'mandala-spin-reverse 75s linear infinite',
        opacity: opacity * 1.4,
      }}>
        <svg viewBox="0 0 1000 1000" fill="none" width="100%" height="100%">
          {[470,370,265,160].map(r => (
            <circle key={r} cx="500" cy="500" r={r} stroke="#e8904a" strokeWidth={r > 400 ? 0.8 : 0.5}/>
          ))}
          {[15,30,45,60,75,90,105,120,135,150,165].map(a => (
            <line key={a} x1="500" y1="30" x2="500" y2="970"
              stroke="#e8904a" strokeWidth="0.3"
              transform={`rotate(${a} 500 500)`}/>
          ))}
        </svg>
      </div>
      {/* Jali pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23e8904a' stroke-width='0.6'%3E%3Cpath d='M30 0 L60 30 L30 60 L0 30 Z'/%3E%3Cpath d='M30 10 L50 30 L30 50 L10 30 Z'/%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/svg%3E\")",
        backgroundSize: '52px 52px',
        opacity: 0.04,
      }}/>
    </div>
  )
}
