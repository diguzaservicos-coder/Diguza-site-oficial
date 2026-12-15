// Logo da Diguza como marca de água de fundo (decorativa). O pai deve ter "relative overflow-hidden".
export default function Watermark({ className = '' }: { className?: string }) {
  return <img src="/mark.png" alt="" aria-hidden="true" draggable={false} className={`pointer-events-none absolute select-none opacity-[0.06] ${className}`} />;
}
