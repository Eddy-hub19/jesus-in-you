export function colorHistogram(pixels) {
  const bins=Array(64).fill(0)
  let count=0
  for(let i=0;i+3<pixels.length;i+=4) {
    if(pixels[i+3]<128)continue
    const index=(pixels[i]>>6)*16+(pixels[i+1]>>6)*4+(pixels[i+2]>>6)
    bins[index]++;count++
  }
  return count ? bins.map(n=>n/count) : null
}
export function colorDistance(a,b) {
  if(!a||!b||a.length!==64||b.length!==64)return Infinity
  return a.reduce((n,v,i)=>n+Math.abs(v-b[i]),0)/2
}
