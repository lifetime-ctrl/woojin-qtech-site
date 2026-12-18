import { ArrowUpRight, Copy, Mail, Phone, Printer, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import { company, mailHref, telHref } from "../data/company";

const equipmentOptions = [
  "샌딩 가공 (임가공)",
  "인덱스 샌드블라스트",
  "컨베어 샌드블라스트",
  "캐비닛 타입 샌드블라스트",
  "에이프런(드럼) 타입 샌드블라스트",
  "포터블 샌드블라스트",
  "집진기",
  "소모품 · 연마재",
  "기타 / 맞춤 제작",
];

const inquiryTypes = ["신규 장비 견적", "샌딩 가공 의뢰", "기술 상담", "소모품 · 연마재 구매", "A/S · 수리"];

type FormState = {
  company: string;
  name: string;
  phone: string;
  email: string;
  equipment: string;
  type: string;
  material: string;
  size: string;
  volume: string;
  dueDate: string;
  message: string;
};

const empty: FormState = {
  company: "",
  name: "",
  phone: "",
  email: "",
  equipment: equipmentOptions[1],
  type: inquiryTypes[0],
  material: "",
  size: "",
  volume: "",
  dueDate: "",
  message: "",
};

function buildBody(f: FormState) {
  return [
    "[우진큐앤텍 홈페이지 견적 문의]",
    "",
    `■ 회사명: ${f.company}`,
    `■ 담당자: ${f.name}`,
    `■ 연락처: ${f.phone}`,
    `■ 이메일: ${f.email || "-"}`,
    "",
    `■ 문의 유형: ${f.type}`,
    `■ 관심 장비 · 가공: ${f.equipment}`,
    `■ 작업물 재질: ${f.material || "-"}`,
    `■ 작업물 크기: ${f.size || "-"}`,
    `■ 생산량(일/월): ${f.volume || "-"}`,
    `■ 희망 납기: ${f.dueDate || "-"}`,
    "",
    "■ 요청 사항",
    f.message || "-",
  ].join("\n");
}

export default function QuotePage() {
  const [params] = useSearchParams();
  const [form, setForm] = useState<FormState>(() => {
    const item = params.get("item");
    if (item && equipmentOptions.includes(item)) {
      return {
        ...empty,
        equipment: item,
        type: item.startsWith("샌딩 가공") ? "샌딩 가공 의뢰" : empty.type,
      };
    }
    return empty;
  });
  const [status, setStatus] = useState<"" | "opened" | "copied" | "copy-failed">("");

  const update = (key: keyof FormState) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const subject = `[견적문의] ${form.company || "회사명"} - ${form.equipment}`;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBody(form))}`;
    window.location.href = href;
    setStatus("opened");
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${buildBody(form)}`);
      setStatus("copied");
    } catch {
      setStatus("copy-failed");
    }
  };

  return (
    <PageTransition>
      <section className="page-hero page-hero-short">
        <div className="page-hero-inner">
          <p className="eyebrow">QUOTE REQUEST</p>
          <h1>견적 문의</h1>
          <p>
            필요한 장비와 작업물 정보를 남겨 주시면 확인 후 담당자가 견적과
            함께 연락드립니다. 정보가 자세할수록 정확한 견적을 받으실 수
            있습니다.
          </p>
          <span className="page-hero-index">WOOJIN Q&amp;TECH</span>
        </div>
      </section>

      <section className="section quote-section">
        <form className="quote-form" onSubmit={onSubmit}>
          <fieldset>
            <legend>
              <span>01</span> 고객 정보
            </legend>
            <div className="form-grid">
              <label>
                <span>회사명 <em>*</em></span>
                <input required value={form.company} onChange={(e) => update("company")(e.target.value)} placeholder="예) ○○산업" />
              </label>
              <label>
                <span>담당자 <em>*</em></span>
                <input required value={form.name} onChange={(e) => update("name")(e.target.value)} placeholder="성함 / 직함" />
              </label>
              <label>
                <span>연락처 <em>*</em></span>
                <input required type="tel" value={form.phone} onChange={(e) => update("phone")(e.target.value)} placeholder="010-0000-0000" />
              </label>
              <label>
                이메일
                <input type="email" value={form.email} onChange={(e) => update("email")(e.target.value)} placeholder="회신받을 메일 주소" />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>
              <span>02</span> 문의 내용
            </legend>
            <div className="chip-group" role="radiogroup" aria-label="문의 유형">
              {inquiryTypes.map((type) => (
                <button
                  type="button"
                  key={type}
                  role="radio"
                  aria-checked={form.type === type}
                  className={form.type === type ? "chip is-active" : "chip"}
                  onClick={() => update("type")(type)}
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="form-grid">
              <label className="span-2">
                관심 장비 · 가공
                <select value={form.equipment} onChange={(e) => update("equipment")(e.target.value)}>
                  {equipmentOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label>
                작업물 재질
                <input value={form.material} onChange={(e) => update("material")(e.target.value)} placeholder="예) SCM440 열처리품" />
              </label>
              <label>
                작업물 크기
                <input value={form.size} onChange={(e) => update("size")(e.target.value)} placeholder="예) Ø80 × L150 mm" />
              </label>
              <label>
                생산량 (일 / 월)
                <input value={form.volume} onChange={(e) => update("volume")(e.target.value)} placeholder="예) 하루 500개" />
              </label>
              <label>
                희망 납기
                <input value={form.dueDate} onChange={(e) => update("dueDate")(e.target.value)} placeholder="예) 2027년 3월" />
              </label>
              <label className="span-2">
                요청 사항
                <textarea
                  rows={6}
                  value={form.message}
                  onChange={(e) => update("message")(e.target.value)}
                  placeholder="원하는 표면 상태, 현재 공정, 설치 공간, 도면 · 사진 첨부 여부 등을 적어 주세요."
                />
              </label>
            </div>
          </fieldset>

          <p className="form-notice">
            입력하신 정보는 견적 회신과 상담에만 사용합니다. <strong>견적 요청 메일 작성</strong>을
            누르면 메일 앱에 내용이 채워진 새 메일이 열리며, 메일 앱에서 <strong>보내기</strong>를
            눌러야 접수됩니다. 도면이나 사진은 그 메일에 첨부해 주세요.
          </p>

          <div className="form-actions">
            <button className="button button-primary" type="submit">
              견적 요청 메일 작성 <Send size={16} aria-hidden="true" />
            </button>
            <button className="button button-outline" type="button" onClick={onCopy}>
              내용 복사 <Copy size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="form-status" role="status">
            {status === "opened" &&
              `메일 앱이 열리지 않았다면 '내용 복사'를 누른 뒤 ${company.email} 로 직접 보내 주세요.`}
            {status === "copied" && `복사했습니다. ${company.email} 로 메일을 보내 주세요.`}
            {status === "copy-failed" && "복사하지 못했습니다. 내용을 직접 선택해 복사해 주세요."}
          </p>
        </form>

        <aside className="quote-aside">
          <p className="eyebrow">DIRECT CONTACT</p>
          <h2>바로 연락하기</h2>
          <p>급하신 문의는 전화로 연락 주시면 빠르게 안내해 드립니다.</p>
          <ul>
            <li>
              <Phone size={17} aria-hidden="true" />
              <span>전화</span>
              <a href={telHref}>{company.tel}</a>
            </li>
            <li>
              <Printer size={17} aria-hidden="true" />
              <span>팩스</span>
              <strong>{company.fax}</strong>
            </li>
            <li>
              <Mail size={17} aria-hidden="true" />
              <span>이메일</span>
              <a href={mailHref}>{company.email}</a>
            </li>
          </ul>
          <div className="quote-tip">
            <strong>정확한 견적을 위한 체크리스트</strong>
            <ol>
              <li>작업물 도면 또는 사진</li>
              <li>재질과 열처리 여부</li>
              <li>원하는 표면 상태(청정 · 바리 제거 · 거칠기 등)</li>
              <li>시간당 · 일일 처리량</li>
              <li>설치 공간과 전원 · 에어 조건</li>
            </ol>
          </div>
          <a className="text-link" href={telHref}>
            {company.tel} 전화 걸기 <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </aside>
      </section>
    </PageTransition>
  );
}
