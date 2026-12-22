"use client"

function saveFile(name:string,content:string,type:string) {
  const url=URL.createObjectURL(new Blob([content],{type}))
  const a=document.createElement("a")
  a.href=url
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c))

export default function ArticleDownload({title,text}:{title:string;text:string}) {
  const base=(title.replace(/[^\p{L}\p{N} _-]/gu,"").trim().slice(0,70)||"article").replace(/\s+/g,"-")
  const html='<!doctype html><html lang="ru"><meta charset="utf-8"><title>'+escapeHtml(title)+'</title><style>body{max-width:760px;margin:32px auto;padding:16px;font:18px/1.6 system-ui}article{white-space:pre-wrap}</style><h1>'+escapeHtml(title)+'</h1><article>'+escapeHtml(text)+'</article></html>'
  function printPdf() {
    const win=window.open("","_blank")
    if(!win)return
    win.document.open()
    win.document.write(html)
    win.document.close()
    win.focus()
    win.print()
  }
  return <section aria-label="Скачать статью" style={{margin:"20px 0"}}>
    <strong>Сохранить статью</strong>
    <div className="chips" style={{marginTop:8}}>
      <button type="button" className="chip" onClick={printPdf}>Печать / PDF</button>
      <button type="button" className="chip" onClick={()=>saveFile(base+".txt",title+"\n\n"+text,"text/plain;charset=utf-8")}>TXT</button>
      <button type="button" className="chip" onClick={()=>saveFile(base+".html",html,"text/html;charset=utf-8")}>HTML</button>
    </div>
    <small>Для PDF выберите «Сохранить как PDF» в окне печати.</small>
  </section>
}
