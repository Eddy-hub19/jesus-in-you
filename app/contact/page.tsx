import { Footer,Header,MainScript,Sprite } from "@/components/Chrome"
import ContactPath from "@/components/ContactPath"
import s from "@/components/Discovery.module.css"
export const metadata={title:"Связаться с Даниилом",alternates:{canonical:"/contact"}}
export default function ContactPage() {
  return <><Sprite/><Header base="/"/><main className={s.shell}><p className={s.eyebrow}>Служение · Связь</p>
    <h1 className={s.title}>Связаться со мной</h1><p className={s.lead}>Выберите, с чем хотите обратиться.</p>
    <ContactPath/><p><a className="textlink" href="/questions">Вопросы, комментарии и молитвенные нужды →</a></p><p><a className="textlink" href="/questions#prayers">Оставить публичную молитвенную просьбу →</a></p>
  </main><Footer base="/"/><MainScript/></>
}
