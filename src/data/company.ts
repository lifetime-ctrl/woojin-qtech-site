export const company = {
  name: "우진큐앤텍",
  englishName: "WOOJIN Q&TECH",
  address: "경남 김해시 진례면 테크노밸리 1로 191 C동",
  tel: "055-333-7987",
  fax: "055-333-7982",
  email: "wj0115@daum.net",
};

export const telHref = `tel:${company.tel.replace(/-/g, "")}`;
export const mailHref = `mailto:${company.email}`;
export const mapHref = `https://map.naver.com/p/search/${encodeURIComponent(
  "김해시 진례면 테크노밸리1로 191",
)}`;
