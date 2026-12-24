import { Link } from "react-router-dom";
import { company, mailHref, telHref } from "../data/company";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-brand">
          <Logo size={34} />
          <p>
            <b>{company.name}</b> {company.englishName}
            <br />
            표면처리 자동화 솔루션 전문기업
          </p>
        </div>
        <div className="ft-info">
          <p>{company.address}</p>
          <p>
            TEL <a href={telHref}>{company.tel}</a> · FAX {company.fax} · <a href={mailHref}>{company.email}</a>
          </p>
        </div>
        <nav className="ft-nav">
          <Link to="/company">회사소개</Link>
          <Link to="/products">제품소개</Link>
          <Link to="/simulation">시뮬레이션</Link>
          <Link to="/contact">문의사항</Link>
        </nav>
      </div>
      <p className="ft-copy">© {new Date().getFullYear()} WOOJIN Q&amp;T. 3D 화면은 이해를 돕기 위한 웹 시각화로, 실제 장비의 형상 · 사양과 다를 수 있습니다.</p>
    </footer>
  );
}
