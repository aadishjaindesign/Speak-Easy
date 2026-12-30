const P = {
  words: <><path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z" /><path d="M8 10h6M8 14h4" /></>,
  fix: <path d="m4 12 5 5L20 6" />,
  build: <><rect x="3" y="4" width="8" height="6" rx="2" /><rect x="13" y="4" width="8" height="6" rx="2" /><rect x="7" y="14" width="10" height="6" rx="2" /></>,
  talk: <path d="M4 5h16v11H11l-5 4v-4H4z" />,
  speak: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>
};
export default function Icon({ k }) { return <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{P[k]}</svg>; }
