"use client"
import {useCallback,useEffect,useRef,useState} from "react"
import type {FormEvent} from "react"
import type {Session} from "@supabase/supabase-js"
import {useSearchParams} from "next/navigation"
import {memberClient,localBookmarks} from "@/lib/member-client"
import type {Bookmark} from "@/lib/member-client"
import MemberDiary from "./MemberDiary"
import s from "./MemberSpace.module.css"
type Profile={user_id:string;username:string;display_name:string;bio:string;avatar:number;is_public:boolean}
type Post={id:string;user_id:string;title:string;body:string;kind:string;status:string;created_at:string;member_profiles:Profile|null}
type Comment={id:string;body:string;created_at:string;member_profiles:Profile|null}
const kinds:Record<string,string>={reflection:"Размышление",testimony:"Свидетельство",prayer:"Молитва"}
const stateLabels:Record<string,string>={pending:"На проверке",published:"Одобрено",hidden:"Скрыто"}
const blankProfile={username:"",display_name:"",bio:"",avatar:1,is_public:false}
const profileFields="user_id,username,display_name,bio,avatar,is_public"
const postFields=`id,user_id,title,body,kind,status,created_at,member_profiles:member_profiles!member_posts_user_id_fkey(${profileFields})` as const
const date=(v:string)=>new Date(v).toLocaleDateString("ru-RU")
const avatar=(n:number)=>"/img/daniil-white-"+(Number.isInteger(n)&&n>=0&&n<=2?n:1)+".webp"
const callback=()=>window.location.origin+"/account"
const initialView=(view:string|null)=>["feed","people","profile","journal","bookmarks","posts","following","privacy"].includes(view??"")?view!:"home"
const REGISTER_ENABLED=process.env.NEXT_PUBLIC_MEMBER_EMAIL_REGISTRATION!=="off"
const GOOGLE_ENABLED=process.env.NEXT_PUBLIC_MEMBER_GOOGLE_LOGIN==="on"
const spaces=[
 {id:"home",label:"Мой аккаунт",icon:"⌂",detail:"Твой путь и быстрые действия"},
 {id:"feed",label:"Лента",icon:"✦",detail:"Размышления, молитвы, свидетельства"},
 {id:"people",label:"Участники",icon:"◎",detail:"Найди людей и их публичные профили"},
 {id:"profile",label:"Профиль",icon:"◎",detail:"Никнейм, аватар и видимость"},
 {id:"posts",label:"Мои посты",icon:"✎",detail:"Публикуй и проверяй статус"},
 {id:"journal",label:"Дневник",icon:"▤",detail:"Зашифрованные личные записи"},
 {id:"bookmarks",label:"Избранное",icon:"♡",detail:"Твои сохранённые материалы"},
 {id:"following",label:"Подписки",icon:"◈",detail:"Публикации выбранных участников"},
 {id:"privacy",label:"Приватность",icon:"◇",detail:"Что видно другим и как защитить аккаунт"},
] as const
const guideCopy:Record<string,{pose:number;title:string;text:string;steps?:string[]}>={
 login:{pose:1,title:"Привет, я Даниил!",text:"Рад, что ты здесь. Войди в своё пространство или создай аккаунт — я помогу тебе на каждом шаге.",steps:["Введи подтверждённый email","Введи свой пароль","Нажми «Войти»"]},
 signup:{pose:0,title:"Начнём вместе!",text:"Регистрация бесплатна. Выбирай уникальный пароль, а имя и никнейм настроишь позже.",steps:["Укажи свою почту и пароль","Подтверди правила сообщества","Открой письмо и подтверди почту"]},
 reset:{pose:2,title:"Не переживай, если забыл пароль",text:"Укажи почту аккаунта. Если он существует, придёт защищённая ссылка для восстановления."},
 recovery:{pose:2,title:"Почти готово!",text:"Выбери новый уникальный пароль. Никогда не передавай свой пароль другим людям."},
 home:{pose:1,title:"Добро пожаловать в твоё пространство!",text:"Начни с профиля или открой закрытый дневник. Можно общаться, а можно просто читать — решаешь ты."},
 feed:{pose:3,title:"Здесь мы поддерживаем друг друга",text:"Читай одобренные посты, выбирай интересные темы и делись своим опытом с уважением к людям."},
 people:{pose:1,title:"Познакомимся?",text:"Найди человека по имени или никнейму. Здесь только те, кто сам открыл свой профиль."},
 profile:{pose:2,title:"Покажи себя так, как хочешь",text:"Профиль закрыт по умолчанию. Если включишь публичность, другие увидят только выбранные данные и одобренные посты."},
 posts:{pose:5,title:"Поделись тем, что приносит жизнь",text:"Размышление, свидетельство или молитвенная просьба — выбери тему. Публикация появится после проверки."},
 journal:{pose:4,title:"Это пространство только для тебя",text:"Дневник шифруется отдельной фразой на твоём устройстве. Сохрани её надёжно и закрывай дневник, когда заканчиваешь."},
 bookmarks:{pose:1,title:"Собирай то, что хочется перечитать",text:"Сохраняй статьи, книги и проповеди в аккаунт. Они появятся здесь и будут доступны на твоих устройствах."},
 following:{pose:1,title:"Оставайся на связи",text:"Подписывайся на тех, чьи посты хочешь читать. Твои подписки не показываются другим участникам."},
 privacy:{pose:2,title:"Твоё доверие важно",text:"Я покажу, что защищено, какие данные могут быть видны и как самому управлять приватностью."},
}
function SpaceGuide({context}:{context:string}){
 const g=guideCopy[context]??guideCopy.home
 return <aside className={s.spaceGuide} aria-label="Даниил — помощник"><img src={"/academy/mentor-"+g.pose+".webp"} alt="" width="108" height="108"/><div><span className={s.guideLabel}>Даниил · проводник</span><h2>{g.title}</h2><p>{g.text}</p>{g.steps&&<ol className={s.guideSteps}>{g.steps.map(step=><li key={step}>{step}</li>)}</ol>}</div></aside>
}
function PrivacyCenter(){return <div className={s.privacyContent}>
 <div className={s.privacyTiles}><article><strong>◎ Профиль</strong><p>Закрыт по умолчанию. Ты выбираешь, показывать ли имя, никнейм, описание и аватар. Публичные материалы могут копироваться другими.</p></article><article><strong>◇ Почта и пароль</strong><p>Почта не публикуется. Сервис авторизации хранит хеш пароля, не его открытый текст. Уполномоченные администраторы инфраструктуры могут видеть email для поддержки; не передавай пароль никому.</p></article><article><strong>▤ Личный дневник</strong><p>Записи шифруются на твоём устройстве отдельной ключевой фразой. В штатной работе сервер получает зашифрованные данные. Если потеряешь фразу, администратор не сможет восстановить текст.</p></article><article><strong>♡ Избранное и подписки</strong><p>Другие участники не видят твоих сохранений, отметок и подписок. Доступ ограничивают правила базы; технический доступ администраторов инфраструктуры не равен публичному доступу.</p></article></div>
 <h3>Как защитить себя</h3><ul className={s.rules}><li>Используй уникальный длинный пароль и защищай свою почту.</li><li>Не публикуй чужие данные, личные адреса и телефон.</li><li>Не передавай ключевую фразу дневника. Закрывай его на общем устройстве.</li><li>Публикации и комментарии проверяются перед показом. Для жалоб, исправления данных или удаления аккаунта <a className={s.link} href="/contact">напиши администратору</a>.</li></ul><p className={s.subtle}>Ни одна система не может обещать абсолютную защиту от взлома. Мы разделяем публичные и личные данные, используем подтверждение почты, разграничение доступа и шифрование дневника.</p>
 </div>}
function MemberNav({view,signedIn,signout}:{view:string;signedIn:boolean;signout:()=>void}){return <nav className={s.spaceNav} aria-label="Личное пространство">{spaces.filter(item=>signedIn||["home","feed","people","privacy"].includes(item.id)).map(item=><a href={"/account?view="+item.id} key={item.id} aria-current={view===item.id?"page":undefined}><span aria-hidden="true">{item.icon}</span><b>{item.label}</b></a>)}{signedIn&&<button type="button" className={s.navExit} onClick={signout}>Выйти</button>}</nav>}
function AuthPanel({recovery,onRecovered}:{recovery:boolean;onRecovered:()=>void}){
 const wantedMode=useSearchParams().get("mode")
 const [mode,setMode]=useState<"login"|"signup"|"reset">(wantedMode==="signup"?"signup":wantedMode==="reset"?"reset":"login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("")
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");try{
  const c=memberClient()
  if(recovery){const {error}=await c.auth.updateUser({password});if(error)throw error;setPassword("");onRecovered();setMessage("Пароль изменён.");return}
  if(mode==="signup"){
   if(!REGISTER_ENABLED||!consent)throw new Error("Регистрация пока не открыта.")
   const {error}=await c.auth.signUp({email,password,options:{emailRedirectTo:callback()}});if(error)throw error;setMessage("Если регистрация доступна для этого адреса, открой письмо с подтверждением. Проверь папку «Спам», если письма нет.")
  }else if(mode==="reset"){
   if(!REGISTER_ENABLED)throw new Error("Восстановление по email пока не подключено.")
   const {error}=await c.auth.resetPasswordForEmail(email,{redirectTo:callback()});if(error)throw error;setMessage("Если такой аккаунт есть, на почту придёт письмо с инструкцией.")
  }else{const {error}=await c.auth.signInWithPassword({email,password});if(error)throw error}
 }catch{setMessage(recovery?"Не удалось изменить пароль. Попробуй ещё раз.":mode==="login"?"Не удалось войти. Проверь пароль, адрес и подтверждение почты.":"Письмо пока не удалось отправить. Попробуй позже.")}finally{setBusy(false);setPassword("")}}
 async function google(){setBusy(true);try{const {error}=await memberClient().auth.signInWithOAuth({provider:"google",options:{redirectTo:callback()}});if(error)throw error}catch{setMessage("Вход Google сейчас недоступен.");setBusy(false)}}
 return <section className={s.authStage}><SpaceGuide context={recovery?"recovery":mode}/><div className={`${s.panel} ${s.authPanel}`}><h2>{recovery?"Новый пароль":mode==="signup"?"Создать аккаунт":mode==="reset"?"Восстановить пароль":"Войти в личное пространство"}</h2>
 {!recovery&&<div className={s.tabs}><button type="button" aria-pressed={mode==="login"} onClick={()=>{setMode("login");setMessage("")}}>Вход</button><button type="button" aria-pressed={mode==="signup"} onClick={()=>{setMode("signup");setMessage("")}}>Регистрация</button></div>}
 {!recovery&&mode==="signup"&&!REGISTER_ENABLED?<div className={s.notice}>Открытая регистрация по почте ещё не подключена. Пока можно пользоваться сайтом без аккаунта и сохранять записи локально. {GOOGLE_ENABLED&&"Также доступен вход Google."}</div>:!recovery&&mode==="reset"&&!REGISTER_ENABLED?<div className={s.notice}>Отправка писем восстановления пока не настроена.</div>:<form className={s.form} onSubmit={submit}>
 {!recovery&&<label>Электронная почта<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {(recovery||mode!=="reset")&&<label>{recovery?"Новый пароль":"Пароль"}<input type="password" autoComplete={recovery||mode==="signup"?"new-password":"current-password"} minLength={recovery||mode==="signup"?12:1} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)}/>{(recovery||mode==="signup")&&<small>Минимум 12 символов. Лучше уникальный пароль.</small>}</label>}
 {mode==="signup"&&!recovery&&<label className={s.check}><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/> Я понимаю: профиль может быть публичным только по моему выбору, а опубликованные посты доступны другим посетителям. Не публикую чужие личные данные. <a className={s.link} href="#member-privacy">Как используются данные</a></label>}
 <button type="submit" className={s.button} disabled={busy}>{recovery?"Сохранить пароль":mode==="signup"?"Зарегистрироваться":mode==="reset"?"Отправить письмо":"Войти"}</button></form>}
 {!recovery&&<div className={s.actions} style={{marginTop:10}}>{REGISTER_ENABLED&&<button type="button" className={s.secondary} onClick={()=>{setMode("reset");setMessage("")}}>Забыли пароль?</button>}{GOOGLE_ENABLED&&<button type="button" className={s.secondary} disabled={busy} onClick={google}>Войти через Google</button>}</div>}
 {message&&<p className={s.notice} role="status">{message}</p>}</div></section>
}
// These links contain public identifiers only; the database still enforces visibility.
const profileLink=(username:string)=>"/account?member="+encodeURIComponent(username)
const postLink=(id:string)=>"/account?view=feed&post="+encodeURIComponent(id)
const validPostId=(value:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
const searchTerm=(value:string)=>value.normalize("NFKC").replace(/[^\p{L}\p{N} _-]+/gu," ").replace(/\s+/g," ").trim().slice(0,80)
function PublicLink({href,label="Поделиться"}:{href:string;label?:string}){
 const [state,setState]=useState<"idle"|"copied"|"manual">("idle")
 async function copy(){try{await navigator.clipboard.writeText(new URL(href,window.location.origin).href);setState("copied")}catch{setState("manual")}}
 return <span className={s.shareWrap}><button className={s.secondary} type="button" onClick={copy}>{state==="copied"?"✓ Ссылка скопирована":label}</button>{state==="manual"&&<span className={s.shareFallback}><a className={s.link} href={href}>Открыть ссылку</a><small>Скопируй адрес открытой страницы.</small></span>}</span>
}
function SearchBox({value,onSearch,placeholder,label}:{value:string;onSearch:(value:string)=>void;placeholder:string;label:string}){
 const [draft,setDraft]=useState(value)
 return <form className={s.communitySearch} role="search" aria-label={label} onSubmit={e=>{e.preventDefault();onSearch(searchTerm(draft));}}>
 <input aria-label={label} type="search" placeholder={placeholder} maxLength={80} value={draft} onChange={e=>setDraft(e.target.value)}/>
 <button className={s.button} type="submit">Найти</button>{value&&<button className={s.secondary} type="button" onClick={()=>{setDraft("");onSearch("")}}>Сбросить</button>}</form>
}
function People({userId}:{userId?:string}){
 const [query,setQuery]=useState(""),[page,setPage]=useState(0),[people,setPeople]=useState<Profile[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[more,setMore]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{let active=true;setLoading(true);setError("");setMore(false);setPeople([])
 async function load(){try{
  const c=memberClient()
  // Only public profiles; do not query auth.users or private account data.
  let q=c.from("member_profiles").select(profileFields).eq("is_public",true).order("username",{ascending:true})
  if(query){const pattern=query.replace(/_/g,"\\_");q=q.or(`username.ilike.*${pattern}*,display_name.ilike.*${pattern}*`)}
  const {data,error}=await q.range(page*16,page*16+16);if(error)throw error
  if(active){setMore((data??[]).length>16);setPeople((data??[]).slice(0,16) as Profile[])}
 }catch{if(active)setError("Не удалось загрузить участников.")}finally{if(active)setLoading(false)}}
 void load();return()=>{active=false}},[query,page,retry])
 return <section><div className={s.panel}><div className={s.sectionHeading}><div><h2>Участники сообщества</h2><p>Знакомься с людьми, читай их публикации и подписывайся на интересные страницы.</p></div><a className={s.link} href="/account?view=feed">Открыть ленту →</a></div>
 <SearchBox value={query} onSearch={v=>{setQuery(v);setPage(0)}} placeholder="Имя или @никнейм" label="Поиск участников"/>
 <p className={s.subtle}>Закрытые профили здесь не отображаются.</p></div>
 {loading?<p role="status">Загрузка участников…</p>:error?<div className={s.panel}><p role="alert">{error}</p><button className={s.secondary} onClick={()=>setRetry(v=>v+1)}>Повторить</button></div>:people.length===0?<div className={s.panel}><p>{query?"По этому запросу никто не найден. Попробуй другое имя.":"Пока нет доступных публичных профилей."}</p></div>:<div className={s.peopleGrid}>{people.map(person=><article className={s.personCard} key={person.user_id}>
 <div className={s.author}><img src={avatar(person.avatar)} alt=""/><div><a href={profileLink(person.username)}>{person.display_name}</a><div className={s.subtle}>@{person.username}{person.user_id===userId?" · Это ты":""}</div></div></div>
 {person.bio&&<p>{person.bio}</p>}<a className={s.secondary} href={profileLink(person.username)}>Открыть профиль →</a>
 </article>)}</div>}
 <div className={s.actions}>{page>0&&<button className={s.secondary} onClick={()=>setPage(v=>v-1)}>← Назад</button>}{more&&<button className={s.secondary} onClick={()=>setPage(v=>v+1)}>Дальше →</button>}</div></section>
}
function Feed({userId,profile,member,postId,followingOnly=false}:{userId?:string;profile?:Profile|null;member?:string;postId?:string;followingOnly?:boolean}){
 const [posts,setPosts]=useState<Post[]>([]),[author,setAuthor]=useState<Profile|null>(null),[likes,setLikes]=useState<string[]>([]),[follows,setFollows]=useState<string[]>([]),[saved,setSaved]=useState<string[]>([]),[comments,setComments]=useState<Record<string,Comment[]>>({}),[commentState,setCommentState]=useState<Record<string,string>>({}),[expanded,setExpanded]=useState(""),[draft,setDraft]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[page,setPage]=useState(0),[more,setMore]=useState(false),[filter,setFilter]=useState("all"),[query,setQuery]=useState(""),[failure,setFailure]=useState(false)
 const request=useRef(0)
 const load=useCallback(async()=>{const sequence=++request.current;setLoading(true);setStatus("");setMore(false);setFailure(false);try{
 const c=memberClient();let selected:string|undefined
 if(member){const {data,error}=await c.from("member_profiles").select(profileFields).eq("username",member).eq("is_public",true).maybeSingle();if(sequence!==request.current)return;if(error)throw error;if(!data){setAuthor(null);setPosts([]);setStatus("Публичный профиль не найден.");return}setAuthor(data as Profile);selected=data.user_id}
 const [l,f,b]=userId?await Promise.all([c.from("member_likes").select("post_id").eq("user_id",userId),c.from("member_follows").select("target_id").eq("user_id",userId),c.from("member_bookmarks").select("href").eq("user_id",userId).like("href","/account?view=feed&post=%")]):[{data:[],error:null},{data:[],error:null},{data:[],error:null}]
 if(sequence!==request.current)return
 if(l.error||f.error||b.error)throw new Error("Не удалось загрузить личные отметки.")
 setLikes((l.data??[]).map(x=>x.post_id));const ids=(f.data??[]).map(x=>x.target_id);setFollows(ids);setSaved((b.data??[]).map(x=>x.href))
 if(followingOnly&&!ids.length){setPosts([]);return}
 // Public visibility and moderation are required even when requesting one direct link.
 let q=c.from("member_posts").select(`id,user_id,title,body,kind,status,created_at,member_profiles:member_profiles!member_posts_user_id_fkey!inner(${profileFields})` as const).eq("member_profiles.is_public",true).eq("status","published").order("created_at",{ascending:false}).order("id",{ascending:false}).range(page*12,page*12+12)
 if(postId){if(!validPostId(postId)){setPosts([]);return}q=q.eq("id",postId)}
 if(filter!=="all")q=q.eq("kind",filter)
 if(query){const pattern=query.replace(/_/g,"\\_");q=q.or(`title.ilike.*${pattern}*,body.ilike.*${pattern}*`)}
 if(selected)q=q.eq("user_id",selected)
 if(followingOnly)q=q.in("user_id",ids)
 const {data,error}=await q;if(sequence!==request.current)return;if(error)throw error
 const visible=(data??[]).filter(x=>!!x.member_profiles&&((x.member_profiles as unknown as Profile).is_public))
 setMore(visible.length>12);setPosts(visible.slice(0,12) as unknown as Post[])
 }catch{if(sequence===request.current){setPosts([]);setFailure(true);setStatus("Не удалось загрузить ленту. Попробуй ещё раз.")}}finally{if(sequence===request.current)setLoading(false)}},[userId,member,postId,followingOnly,page,filter,query])
 useEffect(()=>{void load();return()=>{request.current++}},[load])
 async function toggle(postId:string){if(!userId||!profile||busy)return;setBusy(true);try{const c=memberClient(),active=likes.includes(postId),r=active?await c.from("member_likes").delete().eq("user_id",userId).eq("post_id",postId):await c.from("member_likes").insert({post_id:postId});if(r.error)throw r.error;setLikes(x=>active?x.filter(v=>v!==postId):[...x,postId])}catch{setStatus("Не удалось сохранить отметку.")}finally{setBusy(false)}}
 async function follow(id:string){if(!userId||!profile||userId===id||busy)return;setBusy(true);try{const c=memberClient(),active=follows.includes(id),r=active?await c.from("member_follows").delete().eq("user_id",userId).eq("target_id",id):await c.from("member_follows").insert({target_id:id});if(r.error)throw r.error;setFollows(x=>active?x.filter(v=>v!==id):[...x,id]);if(followingOnly)void load()}catch{setStatus("Не удалось изменить подписку.")}finally{setBusy(false)}}
 async function bookmark(post:Post){if(!userId||busy)return;setBusy(true);const href=postLink(post.id),active=saved.includes(href);try{const c=memberClient(),r=active?await c.from("member_bookmarks").delete().eq("user_id",userId).eq("href",href):await c.from("member_bookmarks").insert({href,title:post.title});if(r.error)throw r.error;setSaved(x=>active?x.filter(v=>v!==href):[...x,href]);setStatus(active?"Удалено из избранного.":"Публикация сохранена в твоём личном избранном.")}catch{setStatus("Не удалось изменить избранное.")}finally{setBusy(false)}}
 async function openComments(id:string){
 if(expanded===id){setExpanded("");return}setExpanded(id);setDraft("");setCommentState(x=>({...x,[id]:"Загрузка комментариев…"}))
 try{const {data,error}=await memberClient().from("member_comments").select(`id,body,created_at,member_profiles:member_profiles!member_comments_user_id_fkey!inner(${profileFields})` as const).eq("member_profiles.is_public",true).eq("status","published").eq("post_id",id).order("created_at",{ascending:true}).limit(50);if(error)throw error
 const visible=(data??[]).filter(v=>v.member_profiles&&(v.member_profiles as unknown as Profile).is_public) as unknown as Comment[]
 setComments(x=>({...x,[id]:visible}));setCommentState(x=>({...x,[id]:visible.length?"":"Пока нет одобренных комментариев."}))
 }catch{setComments(x=>({...x,[id]:[]}));setCommentState(x=>({...x,[id]:"Не удалось загрузить комментарии. Закрой и открой их снова."}))}}
 async function submitComment(e:FormEvent,postId:string){e.preventDefault();if(!profile?.is_public||busy||draft.trim().length<2)return;setBusy(true);try{const {error}=await memberClient().from("member_comments").insert({post_id:postId,body:draft.trim()});if(error)throw error;setDraft("");setCommentState(x=>({...x,[postId]:"Комментарий отправлен на проверку. После одобрения его увидят другие."}))}catch{setCommentState(x=>({...x,[postId]:"Комментарий не отправлен. Проверь текст или попробуй позже."}))}finally{setBusy(false)}}
 return <section><div className={s.panel}>
 <div className={s.sectionHeading}><div><h2>{member&&author?author.display_name:postId?"Публикация сообщества":followingOnly?"Мои подписки":"Лента сообщества"}</h2>{!author&&<p>Истории, молитвы и размышления участников. Здесь появляются только одобренные публикации.</p>}</div>{!member&&!postId&&<a href="/account?view=people" className={s.secondary}>◎ Найти людей</a>}</div>
 {author?<><div className={s.publicProfile}><img src={avatar(author.avatar)} alt=""/><div><strong>@{author.username}</strong><p>{author.bio||"Участник сообщества «Христос в тебе»"}</p><div className={s.actions}>{userId&&profile&&userId!==author.user_id&&<button disabled={busy} className={s.button} aria-pressed={follows.includes(author.user_id)} onClick={()=>follow(author.user_id)}>{follows.includes(author.user_id)?"✓ Подписка":"＋ Подписаться"}</button>}<PublicLink href={profileLink(author.username)} label="Поделиться профилем"/></div></div></div></>:null}
 {(member||postId)&&<p><a className={s.link} href="/account?view=feed">← Все публикации</a></p>}
 {!postId&&<SearchBox value={query} onSearch={v=>{setQuery(v);setPage(0);setExpanded("")}} placeholder="Поиск по тексту и заголовку" label="Поиск публикаций"/>}
 {status&&<p role="status" className={s.notice}>{status}</p>}</div>
 {!postId&&<div className={s.feedFilters} aria-label="Темы публикаций">{[["all","Все"],...Object.entries(kinds)].map(([value,label])=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>{setFilter(value);setPage(0);setExpanded("")}}>{label}</button>)}{userId?<a className={s.button} href="/account?view=posts">＋ Написать пост</a>:<a className={s.button} href="/account?mode=signup">Присоединиться</a>}</div>}
 {loading?<p role="status">Загрузка…</p>:failure?<div className={s.panel}><button className={s.secondary} onClick={()=>void load()}>Повторить загрузку</button></div>:posts.length===0?<div className={s.panel}><p>{postId?"Публикация недоступна: она могла быть удалена, скрыта или ещё не одобрена.":query?"По этому запросу нет одобренных публикаций.":followingOnly?"Здесь появятся записи участников, на которых ты подписан.":filter!=="all"?"Пока нет одобренных записей по этой теме.":"Пока здесь нет опубликованных записей. Стань одним из первых участников!"}</p>{followingOnly&&<a className={s.link} href="/account?view=people">Найти участников →</a>}</div>:posts.map(post=><article className={s.post} data-kind={post.kind} key={post.id}>
 <div className={s.postHeader}><div className={s.author}><img src={avatar(post.member_profiles?.avatar??1)} alt=""/><div><a href={profileLink(post.member_profiles?.username??"")}>{post.member_profiles?.display_name}</a><div className={s.subtle}>@{post.member_profiles?.username} · {date(post.created_at)}</div></div></div><span className={s.tag}>{kinds[post.kind]}</span></div>
 <h3>{post.title}</h3><p className={s.body}>{post.body}</p>
 <div className={s.actions}>{userId&&profile&&<><button className={s.secondary} disabled={busy} aria-pressed={likes.includes(post.id)} onClick={()=>toggle(post.id)}>{likes.includes(post.id)?"♥ Отмечено":"♡ Поддержать"}</button>{userId!==post.user_id&&<button className={s.secondary} disabled={busy} aria-pressed={follows.includes(post.user_id)} onClick={()=>follow(post.user_id)}>{follows.includes(post.user_id)?"✓ Подписка":"Подписаться"}</button>}</>}
 {userId&&<button className={s.secondary} disabled={busy} aria-pressed={saved.includes(postLink(post.id))} onClick={()=>bookmark(post)}>{saved.includes(postLink(post.id))?"◆ Сохранено":"◇ Сохранить"}</button>}<button className={s.secondary} aria-expanded={expanded===post.id} onClick={()=>openComments(post.id)}>{expanded===post.id?"Скрыть ответы":"Комментарии"}</button><PublicLink href={postLink(post.id)}/></div>
 {expanded===post.id&&<div className={s.entries}><p className={s.subtle} role="status">{commentState[post.id]}</p>{(comments[post.id]??[]).map(c=><div className={s.entry} key={c.id}><div className={s.commentHeader}><a className={s.link} href={profileLink(c.member_profiles?.username??"")}>{c.member_profiles?.display_name}</a><small>{date(c.created_at)}</small></div><p>{c.body}</p></div>)}
 {profile?.is_public?<form className={s.form} onSubmit={e=>submitComment(e,post.id)}><label>Ответить участнику<textarea required minLength={2} maxLength={1000} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Напиши с уважением и любовью…"/><small className={s.subtle}>{draft.length}/1000</small></label><button className={s.button} disabled={busy} type="submit">Отправить на проверку</button></form>:<p className={s.subtle}>Для комментария <a className={s.link} href={userId?"/account?view=profile":"/account"}>{userId?"включи публичный профиль":"войди в аккаунт"}</a>.</p>}</div>}</article>)}
 <div className={s.actions}>{page>0&&<button className={s.secondary} onClick={()=>{setPage(v=>v-1);setExpanded("")}}>← Назад</button>}{more&&<button className={s.secondary} onClick={()=>{setPage(v=>v+1);setExpanded("")}}>Дальше →</button>}</div></section>
}
function MemberHome({session,view,member,postId}:{session:Session;view:string;member?:string;postId?:string}){
 const id=session.user.id
 const [profile,setProfile]=useState<Profile|null>(null),[ready,setReady]=useState(false),[form,setForm]=useState(blankProfile),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[bookmarks,setBookmarks]=useState<Bookmark[]>([]),[ownPosts,setOwnPosts]=useState<Post[]>([]),[title,setTitle]=useState(""),[body,setBody]=useState(""),[kind,setKind]=useState("reflection"),[editId,setEditId]=useState(""),[preview,setPreview]=useState(false),[postStatus,setPostStatus]=useState("all")
 const reload=useCallback(async()=>{const c=memberClient(),{data,error}=await c.from("member_profiles").select(profileFields).eq("user_id",id).maybeSingle();if(error){setMessage("Не удалось загрузить профиль. Попробуй обновить страницу.");return}const p=data as Profile|null;setProfile(p);if(p)setForm({username:p.username,display_name:p.display_name,bio:p.bio,avatar:p.avatar,is_public:p.is_public});setReady(true)},[id])
 useEffect(()=>{void reload()},[reload])
 useEffect(()=>{const c=memberClient();if(view==="bookmarks")void c.from("member_bookmarks").select("href,title").eq("user_id",id).order("created_at",{ascending:false}).limit(300).then(({data,error})=>{if(error)setMessage("Не удалось загрузить избранное.");else setBookmarks((data??[]) as Bookmark[])});if(view==="posts")void c.from("member_posts").select(postFields).eq("user_id",id).order("created_at",{ascending:false}).limit(100).then(({data,error})=>{if(error)setMessage("Не удалось загрузить публикации.");else setOwnPosts((data??[]) as unknown as Post[])})},[id,view])
 async function saveProfile(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");try{
 const payload={...form,username:form.username.trim().toLowerCase(),display_name:form.display_name.trim(),bio:form.bio.trim()}
 if(!/^[a-z0-9_]{3,24}$/.test(payload.username)||!payload.display_name)throw new Error("Проверь никнейм.")
 const c=memberClient(),r=profile?await c.from("member_profiles").update(payload).eq("user_id",id):await c.from("member_profiles").insert(payload)
 if(r.error){setMessage(r.error.code==="23505"?"Этот никнейм уже занят.":"Не удалось сохранить профиль.");return}
 await reload();setMessage("Профиль сохранён.")
 }catch{setMessage("Не удалось сохранить профиль.")}finally{setBusy(false)}}
 async function savePost(e:FormEvent){e.preventDefault();if(!profile?.is_public)return;setBusy(true);try{const c=memberClient(),data={title:title.trim(),body:body.trim(),kind},r=editId?await c.from("member_posts").update(data).eq("id",editId).eq("user_id",id).eq("status","pending").select("id").maybeSingle():await c.from("member_posts").insert(data).select("id").single();if(r.error||!r.data)throw new Error("not saved");setTitle("");setBody("");setEditId("");setPreview(false);const {data:rows}=await c.from("member_posts").select(postFields).eq("user_id",id).order("created_at",{ascending:false}).limit(100);setOwnPosts((rows??[]) as unknown as Post[]);setMessage("Публикация отправлена на модерацию.")}catch{setMessage("Публикация не сохранена. Проверь текст или попробуй позже.")}finally{setBusy(false)}}
 async function deletePost(postId:string){if(!confirm("Удалить свою публикацию и её комментарии?"))return;setBusy(true);const {error}=await memberClient().from("member_posts").delete().eq("id",postId).eq("user_id",id);if(!error)setOwnPosts(x=>x.filter(p=>p.id!==postId));else setMessage("Не удалось удалить.");setBusy(false)}
 async function importBookmarks(){if(!confirm("Скопировать избранное из этого браузера в свой аккаунт? Убедись, что материалы выбраны тобой."))return;setBusy(true);try{const existing=new Set(bookmarks.map(b=>b.href)),next=localBookmarks().filter(b=>!existing.has(b.href)).slice(0,Math.max(0,300-bookmarks.length));if(!next.length){setMessage("Новых материалов для импорта нет.");return}const {error}=await memberClient().from("member_bookmarks").insert(next);if(error)throw error;setBookmarks(x=>[...next,...x]);setMessage("Материалы скопированы; локальное избранное сохранено.")}catch{setMessage("Не удалось перенести материалы.")}finally{setBusy(false)}}
 async function removeBookmark(href:string){setBusy(true);const {error}=await memberClient().from("member_bookmarks").delete().eq("user_id",id).eq("href",href);if(!error)setBookmarks(x=>x.filter(v=>v.href!==href));else setMessage("Не удалось удалить закладку.");setBusy(false)}
 if(!ready)return <div className={s.panel}><p role="status">{message||"Загрузка твоего пространства…"}</p></div>
 if(view==="people")return <People userId={id}/>
 if(view==="feed"||member||view==="following")return <Feed key={postId||member||view} userId={id} profile={profile} member={member} postId={postId} followingOnly={view==="following"&&!member}/>
 if(view==="journal")return <MemberDiary key={id} userId={id}/>
 return <>
 {view==="home"&&<section className={s.dashboard}><div className={s.profileHero}><img src={avatar(profile?.avatar??1)} alt="" width="86" height="86"/><div><span className={s.profileStatus}>{profile?.is_public?"Публичный профиль":"Закрытый профиль"}</span><h2>{profile?profile.display_name:"Твой личный путь начинается здесь"}</h2><p>{profile?"@"+profile.username:"Выбери никнейм, аватар и настройки видимости."}</p><a className={s.button} href="/account?view=profile">{profile?"Редактировать профиль":"Настроить профиль"} →</a></div></div><div className={s.dashboardCards}>{spaces.filter(item=>!["home","profile","privacy"].includes(item.id)).map(item=><a href={"/account?view="+item.id} key={item.id}><span className={s.cardIcon} aria-hidden="true">{item.icon}</span><strong>{item.label}</strong><small>{item.detail}</small><span className={s.cardArrow} aria-hidden="true">↗</span></a>)}</div><a className={s.privacyCta} href="/account?view=privacy"><span aria-hidden="true">◇</span><div><strong>Управляй своей приватностью</strong><small>Узнай, какие сведения защищены и что видят другие.</small></div>→</a></section>}
 {view==="profile"&&<section className={s.panel}><h2>Настройки моего профиля</h2><form className={s.form} onSubmit={saveProfile}><label>Никнейм (латинские буквы, цифры и _)<input value={form.username} onChange={e=>setForm({...form,username:e.target.value.toLowerCase()})} required minLength={3} maxLength={24} pattern="[a-z0-9_]{3,24}"/></label><label>Имя для сайта<input value={form.display_name} onChange={e=>setForm({...form,display_name:e.target.value})} required maxLength={60}/></label><label>Кратко обо мне<textarea value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} maxLength={500}/></label><label>Аватар</label><div className={s.avatarRow}>{[0,1,2].map(n=><button type="button" aria-label={"Аватар "+(n+1)} aria-pressed={form.avatar===n} onClick={()=>setForm({...form,avatar:n})} key={n}><img src={avatar(n)} alt=""/></button>)}</div><label className={s.check}><input type="checkbox" checked={form.is_public} onChange={e=>setForm({...form,is_public:e.target.checked})}/> Сделать никнейм, имя, описание и аватар публичными. Одобренные публикации видны посетителям. Закрытый дневник и избранное останутся личными.</label><button type="submit" className={s.button} disabled={busy}>Сохранить профиль</button></form>{profile?.is_public&&<div className={s.actions}><a className={s.link} href={profileLink(profile.username)}>Моя публичная страница →</a><PublicLink href={profileLink(profile.username)} label="Поделиться профилем"/></div>}</section>}
 {view==="posts"&&<section className={s.panel}><h2>Мои публикации</h2>{!profile?.is_public?<div className={s.notice}>Сначала <a className={s.link} href="/account?view=profile">создай и включи публичный профиль</a>, если хочешь поделиться с другими. Для личных записей есть закрытый дневник.</div>:<form className={s.form} onSubmit={savePost}><label>Тема<select value={kind} onChange={e=>setKind(e.target.value)}>{Object.entries(kinds).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label><label>Заголовок<input required minLength={3} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="О чём хочешь рассказать?"/><small className={s.subtle}>{title.length}/120</small></label><label>Публичный текст<textarea required minLength={10} maxLength={6000} value={body} onChange={e=>setBody(e.target.value)} placeholder="Поделись историей, размышлением или молитвой…"/><small className={s.subtle}>{body.length}/6000</small></label><button type="button" className={s.secondary} aria-expanded={preview} onClick={()=>setPreview(v=>!v)}>{preview?"Закрыть предпросмотр":"Посмотреть как будет выглядеть"}</button>{preview&&<article className={s.post} data-kind={kind}><span className={s.tag}>Предпросмотр · {kinds[kind]}</span><h3>{title||"Заголовок"}</h3><p className={s.body}>{body||"Текст публикации"}</p></article>}<div className={s.notice}>Пост проверяется модератором. Не размещай сведения о других людях без их согласия.</div><button className={s.button} type="submit" disabled={busy}>{editId?"Сохранить изменения":"Отправить на модерацию"}</button>{editId&&<button type="button" className={s.secondary} onClick={()=>{setEditId("");setTitle("");setBody("")}}>Отмена</button>}</form>}
 <div className={s.postManage}><h3>Мои записи</h3><div className={s.feedFilters} aria-label="Статус моих публикаций">{[["all","Все"],...Object.entries(stateLabels)].map(([v,label])=><button key={v} type="button" aria-pressed={postStatus===v} onClick={()=>setPostStatus(v)}>{label} ({ownPosts.filter(p=>v==="all"||p.status===v).length})</button>)}</div></div>{ownPosts.filter(p=>postStatus==="all"||p.status===postStatus).length===0&&<p className={s.subtle}>Нет записей с этим статусом.</p>}
 {ownPosts.filter(p=>postStatus==="all"||p.status===postStatus).map(p=><article className={s.entry} key={p.id}><span className={s.tag}>{stateLabels[p.status]}</span><h3>{p.title}</h3><p className={s.subtle}>{date(p.created_at)} · {kinds[p.kind]}</p><p>{p.body}</p><div className={s.actions}>{profile?.is_public&&p.status==="published"&&<><a className={s.secondary} href={postLink(p.id)}>Открыть</a><PublicLink href={postLink(p.id)}/></>}{p.status==="pending"&&<button className={s.secondary} disabled={busy} onClick={()=>{setEditId(p.id);setTitle(p.title);setBody(p.body);setKind(p.kind)}}>Редактировать</button>}<button className={s.secondary} disabled={busy} onClick={()=>deletePost(p.id)}>Удалить</button></div></article>)}</section>}
 {view==="bookmarks"&&<section className={s.panel}><h2>Моё облачное избранное</h2><p>На страницах материалов нажми «В аккаунт», чтобы сохранить материал и открыть его на другом устройстве.</p><div className={s.actions}><button className={s.button} disabled={busy} onClick={importBookmarks}>Импортировать избранное с этого устройства</button><a className={s.link} href="/saved">Локальная библиотека →</a></div>{bookmarks.length?<ul className={s.list}>{bookmarks.map(b=><li key={b.href}><a href={b.href}>{b.title}</a><button className={s.secondary} disabled={busy} onClick={()=>removeBookmark(b.href)}>Удалить</button></li>)}</ul>:<p>Пока нет сохранённых материалов в аккаунте.</p>}</section>}
 <p role="status" className={s.notice}>{message||"Твоё личное пространство. Ты сам решаешь, чем делиться."}</p></>
}
export default function MemberSpace(){
 const params=useSearchParams(),member=params.get("member")??undefined,postId=params.get("post")??undefined,view=member||postId?"feed":initialView(params.get("view"))
 const [session,setSession]=useState<Session|null>(null),[loaded,setLoaded]=useState(false),[recovery,setRecovery]=useState(false),[status,setStatus]=useState("")
 useEffect(()=>{const c=memberClient();const {data:{subscription}}=c.auth.onAuthStateChange((event,next)=>{setSession(next);setLoaded(true);if(event==="PASSWORD_RECOVERY")setRecovery(true)});return()=>subscription.unsubscribe()},[])
 async function signout(){const {error}=await memberClient().auth.signOut({scope:"local"});if(error){setStatus("Не удалось выйти, попробуй ещё раз.");return}setSession(null);setRecovery(false);setStatus("Ты вышел из аккаунта.")}
 return <main className={s.shell}><div className={s.hero}><div><span className={s.heroLabel}>Христос в тебе · сообщество</span><h1>{member||postId?"Сообщество":"Моё пространство"}</h1><p>Размышляй, молись, сохраняй и делись тем, чем хочешь поделиться.</p><div className={s.heroActions}><a href="/account?view=feed">Читать ленту →</a><a href="/account?view=privacy">Приватность</a></div></div><img src={avatar(view==="privacy"||view==="journal"?2:1)} alt="" width="136" height="136"/></div>
 <div className={s.workspace}><MemberNav view={view} signedIn={!!session} signout={signout}/><div className={s.workspaceMain}>
 {status&&<p role="status">{status}</p>}
 {!loaded?<div className={s.panel}>Загрузка…</div>:recovery?<AuthPanel recovery onRecovered={()=>setRecovery(false)}/>:view==="privacy"?<><SpaceGuide context="privacy"/><section id="member-privacy" className={s.panel}><h2>Приватность и правила сообщества</h2><PrivacyCenter/></section></>:session?<><SpaceGuide context={view}/><MemberHome key={session.user.id+"-"+view+"-"+(postId??member??"")} session={session} view={view} member={member} postId={postId}/></>:view==="people"?<><SpaceGuide context="people"/><People/></>:view==="feed"?<><SpaceGuide context="feed"/><Feed key={postId||member||"feed"} member={member} postId={postId}/><AuthPanel recovery={false} onRecovered={()=>{}}/></>:<><AuthPanel recovery={false} onRecovered={()=>{}}/><div className={s.dashboardCards}><a href="/journal"><span className={s.cardIcon} aria-hidden="true">▤</span><strong>Дневник без регистрации</strong><small>Записи только на этом устройстве</small></a><a href="/saved"><span className={s.cardIcon} aria-hidden="true">♡</span><strong>Локальное избранное</strong><small>Книги и статьи без аккаунта</small></a><a href="/account?view=feed"><span className={s.cardIcon} aria-hidden="true">✦</span><strong>Лента сообщества</strong><small>Читать публичные записи</small></a></div></>}
 {view!=="privacy"&&<details id="member-privacy" className={`${s.panel} ${s.privacyDetails}`}><summary>Приватность и правила сообщества</summary><PrivacyCenter/></details>}
 </div></div></main>
}
