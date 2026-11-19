import React from 'react';
import { ArrowUpRight, Users } from 'lucide-react';
import { OPEN_ASSOCIATE_ROLES, type OsTeamMember } from '../../team/team-types';
import { isHumanTeamMember } from '../../team/team-service';

interface StudioRosterBandProps {
  teamMembers: OsTeamMember[];
  onApplyClick: () => void;
}

/**
 * Light architectural Founder & Real Associates roster paired with open technical associate tracks.
 */
export default function StudioRosterBand({
  teamMembers,
  onApplyClick,
}: StudioRosterBandProps) {
  const realMembers = teamMembers.filter(isHumanTeamMember);

  return (
    <section className="py-20 px-5 sm:px-8 md:px-12 bg-[#F5F4F0] border-b border-[#0A0A0D]/12">
      <div className="max-w-[1440px] mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#0A0A0D]/12 pb-6">
          <h2 className="font-editorial text-4xl md:text-5xl text-[#0A0A0D]">
            Direction &amp; <em className="italic text-[#0A0A0D]/68">Associés</em>
          </h2>
          <p className="font-mono text-xs text-[#71717A]">
            Studio indépendant · Ouvert aux associés techniques
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-1 gap-6">
            {realMembers.map((member) => (
              <article
                key={member.id}
                className="p-8 bg-[#FFFFFF] border border-[#0A0A0D]/12 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <span className="font-mono text-[11px] text-[#71717A] block">{member.role}</span>
                  <h3 className="font-editorial text-3xl md:text-4xl text-[#0A0A0D] leading-tight">
                    {member.name}
                  </h3>
                  {member.bio && (
                    <p className="text-sm text-[#52525B] leading-relaxed max-w-[58ch]">
                      {member.bio}
                    </p>
                  )}
                </div>

                <div className="space-y-5 pt-5 border-t border-[#0A0A0D]/10">
                  <div className="flex flex-wrap gap-2">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 bg-[#F5F4F0] border border-[#0A0A0D]/12 font-mono text-[11px] text-[#3F3F46]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#0A0A0D]">
                    {member.github_url && (
                      <a
                        href={member.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        <span>GitHub @elm-as</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {member.linkedin_url && (
                      <a
                        href={member.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href="mailto:elmastresoroulobo@gmail.com"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#52525B] hover:text-[#0A0A0D] transition-colors"
                    >
                      <span>elmastresoroulobo@gmail.com</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="lg:col-span-5 p-8 bg-[#FFFFFF] border border-[#0A0A0D]/12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <span className="font-mono text-[11px] text-[#71717A] block">
                Recrutement sélectif · {OPEN_ASSOCIATE_ROLES.length} profils ouverts
              </span>
              <h3 className="font-editorial text-3xl text-[#0A0A0D] leading-tight">
                Rejoindre le studio comme <em className="italic text-[#0A0A0D]/68">associé</em>
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                ElmasCore s&apos;entoure d&apos;ingénieurs autonomes responsables de leur brique
                technique de bout en bout.
              </p>

              <ul className="divide-y divide-[#0A0A0D]/10 border-t border-b border-[#0A0A0D]/10 pt-1">
                {OPEN_ASSOCIATE_ROLES.map((role) => (
                  <li
                    key={role}
                    className="py-2.5 text-xs text-[#27272A] flex items-center justify-between gap-3"
                  >
                    <span>{role}</span>
                    <span className="font-mono text-[10px] text-[#71717A] shrink-0">Ouvert</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onApplyClick}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0A0A0D] text-[#F5F4F0] text-xs font-semibold hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Déposer une candidature</span>
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
