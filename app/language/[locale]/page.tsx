import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { CSSProperties } from "react";

const copies = {
  uk: {
    title: "Христос у тобі", nav: "Мова", tagline: "Віра · Життя · Служіння", lead: "Місце, де можна познайомитися з Ісусом Христом, пізнавати любов Небесного Отця, вивчати Святе Письмо та зростати у вірі.",
    mission: "Для чого створено цей проєкт?", missionBody: "Назва проєкту походить із Кол. 1:27. Християнство — не лише знання про Бога, а життя з Ним через Ісуса Христа. Ми хочемо допомагати людям почути Євангеліє, глибше розуміти Писання, знаходити свою ідентичність у Христі та зростати в любові.",
    gospel: "Познайомся з Ісусом", gospelBody: "Ісус Христос — Син Божий, істинний Бог та істинна людина. Через гріх людина потребує примирення з Богом. Христос помер за наші гріхи та воскрес, відкривши шлях до прощення і вічного життя. Спасіння — дар Божої благодаті, який приймаємо вірою; добрі діла є плодом нового життя, а не ціною спасіння.", refs: "Ів. 1:1, 14 · Рим. 3:23–24 · 1 Кор. 15:3–4 · Еф. 2:8–10",
    steps: "Перші кроки віри", items: ["Звернися до Бога щирою молитвою, визнай свої гріхи та довірся Христу.", "Почни читати Євангеліє від Івана, роздумуй над текстом та відповідай Богові молитвою.", "Знайди християнську громаду, де вивчають Писання, моляться та підтримують одне одного. Дізнайся про хрещення.", "Виявляй любов до ближніх і навчайся застосовувати Слово Боже у щоденному житті."],
    prayer: "Молитва", prayerBody: "Господи Ісусе, навчи мене довіряти Тобі, пізнавати любов Отця та жити за Твоїм Словом. Дякую за Твою благодать. Амінь.",
    about: "Про автора і служіння", aboutBody: "Даніїл Бєліков родом з України, живе в Італії та служить у християнській громаді «Любов і зцілення» у Венеції-Местре. Він працює з молоддю, веде домашні групи, навчає Писання та ділиться Євангелієм.",
    resources: "Продовжити навчання", note: "Ця сторінка перекладена українською. Бібліотека, школа учнівства, блог та інші інтерактивні матеріали наразі російською; переклади додаватимуться поступово.", links:["Школа учнівства — 8 уроків", "Біблійні інструменти", "Книги", "Блог", "Зв’язатися в Telegram"], ru: "Повна версія російською"
  },
  it: {
    title: "Cristo in te", nav: "Lingua", tagline: "Fede · Vita · Servizio", lead: "Un luogo per conoscere Gesù Cristo, scoprire l’amore del Padre celeste, studiare le Scritture e crescere nella fede.",
    mission: "Perché nasce questo progetto?", missionBody: "Il nome del progetto si ispira a Colossesi 1:27. Il cristianesimo non è soltanto conoscenza di Dio, ma vita con Lui attraverso Gesù Cristo. Desideriamo aiutare le persone ad ascoltare il Vangelo, comprendere le Scritture, scoprire la propria identità in Cristo e crescere nell’amore.",
    gospel: "Conosci Gesù", gospelBody: "Gesù Cristo è il Figlio di Dio, vero Dio e vero uomo. A causa del peccato abbiamo bisogno di essere riconciliati con Dio. Cristo è morto per i nostri peccati ed è risorto, aprendoci la via al perdono e alla vita eterna. La salvezza è un dono della grazia di Dio, ricevuto mediante la fede; le opere buone sono il frutto della vita nuova, non il prezzo della salvezza.", refs: "Giovanni 1:1, 14 · Romani 3:23–24 · 1 Corinzi 15:3–4 · Efesini 2:8–10",
    steps: "Primi passi nella fede", items: ["Rivolgiti a Dio con una preghiera sincera, riconosci i tuoi peccati e confida in Cristo.", "Inizia a leggere il Vangelo secondo Giovanni, rifletti sul testo e rispondi a Dio in preghiera.", "Cerca una comunità cristiana dove si studia la Bibbia, si prega e ci si sostiene. Informati sul battesimo.", "Ama il prossimo e impara a mettere in pratica la Parola di Dio nella vita quotidiana."],
    prayer: "Preghiera", prayerBody: "Signore Gesù, insegnami a confidare in Te, a conoscere l’amore del Padre e a vivere secondo la Tua Parola. Grazie per la Tua grazia. Amen.",
    about: "L’autore e il suo servizio", aboutBody: "Daniil Belikov è originario dell’Ucraina, vive in Italia e serve nella comunità cristiana «Amore e guarigione» a Venezia-Mestre. Si occupa dei giovani, guida gruppi in casa, insegna le Scritture e condivide il Vangelo.",
    resources: "Continua il percorso", note: "Questa pagina è disponibile in italiano. La biblioteca, il corso di discepolato, il blog e gli altri strumenti interattivi sono per ora in russo; le traduzioni verranno aggiunte gradualmente.", links:["Scuola di discepolato — 8 lezioni", "Strumenti biblici", "Libri", "Blog", "Scrivimi su Telegram"], ru: "Sito completo in russo"
  },
  en: {
    title: "Christ in You", nav: "Language", tagline: "Faith · Life · Ministry", lead: "A place to encounter Jesus Christ, discover the love of the heavenly Father, study Scripture, and grow in faith.",
    mission: "Why was this project created?", missionBody: "The name of this project comes from Colossians 1:27. Christianity is not merely knowledge about God, but life with Him through Jesus Christ. We want to help people hear the gospel, understand Scripture more deeply, discover their identity in Christ, and grow in love.",
    gospel: "Meet Jesus", gospelBody: "Jesus Christ is the Son of God, truly God and truly human. Because of sin, we need reconciliation with God. Christ died for our sins and rose again, opening the way to forgiveness and eternal life. Salvation is a gift of God’s grace, received through faith; good works are the fruit of new life, not the price of salvation.", refs: "John 1:1, 14 · Romans 3:23–24 · 1 Corinthians 15:3–4 · Ephesians 2:8–10",
    steps: "First steps of faith", items: ["Turn to God in sincere prayer, confess your sins, and trust in Christ.", "Begin reading the Gospel of John, reflect on the text, and respond to God in prayer.", "Find a Christian community where people study Scripture, pray, and support one another. Learn about baptism.", "Love your neighbours and learn to put God’s Word into practice every day."],
    prayer: "Prayer", prayerBody: "Lord Jesus, teach me to trust You, know the Father’s love, and live according to Your Word. Thank You for Your grace. Amen.",
    about: "About the author and ministry", aboutBody: "Daniil Belikov is originally from Ukraine, lives in Italy, and serves in the Christian community Love and Healing in Venice-Mestre. He works with young people, leads home groups, teaches Scripture, and shares the gospel.",
    resources: "Continue learning", note: "This page is available in English. The library, discipleship school, blog, and other interactive tools are currently in Russian; translations will be added gradually.", links:["Discipleship school — 8 lessons", "Bible study tools", "Books", "Blog", "Contact me on Telegram"], ru: "Full Russian website"
  }
} as const;

type Locale = keyof typeof copies;
type Props = { params: Promise<{ locale: string }> };
const locales = Object.keys(copies) as Locale[];
function valid(s: string): s is Locale { return locales.includes(s as Locale); }
export function generateStaticParams() { return locales.map(locale => ({ locale })); }
export const dynamicParams = false;
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const {locale} = await params;
  if (!valid(locale)) return {};
  return { title: copies[locale].title, description: copies[locale].lead, alternates: { canonical: "/language/" + locale, languages: { ru: "/", uk: "/language/uk", it: "/language/it", en: "/language/en", "x-default": "/" } } };
}
const panel: CSSProperties = { background: "#fffdf9", border: "1px solid #dfcfb9", borderRadius: 22, padding: "clamp(20px,4vw,36px)", marginBottom: 18, color: "#352a20" };
const linkStyle: CSSProperties = { display: "inline-flex", padding: "10px 16px", borderRadius: 12, border: "1px solid #c8ad84", fontWeight: 600, color: "#52391c", textDecoration: "none", background: "#fff9ee" };
const links = ["/discipleship", "/#bible-tools", "/books", "/blog", "https://t.me/daniilbielikov"] as const;
const langNames = { uk: "Українська", it: "Italiano", en: "English" } as const;
export default async function InternationalWelcome({ params }: Props) {
  const { locale } = await params;
  if (!valid(locale)) notFound();
  const t = copies[locale];
  return <main lang={locale} style={{ maxWidth: 980, margin: "0 auto", padding: "clamp(16px,4vw,42px)", color: "#352a20", lineHeight: 1.65 }}>
    <nav aria-label={t.nav} style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:24}}>
      <Link href="/" lang="ru" style={linkStyle}>Русский</Link>
      {locales.map(l => <Link key={l} href={"/language/"+l} lang={l} aria-current={l===locale?"page":undefined} style={{...linkStyle,background:l===locale?"#ead4ad":"#fff9ee"}}>{langNames[l]}</Link>)}
    </nav>
    <header style={{...panel,background:"#f4e3c9",display:"grid",gap:12}}>
      <img src="/img/logo-heart.png" alt="" width={64} height={64} />
      <p style={{fontWeight:600,margin:0}}>{t.tagline}</p>
      <h1 style={{fontSize:"clamp(40px,7vw,68px)",margin:0,lineHeight:1.05}}>{t.title}</h1>
      <p style={{fontSize:"clamp(18px,2.4vw,23px)",margin:0}}>{t.lead}</p>
    </header>
    <section style={panel}><h2>{t.mission}</h2><p>{t.missionBody}</p></section>
    <section style={panel}><h2>{t.gospel}</h2><p>{t.gospelBody}</p><p style={{fontSize:14,color:"#6c4c28"}}>{t.refs}</p></section>
    <section style={panel}><h2>{t.steps}</h2><ol style={{paddingInlineStart:24,display:"grid",gap:10}}>{t.items.map(item=><li key={item}>{item}</li>)}</ol><h3>{t.prayer}</h3><p>{t.prayerBody}</p></section>
    <section style={panel}><h2>{t.about}</h2><p>{t.aboutBody}</p></section>
    <section style={panel}><h2>{t.resources}</h2><p>{t.note}</p><div style={{display:"flex",flexWrap:"wrap",gap:10}}>{t.links.map((label,i)=><a key={label} href={links[i]} style={linkStyle}>{label}</a>)}</div></section>
    <Link href="/" style={linkStyle}>{t.ru}</Link>
  </main>;
}
