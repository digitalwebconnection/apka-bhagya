import { Link } from "react-router-dom";
import { ArrowRight, Compass, MessageCircle, Users } from "lucide-react";
import BlurFade from "../../../../../components/ui/BlurFade";

const RELATED_TOOLS = [
  {
    step: "01",
    tag: "36 Guna",
    to: "/services/kundli-matching",
    title: "Kundli Match",
    desc: "Full 8-Koota (36 Guna) & Manglik Dosha compatibility check.",
    icon: Users,
    accentText: "group-hover:text-rose-500",
    orbBg: "from-rose-500/20 to-pink-500/10 text-rose-500",
    lineClass: "from-rose-500 to-pink-500",
  },
  {
    step: "02",
    tag: "Daily Signs",
    to: "/services/daily-horoscope",
    title: "Zodiac Compatibility",
    desc: "Explore daily, monthly, and elemental sign dynamics.",
    icon: Compass,
    accentText: "group-hover:text-gold",
    orbBg: "from-gold/25 to-amber-500/10 text-gold",
    lineClass: "from-amber-400 to-gold",
  },
  {
    step: "03",
    tag: "1-on-1 Guidance",
    to: "/contact",
    title: "Talk to Pandit",
    desc: "Get personalized relationship & timing guidance from an expert.",
    icon: MessageCircle,
    accentText: "group-hover:text-pink-500",
    orbBg: "from-pink-500/20 to-rose-500/10 text-pink-500",
    lineClass: "from-pink-500 to-rose-500",
  },
];

export default function RelatedToolsSection() {
  return (
    <BlurFade delay={0.24}>
      <div className="mt-16 border-t border-(--tone-border) pt-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-rose-500 uppercase">
              Continue Your Journey
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-(--tone-text)">
              Explore Deeper Compatibility
            </h2>
          </div>
        </div>

        <div className="grid divide-y divide-(--tone-border) md:grid-cols-3 md:divide-x md:divide-y-0">
          {RELATED_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="group relative flex flex-col justify-between py-6 transition-colors first:pt-0 last:pb-0 md:px-7 md:py-2 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br ${tool.orbBg} transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-(--tone-border) px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-(--tone-body) uppercase">
                        {tool.tag}
                      </span>
                      <span className="font-heading text-sm font-bold text-(--tone-body)/50 tabular-nums">
                        {tool.step}
                      </span>
                    </div>
                  </div>

                  <h3
                    className={`mt-5 inline-flex items-center gap-2 font-heading text-xl font-bold text-(--tone-text) transition-colors ${tool.accentText}`}
                  >
                    <span>{tool.title}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5"
                      aria-hidden="true"
                    />
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-(--tone-body)">
                    {tool.desc}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`mt-5 block h-0.5 w-8 rounded-full bg-linear-to-r ${tool.lineClass} transition-all duration-300 group-hover:w-full`}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </BlurFade>
  );
}
