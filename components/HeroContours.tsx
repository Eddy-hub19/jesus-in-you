import styles from "./HeroContours.module.css"

export default function HeroContours() {
  return <div className={styles.backdrop} aria-hidden="true">
    <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="hero-ribbon-color" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#78a9cc"/><stop offset=".45" stopColor="#91bfa7"/><stop offset="1" stopColor="#ad90cf"/>
        </linearGradient>
      </defs>
      <g className={styles.ribbon}>
        <path d="M-80 312C170 108 303 422 580 256S940 75 1280 176L1280 335C990 216 836 269 596 354S158 264-80 420Z" fill="url(#hero-ribbon-color)" opacity=".18"/>
        <g fill="none" stroke="url(#hero-ribbon-color)" strokeWidth="1.3" opacity=".62">
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M-80 ${278+i*13} C170 ${74+i*13} 303 ${388+i*13} 580 ${222+i*13} S940 ${41+i*13} 1280 ${142+i*13}`}/>)}
        </g>
      </g>
      <g className={styles.rings} fill="none" stroke="#9c87bc" opacity=".35">
        {[34,49,65,82].map(r => <circle key={r} cx="1115" cy="65" r={r}/>)}
        <path d="M1115 -26a91 91 0 0 1 88 68" strokeWidth="2.5" strokeLinecap="round"/>
      </g>
    </svg>
  </div>
}
