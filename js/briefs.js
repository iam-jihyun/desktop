// 작품 창 슬라이드 형식(한 장에 한 가지씩 크게)에 쓰는 짧은 글.
// 여기 적힌 작품만 새 형식으로 열리고, 나머지는 예전 형식 그대로.
// 원래 긴 글(data.js)은 창 맨 아래 "자세한 설명 보기"에 그대로 남아 있음.
//
//   line : 한 줄 요약 (무엇을, 어떻게)
//   en   : 표지의 영어 꾸밈 글자 (필기체)
//   intro: 두세 줄 소개
//   kind : 'Solo' 혼자 / 'Team' 팀
//   role : 맡은 일 한 줄
//   did  : 내가 한 일 (짧게 3~4개)
//   gallery: 오른쪽에 차례로 나오는 그림
//     { img, t: 제목, d: 한 줄 설명, bg }             그림 한 장
//     { imgs: [..], t, d, bg }                      나란히 두 장 이상
//     { colors: [[이름, '#hex'], ...], t, d }        색 견본
const BRIEF = {
  diinye: {
    line: '9년 된 전공을, 이름 하나와 점 하나로.',
    en: 'brand identity',
    intro: "한림대학교 디지털인문예술전공(디인예)의 브랜드 아이덴티티. 슬로건 '먼저 와 있던 곳, 먼저 가 있을 곳.'을 선보다 한 발 앞에 놓인 파란 점으로 보여 줬다.",
    kind: 'Solo',
    role: '브랜드 기획 · 로고 · 편집 · 웹 (혼자)',
    did: [
      "학생·교수님 인터뷰로 핵심 단어 '먼저'와 슬로건을 정함",
      "'디인예' 워드마크와 앞선 점 심볼을 디자인",
      '브랜드북·가이드북을 편집 디자인',
      'A2 전시 포스터와 브랜드 웹사이트 제작',
    ],
    gallery: [
      { img: 'diinye-poster.png', en: 'poster', t: '전시 포스터 · A2', d: '슬로건, 워드마크, 앞선 점을 한 장에 모았다.', bg: '#0D0E10' },
      { img: 'diinye-logo.png', en: 'wordmark', t: '워드마크 + 앞선 점', d: "굵은 고딕 '디인예' 뒤에, 선보다 한 발 앞선 파란 점.", bg: '#fff' },
      { img: 'diinye-guide-02.png', en: 'symbol', t: '심볼', d: '선은 지나온 9년, 점은 그보다 먼저 가 있는 곳.', bg: '#0D0E10', crop: true },
      { colors: [['먹', '#0D0E10'], ['은백', '#E9EBEE'], ['강철', '#8A8F98'], ['파랑', '#3D5BFF']], en: 'colors', t: '색', d: '하는 일이 많은 전공이라 색은 줄이고, 파랑은 점에만 쓴다.' },
      { imgs: ['diinye-book-01.png', 'diinye-book-04.png'], en: 'brand book', t: '브랜드북 · A5', d: "표지, 그리고 핵심 단어 '미래'와 슬로건.", bg: '#0D0E10' },
      { imgs: ['diinye-book-06.png', 'diinye-book-11.png'], en: 'inside the book', t: '숫자로 본 9년 · 디지털 문명의 주인공', d: '2017년부터의 기록과 전공이 그리는 사람.', bg: '#0D0E10' },
      { imgs: ['diinye-book-12.png', 'diinye-book-13.png'], en: 'why a dot?', t: '왜 점인가', d: '이름과 점을 고른 이유를 짧은 질문과 답으로.', bg: '#0D0E10' },
      { img: 'diinye-guide-01.png', en: 'guide book', t: '가이드북 · 쓰는 법', d: '로고·색·서체를 누가 써도 똑같이 쓰도록 정리한 규칙.', bg: '#0D0E10', crop: true },
    ],
  },
};
