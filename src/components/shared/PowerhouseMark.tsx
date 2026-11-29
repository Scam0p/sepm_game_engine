import wordmarkRed from '../../assets/powerhouse-wordmark-red.png'

interface PowerhouseMarkProps {
  className?: string
  heightClass?: string
  showProductionLabel?: boolean
  labelText?: string
}

export function PowerhouseMark({
  className = '',
  heightClass = 'h-5 sm:h-6',
  showProductionLabel = false,
  labelText = 'A POWERHOUSE PRODUCTION',
}: PowerhouseMarkProps) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <img
        src={wordmarkRed}
        alt="Powerhouse"
        className={`${heightClass} w-auto object-contain`}
        draggable={false}
      />
      {showProductionLabel ? (
        <span className="border-l border-white/15 pl-3 text-[11px] font-medium tracking-[0.16em] text-[#B8C1D4] uppercase whitespace-nowrap">
          {labelText}
        </span>
      ) : null}
    </div>
  )
}

