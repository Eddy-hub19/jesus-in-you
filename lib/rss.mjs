const clean = value => String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,"")
export const xmlEscape = value => clean(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]))
export function feedItems(items, limit=50) {
  const seen=new Set()
  return items.filter(i=>i && typeof i.title==="string" && typeof i.href==="string" &&
    /^\/(?:blog\/\d{1,15}|media\/item\/[a-f0-9-]{36})$/.test(i.href))
    .sort((a,b)=>(Number.isFinite(Date.parse(b.date))?Date.parse(b.date):0)-(Number.isFinite(Date.parse(a.date))?Date.parse(a.date):0))
    .filter(i=>{if(seen.has(i.href))return false;seen.add(i.href);return true}).slice(0,limit)
}
export function renderRss({title,description,site,self,items}) {
  const e=xmlEscape
  const rows=feedItems(items).map(i=>{
    const url=site+i.href, date=Date.parse(i.date)
    // RSS descriptions may be rendered as HTML by readers. Escape text at both levels.
    const desc=e(e(String(i.description||"").slice(0,500)))
    return "<item><title>"+e(i.title)+"</title><link>"+e(url)+"</link><guid isPermaLink=\"true\">"+e(url)+"</guid>"+
      (Number.isFinite(date)?"<pubDate>"+new Date(date).toUTCString()+"</pubDate>":"")+"<description>"+desc+"</description></item>"
  }).join("")
  return '<?xml version="1.0" encoding="UTF-8"?>'+
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+e(title)+'</title><link>'+e(site)+'</link>'+
    '<description>'+e(description)+'</description><language>ru</language><atom:link href="'+e(self)+'" rel="self" type="application/rss+xml"/>'+rows+'</channel></rss>'
}
