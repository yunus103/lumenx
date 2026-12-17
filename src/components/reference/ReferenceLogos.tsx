import { SanityImage } from "@/components/ui/SanityImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Reference } from "@/types";

interface ReferenceLogosProps {
  references: Reference[];
  title?: string;
}

// References with a logo but no photos yet. The name stays as text under the logo, for crawlers and for
// logos that don't spell it out.
export function ReferenceLogos({ references, title }: ReferenceLogosProps) {
  return (
    <section className="wrap ref-marks-sec">
      {title && <SectionHeading title={title} align="left" className="ref-marks-title" />}
      <ul className="ref-marks">
        {references.map((r) => (
          <li key={r._id} id={r.slug} className="ref-mark">
            {r.logo?.asset && (
              <span className="ref-mark-logo">
                <SanityImage image={r.logo} alt={r.title} fill objectFit="contain" sizes="240px" noBlur />
              </span>
            )}
            <h2 className="ref-mark-name">{r.title}</h2>
            {r.location && <p className="ref-mark-place">{r.location}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
