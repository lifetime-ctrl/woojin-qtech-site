import { ArrowUpRight, Mail, MapPin, Phone, Printer } from "lucide-react";
import PageTransition from "../components/PageTransition";
import { company, mailHref, mapHref, telHref } from "../data/company";

const items = [
  {
    icon: MapPin,
    label: "ADDRESS",
    title: "주소",
    value: company.address,
    href: mapHref,
    action: "지도 보기",
    external: true,
  },
  {
    icon: Phone,
    label: "TEL",
    title: "전화",
    value: company.tel,
    href: telHref,
    action: "전화 걸기",
  },
  {
    icon: Printer,
    label: "FAX",
    title: "팩스",
    value: company.fax,
  },
  {
    icon: Mail,
    label: "E-MAIL",
    title: "이메일",
    value: company.email,
    href: mailHref,
    action: "메일 보내기",
  },
];

export default function ContactPage() {
  return (
    <PageTransition>
      <section className="page-hero page-hero-short">
        <div className="page-hero-inner">
          <p className="eyebrow">CONTACT</p>
          <h1>제품 문의</h1>
          <p>
            샌드블라스트 장비 견적 및 제품 관련 문의는 아래 연락처로 전화,
            팩스 또는 이메일로 보내 주세요.
          </p>
          <span className="page-hero-index">WOOJIN Q&amp;TECH</span>
        </div>
      </section>
      <section className="contact-section">
        <div className="contact-grid">
          {items.map(({ icon: Icon, label, title, value, href, action, external }) => (
            <div className="contact-card" key={label}>
              <span className="contact-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <p className="eyebrow">{label}</p>
              <h2>{title}</h2>
              <p className="contact-value">{value}</p>
              {href && action ? (
                <a
                  className="text-link"
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {action} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
