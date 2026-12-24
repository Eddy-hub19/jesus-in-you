export type Matrix = Float32Array
export function multiply(a:ArrayLike<number>,b:ArrayLike<number>):Matrix {
  const out=new Float32Array(16)
  for(let col=0;col<4;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)out[col*4+row]+=a[k*4+row]*b[col*4+k]
  return out
}
export function rotation(x:number,y:number):Matrix {
  const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y)
  return multiply(new Float32Array([1,0,0,0,0,cx,sx,0,0,-sx,cx,0,0,0,0,1]),
    new Float32Array([cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1]))
}
function projection(aspect:number):Matrix {
  const f=1/Math.tan(Math.PI/8),near=.1,far=100
  return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])
}
const colors:Record<string,[number,number,number]>={sage:[.23,.48,.37],blue:[.22,.39,.66],violet:[.48,.33,.64]}
export type BookColor = keyof typeof colors
export type BookRenderer = ReturnType<typeof createBookRenderer>
export function createBookRenderer(canvas:HTMLCanvasElement,title:string,cover?:string,onTexture?:()=>void) {
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,xrCompatible:true} as WebGLContextAttributes)
  if(!gl)throw new Error("WebGL unavailable")
  function shader(type:number,source:string) {
    const s=gl!.createShader(type)
    if(!s)throw new Error("Shader")
    gl!.shaderSource(s,source);gl!.compileShader(s)
    if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS)){gl!.deleteShader(s);throw new Error("Shader")}
    return s
  }
  const vs=shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec2 uv;attribute vec4 color;
    uniform mat4 m;varying vec2 v;varying vec4 c;
    void main(){gl_Position=m*vec4(p,1.0);v=uv;c=color;}`)
  const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;varying vec4 c;
    uniform sampler2D tex;uniform vec3 tint;
    void main(){gl_FragColor=c.a>0.5?texture2D(tex,v)*vec4(c.rgb,1.0):vec4(c.a>0.1?c.rgb*tint:c.rgb,1.0);}`)
  const program=gl.createProgram()
  if(!program)throw new Error("Program")
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
  gl.deleteShader(vs);gl.deleteShader(fs)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error("Program")
  const buffer=gl.createBuffer(),texture=gl.createTexture()
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  // Faces are wound consistently. The front uses the generated cover texture.
  const x=.68,y=1,z=.12
  const faces=[
    [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],
    [[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]],
    [[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],
    [[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],
    [[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],
    [[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]]
  ]
  const uv=[[0,0],[1,0],[1,1],[0,1]]
  const data:number[]=[]
  faces.forEach((face,i)=>[0,1,2,0,2,3].forEach(n=>{
    const light=[1,.72,.76,.9,1,.8][i]
    const c=i===0?[1,1,1,1]:i>=3?[.93*light,.88*light,.76*light,0]:[light,light,light,.25]
    data.push(...face[n],...uv[n],...c)
  }))
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  for(const [name,size,offset] of [["p",3,0],["uv",2,3],["color",4,5]] as const) {
    const loc=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,9*4,offset*4)
  }
  const face=document.createElement("canvas");face.width=512;face.height=768
  const ctx=face.getContext("2d")!
  let color:BookColor="sage",image:HTMLImageElement|null=null,disposed=false
  function paint() {
    if(disposed)return
    const rgb=colors[color].map(v=>Math.round(v*255))
    ctx.fillStyle="rgb("+rgb.join(",")+")";ctx.fillRect(0,0,512,768)
    if(image) {
      const scale=Math.min(512/image.width,768/image.height),w=image.width*scale,h=image.height*scale
      ctx.drawImage(image,(512-w)/2,(768-h)/2,w,h)
    } else {
      ctx.strokeStyle="#f1dfaa";ctx.lineWidth=3;ctx.strokeRect(26,26,460,716)
      ctx.fillStyle="#f1dfaa";ctx.textAlign="center";ctx.font="68px Georgia";ctx.fillText("✝",256,170)
      ctx.font="bold 34px Georgia"
      const words=title.split(/\s+/);let line="",row=0
      for(const word of words) {
        const next=line?line+" "+word:word
        if(ctx.measureText(next).width>420 && line){ctx.fillText(line,256,300+row++*44,420);line=word}else line=next
        if(row>=8)break
      }
      if(row<8)ctx.fillText(line,256,300+row*44,420)
    }
    gl!.bindTexture(gl!.TEXTURE_2D,texture)
    gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL,1)
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,face)
    gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_MIN_FILTER,gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_MAG_FILTER,gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_WRAP_S,gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_WRAP_T,gl!.CLAMP_TO_EDGE)
  }
  paint()
  if(cover) {
    const img=new Image()
    if(!cover.startsWith("/"))img.crossOrigin="anonymous"
    img.onload=()=>{if(!disposed){image=img;try{paint()}catch{image=null;paint()}onTexture?.()}}
    img.src=cover
  }
  const matrix=gl.getUniformLocation(program,"m"),tint=gl.getUniformLocation(program,"tint")
  function draw(m:Matrix) {
    gl!.useProgram(program);gl!.uniformMatrix4fv(matrix,false,m);gl!.uniform3fv(tint,colors[color])
    gl!.bindTexture(gl!.TEXTURE_2D,texture)
    gl!.enable(gl!.DEPTH_TEST);gl!.drawArrays(gl!.TRIANGLES,0,36)
  }
  function preview(rx:number,ry:number) {
    const dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr))
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    gl!.bindFramebuffer(gl!.FRAMEBUFFER,null);gl!.viewport(0,0,w,h)
    gl!.clearColor(0,0,0,0);gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT)
    const view=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,-4,1])
    draw(multiply(projection(w/h),multiply(view,rotation(rx,ry))))
  }
  return {gl,draw,preview,setColor:(c:BookColor)=>{color=c;paint()},dispose:()=>{disposed=true;gl.deleteBuffer(buffer);gl.deleteTexture(texture);gl.deleteProgram(program)}}
}
