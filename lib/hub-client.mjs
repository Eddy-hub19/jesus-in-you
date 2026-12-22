const unwrap=r=>{if(r.error)throw r.error;return r.data;};
export async function readNote(client,user,id){return unwrap(await client.from('ciy_study_notes').select('body,revision,updated_at').eq('user_id',user).eq('lesson_id',id).maybeSingle());}
export async function writeNote(client,user,id,body,revision){
 const table=client.from('ciy_study_notes');
 const result=revision
  ?await table.update({body,revision:revision+1,updated_at:new Date().toISOString()}).eq('user_id',user).eq('lesson_id',id).eq('revision',revision).select('body,revision,updated_at').maybeSingle()
  :await table.insert({user_id:user,lesson_id:id,body}).select('body,revision,updated_at').single();
 if(result.error?.code==='23505'||(!result.error&&!result.data))throw Error('conflict');
 return unwrap(result);
}
export async function listGroups(client){
 const groups=unwrap(await client.from('ciy_groups').select('id,owner_id,title,created_at').order('created_at',{ascending:false}));
 return groups||[];
}
export async function groupDetails(client,id){
 const [tasks,done,messages]=await Promise.all([
  client.from('ciy_group_tasks').select('*').eq('group_id',id).order('created_at'),
  client.from('ciy_task_completions').select('task_id,user_id,completed_at').eq('group_id',id),
  client.from('ciy_group_messages').select('id,display_name,body,created_at').eq('group_id',id).order('created_at',{ascending:false}).limit(50)
 ]);
 return {tasks:unwrap(tasks)||[],done:unwrap(done)||[],messages:unwrap(messages)||[]};
}
export async function groupAction(client,name,args){return unwrap(await client.rpc(name,args));}
export async function postMessage(client,group,user,name,body){
 return unwrap(await client.from('ciy_group_messages').insert({group_id:group,user_id:user,display_name:name,body}));
}
