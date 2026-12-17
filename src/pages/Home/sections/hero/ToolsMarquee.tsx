import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { ASTROLOGY_SERVICES } from '../../../../data/services'
import { useTheme } from '../../../../hooks/useTheme'

interface MarqueeItemsProps {
  prefix: string
  isNight: boolean
  isDuplicate?: boolean
}

function MarqueeItems({ prefix, isNight, isDuplicate = false }: MarqueeItemsProps) {
  return (
    <div
      aria-hidden={isDuplicate || undefined}
      className="flex shrink-0 items-center gap-4 pr-4"
    >
      {ASTROLOGY_SERVICES.map(({ slug, path, name, icon: Icon }) => (
        <div key={`${prefix}-${slug}`} className="flex items-center gap-4">
          <Link
            to={path}
            tabIndex={isDuplicate ? -1 : undefined}
            className={`group inline-flex items-center gap-2.5 rounded-md border py-1.5 pr-3.5 pl-2 text-xs font-semibold transition-[transform,colors,box-shadow] duration-200 hover:-translate-y-0.5 sm:text-[13px] ${
              isNight
                ? 'border-[var(--tone-border)] bg-[var(--tone-card)] text-[var(--tone-text)] shadow-sm hover:border-gold/60 hover:text-gold hover:shadow-[0_6px_18px_-6px_rgba(212,175,55,0.28)]'
                : 'border-[#F5E9B8] bg-white text-[#1C1917] shadow-2xs hover:border-[#EAB308] hover:bg-[#FFFDF5] hover:shadow-[0_6px_18px_-6px_rgba(234,179,8,0.35)]'
            }`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 ${
                isNight
                  ? 'bg-[#FACC15]/12 text-[#FACC15] group-hover:bg-[#FACC15]/22'
                  : 'bg-[#FEF3C7] text-[#EAB308] group-hover:bg-[#FDE68A]'
              }`}
              aria-hidden="true"
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span className="whitespace-nowrap">{name}</span>
            <ArrowUpRight
              className={`h-3.5 w-3.5 opacity-45 transition-[transform,opacity] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 ${
                isNight ? 'text-[#FACC15]' : 'text-[#EAB308]'
              }`}
              aria-hidden="true"
            />
          </Link>
          <span
            className={`text-[10px] select-none ${
              isNight ? 'text-[#FACC15]/50' : 'text-[#EAB308]/60'
            }`}
            aria-hidden="true"
          >
            ✦
          </span>
        </div>
      ))}
    </div>
  )
}

export default function ToolsMarquee() {
  const { isNight } = useTheme()

  return (
    <div
      aria-label="Available astrology tools"
      className={`marquee-container relative w-full border-y py-3.5 ${
        isNight
          ? 'border-[var(--tone-border)] bg-[var(--tone-surface)]/90'
          : 'border-[#F5E9B8] bg-gradient-to-r from-[#FFFBEB] via-[#FEF9E7] to-[#FFFBEB]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 sm:px-6">
        <span
          className={`hidden shrink-0 rounded-md border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase sm:inline-flex ${
            isNight
              ? 'border-[#FACC15]/30 bg-[#FACC15]/10 text-[#FACC15]'
              : 'border-[#FACC15]/60 bg-[#FEF3C7]/80 text-[#1C1917]'
          }`}
        >
          9 Vedic Tools
        </span>

        <div
          className="relative min-w-0 flex-1 overflow-hidden py-1"
          style={{
            maskImage:
              'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
          }}
        >
          <div className="marquee-track flex w-max items-center">
            <MarqueeItems prefix="a" isNight={isNight} />
            <MarqueeItems prefix="b" isNight={isNight} isDuplicate />
          </div>
        </div>

      </div>
    </div>
  )
}
