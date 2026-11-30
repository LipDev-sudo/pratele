/** Selo redondo com o texto girando devagar, como peça no torno. Decorativo. */
export function Torno({ texto, className = '' }: { texto: string; className?: string }) {
  return (
    <div className={`torno ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs>
          <path id="torno-circulo" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text fill="var(--texto-2)" fontSize="9.5" fontWeight="500" letterSpacing="1.6">
          <textPath href="#torno-circulo" textLength="236" lengthAdjust="spacing">{texto}</textPath>
        </text>
      </svg>
      <span />
    </div>
  );
}
