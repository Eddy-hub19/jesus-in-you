"use client"

export default function InviteTools() {
  async function share() {
    const data = { title: "Пригласить Даниила на служение", text: "Информация о служении «Христос в тебе»", url: window.location.href }
    if (navigator.share) {
      try { await navigator.share(data) } catch { /* user closed the share sheet */ }
      return
    }
    window.print()
  }
  return <div className="chips invite-tools"><button type="button" className="chip chip--sage" onClick={() => window.print()}>Сохранить / распечатать</button><button type="button" className="chip chip--sky" onClick={share}>Поделиться страницей</button></div>
}
