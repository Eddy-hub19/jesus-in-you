// Keep complete Markdown blocks together so lists and quotations stay intact.
export function storyScenes(body:string):string[] {
  const blocks=body.replace(/\r\n?/g,"\n").split(/\n\s*\n/).filter(s=>s.trim())
  if(blocks.length<3)return [body]
  const groups:string[]=[]
  let current=""
  for(const block of blocks) {
    if(current && current.length+block.length>650 && groups.length<11) {groups.push(current);current=""}
    current=current ? current+"\n\n"+block : block
  }
  if(current)groups.push(current)
  return groups.length>1 ? groups : [body]
}
