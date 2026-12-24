// The isolated sandbox reports only its rendered height to the parent.
// No account data, cross-origin frame contents or credentials are read.
(() => {
  let last=0,waiting=true;
  const report=()=>{
    const frame=document.querySelector('iframe');
    if(!frame)return;
    const rect=frame.getBoundingClientRect();
    const h=Math.ceil(Math.max(rect.bottom,document.body.scrollHeight));
    if(rect.height<100 || h===last)return;
    last=h; waiting=false;
    parent.postMessage({type:'ci-tiktok-frame',status:'ready',height:h},'*');
  };
  new MutationObserver(report).observe(document.body,{childList:true,subtree:true,attributes:true});
  new ResizeObserver(report).observe(document.body);
  window.addEventListener('load',report);
  setTimeout(()=>{if(waiting)parent.postMessage({type:'ci-tiktok-frame',status:'error'},'*')},15000);
  report();
})();
