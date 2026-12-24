import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { company, mailHref, telHref } from "../data/company";
import { products } from "../data/products";

const KINDS = ["장비 구매 · 제작", "샌딩 임가공", "AS · 부품 · 개조", "기타 문의"];

export default function Contact() {
  const [q] = useSearchParams();
  const preset = q.get("item") ?? "";
  const [f, setF] = useState({
    company: "",
    name: "",
    phone: "",
    email: "",
    kind: preset === "샌딩 임가공" ? KINDS[1] : preset ? KINDS[0] : KINDS[0],
    item: preset,
    qty: "",
    msg: "",
  });
  const [copied, setCopied] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const body = useMemo(
    () =>
      [
        `[문의 종류] ${f.kind}`,
        `[관심 제품] ${f.item || "-"}`,
        `[회사명] ${f.company}`,
        `[담당자] ${f.name}`,
        `[연락처] ${f.phone}`,
        `[이메일] ${f.email}`,
        `[예상 수량] ${f.qty || "-"}`,
        "",
        f.msg,
        "",
        "※ 부품 사진이나 도면이 있으면 이 메일에 첨부해 주세요.",
      ].join("\n"),
    [f],
  );
  const ok = f.company && f.name && (f.phone || f.email) && f.msg;
  const subject = `[홍보관 문의] ${f.kind} - ${f.company}`;
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* 복사 불가 환경 */
    }
  };

  return (
    <main className="page">
      <section className="pg-hero wrap">
        <p className="kicker">CONTACT</p>
        <h1>
          무엇이든 <em>물어보세요</em>
        </h1>
        <p className="lead">장비 견적, 샌딩 임가공, AS · 부품 문의 모두 받습니다. 부품 사진과 수량을 함께 보내 주시면 더 빠르게 안내드립니다.</p>
      </section>

      <section className="wrap contact">
        <form className="form" onSubmit={send}>
          <div className="seg">
            {KINDS.map((k) => (
              <button type="button" key={k} className={f.kind === k ? "on" : ""} onClick={() => setF({ ...f, kind: k })}>
                {k}
              </button>
            ))}
          </div>
          <div className="grid2">
            <label>회사명 *<input value={f.company} onChange={set("company")} placeholder="예) ○○정밀" /></label>
            <label>담당자 *<input value={f.name} onChange={set("name")} placeholder="성함 · 직함" /></label>
            <label>연락처<input value={f.phone} onChange={set("phone")} placeholder="010-0000-0000" inputMode="tel" /></label>
            <label>이메일<input value={f.email} onChange={set("email")} placeholder="name@company.com" type="email" /></label>
            <label>관심 제품
              <select value={f.item} onChange={set("item")}>
                <option value="">선택 안 함</option>
                {products.map((p) => <option key={p.slug} value={p.name}>{p.name}</option>)}
              </select>
            </label>
            <label>예상 수량 · 일정<input value={f.qty} onChange={set("qty")} placeholder="예) 월 2,000개 / 1대" /></label>
          </div>
          <label>문의 내용 *<textarea value={f.msg} onChange={set("msg")} rows={6} placeholder="부품 재질 · 크기, 원하는 표면 상태, 현재 공정의 불편한 점 등을 적어 주세요." /></label>
          <p className="form-note">* 표시는 필수입니다. 연락처 또는 이메일 중 하나는 꼭 적어 주세요. 「메일로 보내기」를 누르면 메일 프로그램이 열리고 내용이 자동으로 채워집니다.</p>
          <div className="row">
            <button className="btn pri" type="submit" disabled={!ok}>메일로 보내기</button>
            <button className="btn ghost" type="button" onClick={copy} disabled={!ok}>{copied ? "복사했습니다" : "내용 복사"}</button>
          </div>
        </form>

        <aside className="cards">
          <a className="ccard" href={telHref}>
            <small>전화</small>
            <b>{company.tel}</b>
            <span>평일 업무시간</span>
          </a>
          <div className="ccard">
            <small>팩스</small>
            <b>{company.fax}</b>
            <span>도면 · 발주서</span>
          </div>
          <a className="ccard" href={mailHref}>
            <small>메일</small>
            <b>{company.email}</b>
            <span>사진 · 도면 첨부</span>
          </a>
          <div className="faq">
            <h3>자주 묻는 질문</h3>
            <details>
              <summary>시제품 1개도 샌딩해 주시나요?</summary>
              <p>네. 시제품 1개부터 양산 물량까지 받습니다. 원하는 표면 상태를 알려 주시면 연마재를 골라 작업합니다.</p>
            </details>
            <details>
              <summary>우리 제품에 맞게 장비를 만들 수 있나요?</summary>
              <p>모든 장비는 제품 형상 · 생산량 · 설치 공간을 보고 설계합니다. 제품 사진과 하루 생산량을 보내 주세요.</p>
            </details>
            <details>
              <summary>다른 회사 장비도 AS가 되나요?</summary>
              <p>장비 상태를 먼저 확인해야 합니다. 사진이나 영상을 보내 주시면 가능 여부를 안내드립니다.</p>
            </details>
          </div>
        </aside>
      </section>
    </main>
  );
}
