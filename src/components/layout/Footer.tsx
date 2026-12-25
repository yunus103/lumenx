import Image from "next/image";
import Link from "next/link";
import { telHref } from "@/lib/catalog";
import type { Navigation, SiteSettings } from "@/types";

interface FooterProps {
  settings?: SiteSettings;
  navigation?: Navigation;
}

export function Footer({ settings, navigation }: FooterProps) {
  const contact = settings?.contactInfo;

  return (
    <footer className="foot" id="iletisim" data-inert-when-modal>
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <Image src="/brand/lumenx-light.svg" alt={settings?.siteName ?? "LUMENX"} width={190} height={61} unoptimized />
            {settings?.footerText && <p>{settings.footerText}</p>}
          </div>
          <dl>
            {contact?.phone && (
              <div>
                <dt>Telefon ve WhatsApp</dt>
                <dd>
                  <a href={telHref(contact.phone)}>{contact.phone}</a>
                </dd>
              </div>
            )}
            {contact?.email && (
              <div>
                <dt>E-posta</dt>
                <dd>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </dd>
              </div>
            )}
            {contact?.address && (
              <div>
                <dt>Adres</dt>
                <dd>{contact.address}</dd>
              </div>
            )}
          </dl>
          <nav aria-label="Alt menü" className="foot-nav">
            {navigation?.footerLinks?.map((l) => (
              <Link prefetch={false} key={l.href} href={l.href} target={l.openInNewTab ? "_blank" : undefined} rel={l.openInNewTab ? "noopener" : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="foot-bot">
          <span>
            © {new Date().getFullYear()} {settings?.siteName}
          </span>
          {!!navigation?.legalLinks?.length && (
            <nav aria-label="Yasal metinler" className="foot-legal">
              {navigation.legalLinks.map((l) => (
                <Link key={l.slug} href={`/${l.slug}`} prefetch={false}>
                  {l.linkLabel}
                </Link>
              ))}
            </nav>
          )}
          <span>
            Tasarım ve geliştirme:{" "}
            <a href="https://yaytechstudio.com" target="_blank" rel="noopener">
              YayTech Studio
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
