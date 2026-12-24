import { COMMUNITY_PROJECT } from "@/lib/community-config"
import s from "./Community.module.css"

export default function AdminCommunity(){
  const editor="https://supabase.com/dashboard/project/"+COMMUNITY_PROJECT+"/editor"
  return <section className={s.admin}><h2>Обсуждения сообщества</h2><p>Новые публичные вопросы, молитвенные просьбы и комментарии хранятся отдельно от личных вопросов и прежних материалов сайта.</p>
    <a className="btn btn--accent" href={editor} target="_blank" rel="noopener noreferrer">Открыть модерацию Supabase ↗</a>
    <ol><li>В таблице <code>community_topics</code> проверяйте вопросы и молитвенные просьбы со статусом <code>pending</code>. При желании заполните поле <code>answer</code> у вопроса.</li><li>В таблице <code>community_comments</code> проверяйте комментарии и ответы.</li><li>Установите <code>published</code> для одобрения или <code>hidden</code> для скрытия. При скрытии темы или исходного комментария ответы также скрываются.</li></ol>
    <h3>Личные профили и публикации</h3><p>В таблицах <code>member_posts</code> и <code>member_comments</code> одобряйте только проверенные записи: смените <code>pending</code> на <code>published</code> либо <code>hidden</code>. Профили участников находятся в <code>member_profiles</code>. Дневники не входят в модерацию, их содержимое хранится в зашифрованном виде.</p><p>Перед публикацией уберите личные данные, спам и оскорбления. Изменения появятся в разделе <a className="textlink" href="/questions">Вопросы</a>.</p>
  </section>
}
