import type { TeamMember } from "../about.types";

interface TeamCardProps {
  member: TeamMember;
}

export default function TeamCard({ member }: TeamCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-(--tone-border) bg-(--tone-card)/85 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-card">
      <div className="relative aspect-4/3 w-full overflow-hidden bg-(--tone-brown-soft)">
        <img
          src={member.photoSrc}
          alt={member.photoAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-black/45 to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-bold text-(--tone-text)">
          {member.name}
        </h3>
        <p className="mt-1 text-xs font-semibold tracking-wide text-primary-text">
          {member.role}
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-(--tone-body)">
          {member.bio}
        </p>
      </div>
    </article>
  );
}
