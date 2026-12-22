"use client"
import {useState} from "react"
import {academyClient} from "@/lib/academy-browser"
export default function VerifyCertificate(){
 const [client]=useState(academyClient),[id,setId]=useState(""),[result,setResult]=useState(""),[busy,setBusy]=useState(false)
 async function check(){setBusy(true);setResult("");try{const {data,error}=await client.rpc("ciy_verify_certificate",{p_id:id.trim()});if(error)throw error;setResult(data?.length?"Подтверждено · "+data[0].title+(data[0].public_name?" · "+data[0].public_name:"")+" · "+new Date(data[0].issued_at).toLocaleDateString("ru-RU"):"Номер не найден.")}catch{setResult("Не удалось проверить номер.")}finally{setBusy(false)}}
 return <main style={{maxWidth:680,margin:"auto",padding:24,color:"#332b27"}}><a href="/academy">К академии</a><h1>Проверка свидетельства</h1><p>Проверяется запись о завершении программы по учебным отметкам. Свидетельство не является аккредитованным дипломом.</p>
 <form onSubmit={e=>{e.preventDefault();void check()}}><label>Номер свидетельства<input value={id} onChange={e=>setId(e.target.value)} required style={{display:"block",width:"100%",padding:12,border:"1px solid #bd987f",borderRadius:12}}/></label><button disabled={busy||!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id.trim())} style={{padding:12,marginTop:12}}>Проверить</button></form>
 {result&&<p role="status">{result}</p>}</main>
}
