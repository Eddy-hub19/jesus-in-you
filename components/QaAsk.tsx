import AskForm from "@/components/AskForm"
import CardArt from "@/components/CardArt"
import QaShare from "@/components/QaShare"

// Форма вопроса и справа небольшая плашка с приглашением.
export default function QaAsk() {
  return (
    <div className="qa__row">
      <AskForm />
      <aside className="qa__aside">
        <CardArt kind="chat" />
        <h3>Задай мне вопрос</h3>
        <p>Я постараюсь тебе ответить. Можно спросить о вере, о жизни с Богом, о служении, о том, что тревожит или непонятно.</p>
        <ul>
          <li>Ответ появится здесь, в этом блоке</li>
          <li>Имя показывать необязательно: можно спросить анонимно</li>
          <li>Отвечаю на все сразу и быстро</li>
        </ul>
        <QaShare />
      </aside>
    </div>
  )
}
