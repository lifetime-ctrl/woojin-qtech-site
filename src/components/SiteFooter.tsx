import { ArrowUpRight, MoveUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { company, mailHref, telHref } from "../data/company";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link to="/" className="footer-brand">
          <span className="brand-mark brand-mark-dark" aria-hidden="true">
            WJ
          </span>
          <span>
            <strong>{company.name}</strong>
            <small>WOOJIN Q&amp;TECH</small>
          </span>
        </Link>
        <address className="footer-info">
          <span>{company.address}</span>
          <span>
            <em>TEL</em> <a href={telHref}>{company.tel}</a>
          </span>
          <span>
            <em>FAX</em> {company.fax}
          </span>
          <span>
            <em>E-MAIL</em> <a href={mailHref}>{company.email}</a>
          </span>
        </address>
        <Link className="footer-contact-link" to="/quote">
          견적 문의 <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <div className="footer-bottom">
        <span>© WOOJIN Q&amp;TECH. All rights reserved.</span>
        <a href="#top" className="back-to-top">
          맨 위로 <MoveUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
