'use strict';
/* ===================== 基础工具 ===================== */
const STORAGE_KEY = 'smart_cs_platform_v1';
const AUTH_KEY = 'smart_cs_auth';
const REMEMBER_KEY = 'smart_cs_remember_account';
const API_BASE = location.protocol.startsWith('http') ? '' : 'http://127.0.0.1:8080';
let remoteSaveTimer = null;
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function uid(prefix){ return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function pad(n){ return String(n).padStart(2,'0'); }
function isoMinutesAgo(min){ return new Date(Date.now()-min*60000).toISOString(); }
function isoDaysOffset(days){ return new Date(Date.now()+days*86400000).toISOString(); }
function fmtTime(v){ if(!v) return '-'; const d=new Date(v); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function fmtDateTime(v){ if(!v) return '-'; const d=new Date(v); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function fmtDate(v){ if(!v) return '-'; const d=new Date(v); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function esc(v){ return String(v ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function multiline(v){ return esc(v).replace(/\n/g,'<br>'); }
function clamp(n,min,max){ return Math.max(min,Math.min(max,n)); }

function toast(message, type='success'){
  const box=$('#toastRoot');
  const el=document.createElement('div');
  el.className=`toast ${type}`;
  el.textContent=message;
  box.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; setTimeout(()=>el.remove(),180); },2400);
}

/* ===================== 演示数据 ===================== */
function seedDB(){
  const daily=Array.from({length:14},(_,i)=>{
    const d=new Date(Date.now()-(13-i)*86400000);
    const sessions=31+(i%5)*7+(i%3)*4;
    return {date:`${pad(d.getMonth()+1)}-${pad(d.getDate())}`,sessions,resolved:sessions-3-(i%4)};
  });
  return {
    daily,
    profile:{name:'付沐源',account:'241411040157',phone:'138****6621',email:'zhangsan@example.edu.cn'},
    settings:{sound:true,autoAssign:true,aiSuggest:true,language:'zh-CN'},
    users:[
      {id:'u1',name:'付沐源',account:'241411040157',role:'超级管理员',dept:'客服中心',status:'启用',createdAt:isoDaysOffset(-90)},
      {id:'u2',name:'林晓',account:'linxiao',role:'客服主管',dept:'售后一组',status:'启用',createdAt:isoDaysOffset(-60)},
      {id:'u3',name:'周宇',account:'zhouyu',role:'客服专员',dept:'售后二组',status:'启用',createdAt:isoDaysOffset(-28)}
    ],
    customers:[
      {id:'c1',name:'王女士',phone:'138****2106',channel:'微信',language:'中文',level:'VIP客户',tags:['退款','耳机'],lastContact:isoMinutesAgo(18),note:'购买蓝牙耳机 Pro，近期反馈断连和退款问题。'},
      {id:'c2',name:'Mr. Smith',phone:'+1 555 0188',channel:'网页',language:'English',level:'普通客户',tags:['Address','Order'],lastContact:isoMinutesAgo(42),note:'Order #A2026121809，需要修改收货地址。'},
      {id:'c3',name:'李同学',phone:'159****7732',channel:'小程序',language:'中文',level:'学生用户',tags:['物流'],lastContact:isoMinutesAgo(95),note:'咨询教材和配件发货时效。'},
      {id:'c4',name:'张师傅',phone:'137****0920',channel:'电话',language:'中文',level:'企业客户',tags:['发票','维修'],lastContact:isoMinutesAgo(300),note:'企业采购设备，需要补开增值税发票。'},
      {id:'c5',name:'Emily Clark',phone:'+44 20 7946 0321',channel:'邮件',language:'English',level:'VIP客户',tags:['Invoice','Refund'],lastContact:isoMinutesAgo(1440),note:'Requested invoice and refund status update.'},
      {id:'c6',name:'赵女士',phone:'186****5510',channel:'抖音',language:'中文',level:'普通客户',tags:['产品故障'],lastContact:isoMinutesAgo(180),note:'反馈智能音箱无法连接 Wi-Fi。'}
    ],
    conversations:[
      {
        id:'s1',customerId:'c1',channel:'微信',language:'中文',status:'待人工',priority:'高',assignee:'未分配',updatedAt:isoMinutesAgo(8),unread:2,
        messages:[
          {id:'m1',from:'customer',time:isoMinutesAgo(22),text:'你好，我买的耳机用了两天总是断连，申请退款也一直没人处理。'},
          {id:'m2',from:'bot',time:isoMinutesAgo(21),text:'已识别为“产品故障+退款进度”问题，正在为您转接人工客服。'},
          {id:'m3',from:'customer',time:isoMinutesAgo(9),text:'如果今天还不能处理，我准备投诉到平台了。'}
        ]
      },
      {
        id:'s2',customerId:'c2',channel:'网页',language:'English',status:'人工中',priority:'中',assignee:'林晓',updatedAt:isoMinutesAgo(35),unread:0,
        messages:[
          {id:'m1',from:'customer',time:isoMinutesAgo(50),text:'Hi, I just placed an order but typed the wrong address. Can I update it?'},
          {id:'m2',from:'agent',time:isoMinutesAgo(46),text:'Hello, please provide your order number and the corrected address. I will check whether the order has been shipped.'},
          {id:'m3',from:'customer',time:isoMinutesAgo(36),text:'Order number is A2026121809. New address: 88 West Lake Road, Hangzhou.'}
        ]
      },
      {
        id:'s3',customerId:'c3',channel:'小程序',language:'中文',status:'机器人接待',priority:'低',assignee:'智能助手',updatedAt:isoMinutesAgo(90),unread:0,
        messages:[
          {id:'m1',from:'customer',time:isoMinutesAgo(96),text:'我的快递什么时候到？'},
          {id:'m2',from:'bot',time:isoMinutesAgo(95),text:'请提供订单号，我可以帮您查询物流状态。一般现货订单会在 48 小时内发出。'}
        ]
      },
      {
        id:'s4',customerId:'c5',channel:'邮件',language:'English',status:'待人工',priority:'中',assignee:'未分配',updatedAt:isoMinutesAgo(260),unread:1,
        messages:[
          {id:'m1',from:'customer',time:isoMinutesAgo(280),text:'Could you tell me the refund status for order UK-7781? I also need an invoice.'},
          {id:'m2',from:'bot',time:isoMinutesAgo(276),text:'Your request has been categorized as Refund and Invoice. A human agent will follow up.'}
        ]
      },
      {
        id:'s5',customerId:'c6',channel:'抖音',language:'中文',status:'人工中',priority:'中',assignee:'周宇',updatedAt:isoMinutesAgo(170),unread:0,
        messages:[
          {id:'m1',from:'customer',time:isoMinutesAgo(190),text:'音箱连不上网，指示灯一直橙色。'},
          {id:'m2',from:'agent',time:isoMinutesAgo(185),text:'请先长按静音键 10 秒恢复网络配置，然后重新在 App 中选择 2.4G Wi-Fi。'},
          {id:'m3',from:'customer',time:isoMinutesAgo(172),text:'重置后可以了，谢谢。'}
        ]
      }
    ],
    tickets:[
      {id:'TK20261224001',title:'蓝牙耳机断连且退款申请未处理',customerId:'c1',type:'退款售后',priority:'紧急',status:'处理中',assignee:'林晓',createdAt:isoMinutesAgo(20),due:isoDaysOffset(1),description:'客户反馈蓝牙耳机频繁断连，退款申请停留审核中，情绪较急，需优先核实订单、退货地址和退款时效。'},
      {id:'TK20261224002',title:'订单地址填写错误需要修改',customerId:'c2',type:'订单修改',priority:'中',status:'待客户回复',assignee:'林晓',createdAt:isoMinutesAgo(45),due:isoDaysOffset(2),description:'客户提供订单号 A2026121809 和新地址，需要确认是否已出库；未出库则修改地址，已出库则联系快递拦截或改址。'},
      {id:'TK20261224003',title:'企业采购发票补开',customerId:'c4',type:'发票咨询',priority:'中',status:'待处理',assignee:'周宇',createdAt:isoMinutesAgo(290),due:isoDaysOffset(3),description:'客户需要补开增值税普通发票，需核对抬头、税号、接收邮箱和订单明细。'},
      {id:'TK20261223014',title:'海外订单退款状态咨询',customerId:'c5',type:'退款售后',priority:'中',status:'处理中',assignee:'付沐源',createdAt:isoDaysOffset(1),due:isoDaysOffset(1),description:'Order UK-7781 refund is under warehouse inspection. Reply in English and explain estimated processing time.'},
      {id:'TK20261223009',title:'智能音箱无法连接 Wi-Fi',customerId:'c6',type:'产品故障',priority:'低',status:'已解决',assignee:'周宇',createdAt:isoDaysOffset(1),due:isoDaysOffset(2),description:'引导恢复网络配置并使用 2.4G Wi-Fi，客户反馈已恢复。'},
      {id:'TK20261222006',title:'物流长时间未更新',customerId:'c3',type:'物流查询',priority:'中',status:'已关闭',assignee:'林晓',createdAt:isoDaysOffset(2),due:isoDaysOffset(0),description:'快递中转场积压，已联系物流催办，客户收到包裹后关闭工单。'}
    ],
    knowledge:[
      {id:'k1',title:'蓝牙耳机频繁断连的排查步骤',category:'产品故障',language:'中文',status:'已发布',views:128,updatedAt:isoDaysOffset(4),tags:['耳机','蓝牙','断连'],content:'1. 删除手机蓝牙配对记录后重新配对。\n2. 将耳机放回充电盒并长按功能键 10 秒恢复出厂设置。\n3. 确认耳机电量充足，并远离路由器、微波炉等干扰源。\n4. 若仍断连，收集订单号、耳机固件版本和手机型号，转售后检测。'},
      {id:'k2',title:'退款审核与到账时效说明',category:'退款售后',language:'中文',status:'已发布',views:206,updatedAt:isoDaysOffset(6),tags:['退款','售后','时效'],content:'退货商品入库质检通过后，系统会在 1 至 3 个工作日内发起退款。原路退回的到账时间以支付机构为准，通常为 1 至 7 个工作日。若超过时效，可凭订单号和退款单号查询。'},
      {id:'k3',title:'订单未发货时如何修改收货地址',category:'订单修改',language:'中文',status:'已发布',views:94,updatedAt:isoDaysOffset(9),tags:['地址','订单','发货'],content:'订单未出库时，客服可在订单管理中修改收货地址。若订单已出库，需要联系快递方尝试拦截或转寄；拦截结果以快递公司反馈为准。'},
      {id:'k4',title:'发票开具需要哪些资料',category:'发票咨询',language:'中文',status:'已发布',views:73,updatedAt:isoDaysOffset(12),tags:['发票','税号','邮箱'],content:'开具企业发票需要提供发票抬头、纳税人识别号、订单号、商品明细和接收邮箱。电子发票一般在资料确认后 1 至 3 个工作日内开具。'},
      {id:'k5',title:'How to update the shipping address',category:'订单修改',language:'English',status:'已发布',views:61,updatedAt:isoDaysOffset(8),tags:['address','shipping','order'],content:'If the order has not been shipped, support can update the address after verifying the order number. If it has shipped, we will contact the carrier for address correction, but the result depends on the carrier.'},
      {id:'k6',title:'Refund timeline for international orders',category:'退款售后',language:'English',status:'草稿',views:18,updatedAt:isoDaysOffset(2),tags:['refund','international'],content:'After the returned item passes inspection, the refund is initiated within 1 to 3 business days. The final arrival time depends on the original payment method and issuing bank.'}
    ],
    logs:[
      {id:'l1',time:isoMinutesAgo(12),operator:'付沐源',action:'登录系统',target:'客服工作台'},
      {id:'l2',time:isoMinutesAgo(20),operator:'林晓',action:'创建工单',target:'TK20261224001'},
      {id:'l3',time:isoMinutesAgo(36),operator:'林晓',action:'回复会话',target:'Mr. Smith'},
      {id:'l4',time:isoMinutesAgo(170),operator:'周宇',action:'更新工单状态',target:'TK20261223009 → 已解决'},
      {id:'l5',time:isoDaysOffset(1),operator:'付沐源',action:'发布知识文章',target:'蓝牙耳机频繁断连的排查步骤'}
    ]
  };
}

let db = loadDB();
let needMigrate = false;
if(db.profile){
  if(Object.prototype.hasOwnProperty.call(db.profile,'dept')){
    delete db.profile.dept;
    needMigrate = true;
  }
  if(db.profile.account === 'admin'){
    db.profile.account = '241411040157';
    needMigrate = true;
  }
  if(db.profile.name === '陈远航'){
    db.profile.name = '付沐源';
    needMigrate = true;
  }
}
const mainUser = db.users && db.users.find(u => u.id === 'u1');
if(mainUser){
  if(mainUser.account === 'admin'){
    mainUser.account = '241411040157';
    needMigrate = true;
  }
  if(mainUser.name === '陈远航'){
    mainUser.name = '付沐源';
    needMigrate = true;
  }
}
if(Array.isArray(db.tickets)){
  db.tickets.forEach(t => { if(t.assignee === '陈远航'){ t.assignee = '付沐源'; needMigrate = true; } });
}
if(Array.isArray(db.logs)){
  db.logs.forEach(l => { if(l.operator === '陈远航'){ l.operator = '付沐源'; needMigrate = true; } });
}
const renameOldAgentName = value => (value === '张三' || value === '陈远航') ? '付沐源' : value;
if(db.profile && (db.profile.name === '张三' || db.profile.name === '陈远航')){
  db.profile.name = '付沐源';
  needMigrate = true;
}
if(Array.isArray(db.users)){
  db.users.forEach(u => {
    if(u.name === '张三' || u.name === '陈远航'){
      u.name = '付沐源';
      needMigrate = true;
    }
  });
}
['tickets', 'conversations'].forEach(key => {
  if(Array.isArray(db[key])){
    db[key].forEach(item => {
      const nextName = renameOldAgentName(item.assignee);
      if(nextName !== item.assignee){
        item.assignee = nextName;
        needMigrate = true;
      }
    });
  }
});
if(Array.isArray(db.logs)){
  db.logs.forEach(l => {
    const nextName = renameOldAgentName(l.operator);
    if(nextName !== l.operator){
      l.operator = nextName;
      needMigrate = true;
    }
  });
}
if(needMigrate){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  pushRemoteState();
}
function readRemoteState(){
  try{
    const xhr=new XMLHttpRequest();
    xhr.open('GET',API_BASE+'/api/state',false);
    xhr.timeout=1500;
    xhr.send(null);
    if(xhr.status>=200 && xhr.status<300){
      const res=JSON.parse(xhr.responseText);
      if(res && res.code===200 && res.data){
        const data=typeof res.data==='string' ? JSON.parse(res.data) : res.data;
        if(data.customers && data.tickets) return data;
      }
    }
  }catch(e){ /* 后端未启动时继续使用浏览器本地数据 */ }
  return null;
}
function pushRemoteState(){
  if(!location.protocol.startsWith('http') && !API_BASE) return;
  clearTimeout(remoteSaveTimer);
  remoteSaveTimer=setTimeout(()=>{
    fetch(API_BASE+'/api/state',{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(db)
    }).catch(()=>{});
  },500);
}
async function verifyLogin(account,password){
  const localOk = account==='241411040157' && password==='123456';
  if(!location.protocol.startsWith('http')) return localOk;
  try{
    const response=await fetch(API_BASE+'/api/auth/login',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({account,password})
    });
    const result=await response.json();
    if(result && result.code===200) return true;
    if(result) return false;
    return localOk;
  }catch(e){
    return localOk;
  }
}
function loadDB(){
  const remote=readRemoteState();
  if(remote){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
    return remote;
  }
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(raw){ const parsed=JSON.parse(raw); if(parsed.customers && parsed.tickets) return parsed; }
  }catch(e){ console.warn('本地数据读取失败，使用初始数据',e); }
  return seedDB();
}
function saveDB(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  pushRemoteState();
}
function addLog(action,target){
  db.logs.unshift({id:uid('log'),time:new Date().toISOString(),operator:db.profile.name,action,target:target||'-'});
  if(db.logs.length>120) db.logs=db.logs.slice(0,120);
  saveDB();
}

const state={
  route:'dashboard',
  convId:null,
  aiSuggestion:{},
  convQ:'',convStatus:'',convLang:'',
  ticketQ:'',ticketStatus:'',ticketPriority:'',ticketPage:1,
  kbQ:'',kbCategory:'',kbStatus:'',kbResult:null,
  customerQ:'',
  systemTab:'perm',
  searchQ:''
};

const PERMISSION_MODULES=['工作台','会话接待','工单管理','知识库','客户管理','数据统计','系统管理'];
const ROUTE_META={
  dashboard:['工作台','接待、工单和待跟进事项一览'],
  chat:['会话接待','查看客户咨询、回复消息并转工单'],
  ticket:['工单管理','跟进处理状态、责任人和截止时间'],
  knowledge:['知识库','查询标准回复和常见问题处理口径'],
  customer:['客户管理','查看客户资料、历史会话和工单'],
  system:['系统管理','坐席账号、操作日志和接待偏好']
};

/* ===================== 弹窗与表单 ===================== */
function closeModal(){ $('#modalRoot').innerHTML=''; }
function openModal({title,body,confirmText='保存',onConfirm,width=''}){
  closeModal();
  const root=$('#modalRoot');
  root.innerHTML=`
    <div class="modal-mask">
      <div class="modal ${width==='lg'?'lg':''}" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3>${esc(title)}</h3>
          <button class="icon-btn" data-action="closeModal" aria-label="关闭">×</button>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-foot">
          <button class="btn" data-action="closeModal">取消</button>
          <button class="btn primary" id="modalConfirm">${esc(confirmText)}</button>
        </div>
      </div>
    </div>`;
  const mask=$('.modal-mask',root);
  mask.addEventListener('mousedown',e=>{ if(e.target===mask) closeModal(); });
  const form=$('#dynamicForm',root);
  const submit=async()=>{
    const btn=$('#modalConfirm',root);
    btn.disabled=true;
    try{
      const data=form?Object.fromEntries(new FormData(form).entries()):{};
      if(onConfirm){ const keep=await onConfirm(data,form); if(keep===false) return; }
      closeModal();
    }catch(err){ toast(err.message||'提交失败','error'); }
    finally{ btn.disabled=false; }
  };
  $('#modalConfirm',root).addEventListener('click',submit);
  if(form){
    form.addEventListener('submit',e=>{ e.preventDefault(); submit(); });
    setTimeout(()=>{
      const first=form.querySelector('input:not([type="hidden"]):not([type="checkbox"]),textarea,select');
      first?.focus();
      if(first?.name==='title' && first.value) first.select();
    },0);
  }
}
function confirmDialog(message,title='操作确认'){
  return new Promise(resolve=>{
    openModal({
      title,
      body:`<p class="confirm-text">${esc(message)}</p>`,
      confirmText:'确认删除',
      onConfirm:()=>{ resolve(true); },
      width:''
    });
    const oldClose=closeModal;
    $('.modal-mask').addEventListener('mousedown',e=>{ if(e.target===e.currentTarget) resolve(false); });
    $$('[data-action="closeModal"]').forEach(b=>b.addEventListener('click',()=>resolve(false)));
  });
}
function fieldHTML(f,value=''){
  const val=esc(value ?? '');
  let input='';
  if(f.type==='textarea'){
    input=`<textarea name="${f.name}" placeholder="${esc(f.placeholder||'')}">${val}</textarea>`;
  }else if(f.type==='select'){
    const opts=(f.options||[]).map(o=>{
      const v=typeof o==='object'?o.value:o;
      const label=typeof o==='object'?o.label:o;
      return `<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(label)}</option>`;
    }).join('');
    input=`<select name="${f.name}">${f.allowEmpty?'<option value="">请选择</option>':''}${opts}</select>`;
  }else if(f.type==='combo'){
    const listId=`dl_${f.name}`;
    const options=(f.options||[]).map(o=>{
      const v=typeof o==='object'?o.value:o;
      return `<option value="${esc(v)}"></option>`;
    }).join('');
    input=`<input name="${f.name}" list="${listId}" value="${val}" placeholder="${esc(f.placeholder||'')}" autocomplete="off"><datalist id="${listId}">${options}</datalist>`;
  }else{
    input=`<input name="${f.name}" type="${f.type||'text'}" value="${val}" placeholder="${esc(f.placeholder||'')}">`;
  }
  return `<label class="field ${f.full?'full':''}">
    <span>${esc(f.label)}${f.required?'<i class="req">*</i>':''}</span>
    ${input}
    <div class="field-error" data-error-for="${f.name}"></div>
  </label>`;
}
function formModal({title,fields,values={},confirmText='保存',onSubmit,width}){
  const body=`<form id="dynamicForm" class="form-grid" novalidate>${fields.map(f=>fieldHTML(f,values[f.name])).join('')}</form>`;
  openModal({title,body,confirmText,width,onConfirm:async(data,form)=>{
    let valid=true;
    fields.forEach(f=>{
      const el=form.elements[f.name];
      const err=form.querySelector(`[data-error-for="${f.name}"]`);
      const v=(el?.value||'').trim();
      let msg='';
      if(f.required && !v) msg=`请填写${f.label}`;
      else if(f.min && v.length<f.min) msg=`${f.label}至少输入 ${f.min} 个字符`;
      if(err) err.textContent=msg;
      if(msg){ valid=false; if(!form.querySelector('.field-error:not(:empty)')) el.focus(); }
    });
    if(!valid) return false;
    await onSubmit(data);
  }});
}
function detailModal(title,html,confirmText='关闭'){
  openModal({title,body:html,confirmText,onConfirm:()=>true});
}

/* ===================== 业务查询 ===================== */
function customerName(id){ return db.customers.find(c=>c.id===id)?.name || '未知客户'; }
function customerById(id){ return db.customers.find(c=>c.id===id); }
function ticketBadge(status){
  const map={'待处理':'warning','处理中':'primary','待客户回复':'info','已解决':'success','已关闭':''};
  return `<span class="badge ${map[status]||''}">${esc(status)}</span>`;
}
function priorityBadge(p){
  const map={'紧急':'danger','高':'warning','中':'primary','低':''};
  return `<span class="badge ${map[p]||''}">${esc(p)}</span>`;
}
function statusBadge(s){
  const map={'待人工':'danger','人工中':'primary','机器人接待':'','已结束':''};
  return `<span class="badge ${map[s]||''}">${esc(s)}</span>`;
}
function filteredConversations(){
  const q=state.convQ.trim().toLowerCase();
  return db.conversations.filter(c=>{
    const customer=customerName(c.customerId).toLowerCase();
    const last=c.messages[c.messages.length-1]?.text.toLowerCase()||'';
    if(q && !customer.includes(q) && !last.includes(q)) return false;
    if(state.convStatus && c.status!==state.convStatus) return false;
    if(state.convLang && c.language!==state.convLang) return false;
    return true;
  }).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
}
function filteredTickets(){
  const q=state.ticketQ.trim().toLowerCase();
  return db.tickets.filter(t=>{
    if(q){
      const text=`${t.id} ${t.title} ${customerName(t.customerId)} ${t.assignee} ${t.description}`.toLowerCase();
      if(!text.includes(q)) return false;
    }
    if(state.ticketStatus && t.status!==state.ticketStatus) return false;
    if(state.ticketPriority && t.priority!==state.ticketPriority) return false;
    return true;
  }).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
}
function filteredKnowledge(){
  const q=state.kbQ.trim().toLowerCase();
  return db.knowledge.filter(k=>{
    if(state.kbCategory && k.category!==state.kbCategory) return false;
    if(state.kbStatus && k.status!==state.kbStatus) return false;
    if(q){
      const text=`${k.title} ${k.content} ${k.tags.join(' ')}`.toLowerCase();
      if(!text.includes(q)) return false;
    }
    return true;
  }).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
}
function filteredCustomers(){
  const q=state.customerQ.trim().toLowerCase();
  if(!q) return db.customers;
  return db.customers.filter(c=>`${c.name} ${c.phone} ${c.channel} ${c.tags.join(' ')} ${c.note}`.toLowerCase().includes(q));
}
function tokenize(text){
  const lower=String(text||'').toLowerCase();
  const words=lower.match(/[a-z0-9]+/g)||[];
  const han=lower.match(/[\u4e00-\u9fa5]/g)||[];
  const bigrams=[];
  for(let i=0;i<han.length-1;i++) bigrams.push(han[i]+han[i+1]);
  return [...words,...han,...bigrams];
}
function searchKnowledge(query,language=''){
  const qTokens=tokenize(query);
  if(!qTokens.length) return [];
  return db.knowledge.filter(k=>k.status==='已发布' && (!language || language==='中文' ? true : k.language===language || k.language==='中文')).map(k=>{
    let score=0;
    const titleTokens=tokenize(k.title);
    const tagTokens=tokenize(k.tags.join(' '));
    const contentTokens=tokenize(k.content);
    qTokens.forEach(t=>{
      titleTokens.forEach(x=>{ if(x===t || x.includes(t) || t.includes(x)) score+=5; });
      tagTokens.forEach(x=>{ if(x===t || x.includes(t)) score+=3; });
      contentTokens.forEach(x=>{ if(x===t || (t.length>1 && x.includes(t))) score+=1; });
    });
    return {article:k,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}

/* ===================== 视图：工作台 ===================== */
function lineChart(daily){
  const w=690,h=220,pad={l:38,r:14,t:18,b:30};
  const max=Math.max(...daily.map(d=>Math.max(d.sessions,d.resolved)))*1.18;
  const x=i=>pad.l+i*(w-pad.l-pad.r)/(daily.length-1);
  const y=v=>h-pad.b-v/max*(h-pad.t-pad.b);
  const path=key=>daily.map((d,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ');
  const grid=[0,.25,.5,.75,1].map(p=>{
    const yy=pad.t+(h-pad.t-pad.b)*p;
    const val=Math.round(max*(1-p));
    return `<line x1="${pad.l}" y1="${yy}" x2="${w-pad.r}" y2="${yy}" stroke="#e8ebf0"/>
            <text x="${pad.l-7}" y="${yy+4}" text-anchor="end" font-size="11" fill="#909399">${val}</text>`;
  }).join('');
  const labels=daily.map((d,i)=>i%2===0?`<text x="${x(i)}" y="${h-9}" text-anchor="middle" font-size="11" fill="#909399">${d.date}</text>`:'').join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="近14日会话量折线图">
    ${grid}${labels}
    <path d="${path('sessions')}" fill="none" stroke="#2f6fb3" stroke-width="2.4"/>
    <path d="${path('resolved')}" fill="none" stroke="#4e8c3a" stroke-width="2.1" stroke-dasharray="5 3"/>
    ${daily.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.sessions)}" r="2.6" fill="#2f6fb3"/>`).join('')}
  </svg>
  <div class="toolbar" style="padding:0 4px;color:#7a8290;font-size:12px">
    <span><i style="display:inline-block;width:18px;height:3px;background:#2f6fb3;vertical-align:middle"></i> 会话量</span>
    <span><i style="display:inline-block;width:18px;height:3px;background:#4e8c3a;vertical-align:middle"></i> 已解决量</span>
  </div>`;
}
function renderDashboard(){
  const active=db.conversations.filter(c=>c.status!=='已结束').length;
  const waiting=db.conversations.filter(c=>c.status==='待人工').length;
  const openTickets=db.tickets.filter(t=>!['已解决','已关闭'].includes(t.status)).length;
  const urgent=db.tickets.filter(t=>['紧急','高'].includes(t.priority)&&!['已解决','已关闭'].includes(t.status));
  const published=db.knowledge.filter(k=>k.status==='已发布').length;
  const today=new Date().toDateString();
  const todayTickets=db.tickets.filter(t=>new Date(t.createdAt).toDateString()===today).length;
  const langZh=db.conversations.filter(c=>c.language==='中文').length;
  const langEn=db.conversations.length-langZh;
  const channelMap={};
  db.conversations.forEach(c=>channelMap[c.channel]=(channelMap[c.channel]||0)+1);
  const maxChannel=Math.max(1,...Object.values(channelMap));
  const waitList=db.conversations.filter(c=>c.status==='待人工').slice(0,5);
  return `
    <div class="grid-4">
      <a class="stat" href="#/chat" title="进入会话接待"><div class="stat-label">进行中会话</div><div class="stat-value">${active}</div><div class="stat-sub">等待接入 ${waiting} 个 · 点击处理</div></a>
      <a class="stat red" href="#/ticket" title="进入工单管理"><div class="stat-label">未结工单</div><div class="stat-value">${openTickets}</div><div class="stat-sub">今日新建 ${todayTickets} 个 · 点击跟进</div></a>
      <a class="stat green" href="#/knowledge" title="进入知识库"><div class="stat-label">可用知识文章</div><div class="stat-value">${published}</div><div class="stat-sub">可作为回复依据 · 点击查询</div></a>
      <a class="stat orange" href="#/customer" title="进入客户管理"><div class="stat-label">客户总数</div><div class="stat-value">${db.customers.length}</div><div class="stat-sub">VIP 客户 ${db.customers.filter(c=>c.level.includes('VIP')).length} 人 · 点击查看</div></a>
    </div>

    <div class="grid-2">
      <section class="panel">
        <div class="panel-head"><h2>近 14 日接待趋势</h2><span class="spacer"></span><span class="muted">按当前工作台记录统计</span></div>
        <div class="panel-body">${lineChart(db.daily)}</div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>会话来源与语言</h2></div>
        <div class="panel-body">
          <div class="section-title" style="margin-top:0">语言分布</div>
          <div class="bar-row">
            <span>中文</span>
            <div class="bar-track"><div class="bar-fill" style="width:${langZh/(langZh+langEn)*100}%"></div></div>
            <b>${langZh}</b>
          </div>
          <div class="bar-row">
            <span>English</span>
            <div class="bar-track"><div class="bar-fill green" style="width:${langEn/(langZh+langEn)*100}%"></div></div>
            <b>${langEn}</b>
          </div>
          <div class="section-title">渠道分布</div>
          ${Object.entries(channelMap).map(([k,v])=>`
            <div class="bar-row"><span>${esc(k)}</span><div class="bar-track"><div class="bar-fill" style="width:${v/maxChannel*100}%"></div></div><b>${v}</b></div>
          `).join('')}
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="panel">
        <div class="panel-head"><h2>紧急工单</h2><span class="spacer"></span><a href="#/ticket" class="btn-link">查看全部工单</a></div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>工单编号</th><th>客户</th><th>优先级</th><th>状态</th><th>处理人</th></tr></thead>
            <tbody>
              ${urgent.length?urgent.slice(0,5).map(t=>`<tr style="cursor:pointer" data-action="viewTicket" data-id="${t.id}">
                <td>${esc(t.id)}</td><td>${esc(customerName(t.customerId))}</td><td>${priorityBadge(t.priority)}</td><td>${ticketBadge(t.status)}</td><td>${esc(t.assignee)}</td>
              </tr>`).join(''):`<tr><td colspan="5"><div class="empty"><b>暂无紧急工单</b>高优先级工单会显示在这里</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>等待接入</h2><span class="spacer"></span><a href="#/chat" class="btn-link">前往接待</a></div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>客户</th><th>语言</th><th>渠道</th><th>等待时间</th><th></th></tr></thead>
            <tbody>
              ${waitList.length?waitList.map(c=>`<tr>
                <td>${esc(customerName(c.customerId))}</td><td>${esc(c.language)}</td><td>${esc(c.channel)}</td><td>${fmtTime(c.updatedAt)}</td>
                <td class="right"><button class="btn-link" data-action="selectAndOpenChat" data-id="${c.id}">接入</button></td>
              </tr>`).join(''):`<tr><td colspan="5"><div class="empty"><b>暂无排队会话</b>当前没有等待人工接入的客户</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    </div>`;
}

/* ===================== 视图：会话 ===================== */
function renderChat(){
  if(!state.convId || !db.conversations.some(c=>c.id===state.convId)) state.convId=filteredConversations()[0]?.id || db.conversations[0]?.id;
  return `
  <div class="chat-layout">
    <section class="chat-col">
      <div class="chat-search">
        <input data-filter="convQ" placeholder="搜索客户姓名或聊天内容" value="${esc(state.convQ)}">
        <div class="toolbar">
          <select data-filter="convStatus" style="flex:1">
            <option value="">全部状态</option>
            ${['机器人接待','待人工','人工中','已结束'].map(s=>`<option ${state.convStatus===s?'selected':''}>${s}</option>`).join('')}
          </select>
          <select data-filter="convLang" style="flex:1">
            <option value="">全部语言</option>
            <option value="中文" ${state.convLang==='中文'?'selected':''}>中文</option>
            <option value="English" ${state.convLang==='English'?'selected':''}>English</option>
          </select>
        </div>
      </div>
      <div class="conv-list" id="convListSlot">${renderConvList()}</div>
    </section>
    <section class="chat-col" id="chatSlot">${renderChatPanel()}</section>
    <aside class="chat-col customer" id="customerSlot">${renderCustomerPanel()}</aside>
  </div>`;
}
function renderConvList(){
  const list=filteredConversations();
  if(!list.length) return `<div class="empty"><b>没有匹配的会话</b>请调整关键词或筛选条件</div>`;
  return list.map(c=>{
    const customer=customerById(c.customerId);
    const last=c.messages[c.messages.length-1];
    return `<button class="conv-item ${state.convId===c.id?'active':''}" data-action="selectConv" data-id="${c.id}">
      <div class="conv-line"><strong>${esc(customer?.name||'未知')}</strong><time>${fmtTime(c.updatedAt)}</time></div>
      <p class="conv-last">${esc(last?.text||'')}</p>
      <div class="conv-meta">
        <span class="badge">${esc(c.language==='中文'?'中文':'EN')}</span>
        ${statusBadge(c.status)}
        ${c.unread?`<span class="unread">${c.unread}</span>`:''}
      </div>
    </button>`;
  }).join('');
}
function renderChatPanel(){
  const c=db.conversations.find(x=>x.id===state.convId);
  if(!c) return `<div class="empty" style="margin:auto"><b>请选择左侧会话</b>选择客户后即可查看记录并回复</div>`;
  const customer=customerById(c.customerId);
  const suggestion=state.aiSuggestion[c.id];
  return `
    <div class="chat-head">
      <div><strong>${esc(customer?.name)}</strong> <span class="muted">${esc(c.channel)} · ${esc(c.language)}</span></div>
      ${statusBadge(c.status)}${priorityBadge(c.priority)}
      <span class="spacer"></span>
      ${c.status==='待人工'?`<button class="btn sm primary" data-action="acceptConv" data-id="${c.id}">接入会话</button>`:''}
      ${c.status!=='已结束'?`<button class="btn sm" data-action="finishConv" data-id="${c.id}">结束接待</button>`:`<button class="btn sm" data-action="reopenConv" data-id="${c.id}">重新接待</button>`}
      <button class="btn sm" data-action="ticketFromConv" data-id="${c.id}">创建工单</button>
    </div>
    <div class="messages" id="messageBox">
      ${c.messages.map(m=>`
        <div class="msg ${m.from}">
          <div>
            <div class="msg-name">${m.from==='customer'?esc(customer?.name):m.from==='bot'?'自动回复':esc(db.profile.name)+'（客服）'}</div>
            <div class="bubble">${multiline(m.text)}</div>
            <div class="meta">${fmtDateTime(m.time)}</div>
          </div>
        </div>`).join('')}
    </div>
    <div class="ai-box">
      <div class="toolbar">
        <strong>回复助手</strong>
        <span class="spacer"></span>
        <button class="btn sm" data-action="suggestReply" data-id="${c.id}" ${state.aiLoading?'disabled':''}>${state.aiLoading?'正在查找...':'生成回复建议'}</button>
      </div>
      ${suggestion?`
        <p>${multiline(suggestion.text)}</p>
        <div class="ai-sources">${suggestion.sources.length?'参考知识：'+suggestion.sources.map(s=>`《${esc(s.article.title)}》`).join('、'):'未找到完全匹配的知识，建议核实后创建工单跟进。'}</div>
        <div class="toolbar" style="margin-top:8px;justify-content:flex-end">
          <button class="btn sm" data-action="useSuggestion" data-id="${c.id}">填入输入框修改</button>
          <button class="btn sm primary" data-action="sendSuggestion" data-id="${c.id}">直接发送</button>
        </div>`:`<p class="muted" style="margin-bottom:0">可根据客户问题查找标准回复，发送前仍可在输入框中修改。</p>`}
    </div>
    <form class="chat-input" id="chatForm">
      <textarea id="chatInput" placeholder="输入回复内容，Enter 发送，Shift+Enter 换行"></textarea>
      <div class="chat-actions">
        <button type="button" class="btn" data-action="clearChatInput">清空</button>
        <button type="submit" class="btn primary" data-id="${c.id}">发送消息</button>
      </div>
    </form>`;
}
function renderCustomerPanel(){
  const c=db.conversations.find(x=>x.id===state.convId);
  if(!c) return '';
  const customer=customerById(c.customerId);
  const tickets=db.tickets.filter(t=>t.customerId===c.customerId).slice(0,4);
  return `
    <div class="side-section">
      <h4>客户资料</h4>
      <dl class="kv">
        <dt>姓名</dt><dd>${esc(customer?.name)}</dd>
        <dt>电话</dt><dd>${esc(customer?.phone)}</dd>
        <dt>渠道</dt><dd>${esc(customer?.channel)}</dd>
        <dt>等级</dt><dd>${esc(customer?.level)}</dd>
        <dt>标签</dt><dd>${(customer?.tags||[]).map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</dd>
      </dl>
      <p class="muted" style="font-size:12px;margin-bottom:0">${esc(customer?.note)}</p>
    </div>
    <div class="side-section">
      <h4>关联工单</h4>
      ${tickets.length?tickets.map(t=>`<div style="padding:7px 0;border-bottom:1px solid var(--light-border);cursor:pointer" data-action="viewTicket" data-id="${t.id}">
        <div><b>${esc(t.id)}</b> ${ticketBadge(t.status)}</div>
        <div class="muted" style="font-size:12px">${esc(t.title)}</div>
      </div>`).join(''):'<p class="muted">暂无关联工单</p>'}
    </div>
    <div class="side-section">
      <h4>会话信息</h4>
      <dl class="kv">
        <dt>会话编号</dt><dd>${esc(c.id)}</dd>
        <dt>优先级</dt><dd>${priorityBadge(c.priority)}</dd>
        <dt>处理人</dt><dd>${esc(c.assignee)}</dd>
        <dt>更新时间</dt><dd>${fmtDateTime(c.updatedAt)}</dd>
      </dl>
    </div>`;
}

/* ===================== 视图：工单 ===================== */
function ticketFields(customerId=''){
  return [
    {name:'title',label:'工单标题',required:true,min:4,full:true,placeholder:'例如：退款审核超时，可直接输入或修改'},
    {name:'customerName',label:'客户姓名',type:'combo',required:true,full:true,placeholder:'可选择已有客户，也可直接输入新客户姓名',options:db.customers.map(c=>c.name)},
    {name:'type',label:'工单类型',type:'select',required:true,options:['退款售后','物流查询','订单修改','发票咨询','产品故障','账号与设置','其他']},
    {name:'priority',label:'优先级',type:'select',required:true,options:['低','中','高','紧急']},
    {name:'status',label:'状态',type:'select',required:true,options:['待处理','处理中','待客户回复','已解决','已关闭']},
    {name:'assignee',label:'处理人',type:'select',required:true,options:db.users.map(u=>u.name)},
    {name:'due',label:'截止日期',type:'date',required:true},
    {name:'description',label:'问题描述',type:'textarea',required:true,min:8,full:true,placeholder:'记录客户诉求、订单号、已排查内容和下一步计划'}
  ];
}
function renderTicket(){
  return `
  <section class="panel">
    <div class="panel-head">
      <h2>工单列表</h2>
      <span class="spacer"></span>
      <div class="toolbar">
        <input data-filter="ticketQ" placeholder="工单编号 / 摘要 / 客户 / 处理人" value="${esc(state.ticketQ)}">
        <select data-filter="ticketStatus">
          <option value="">全部状态</option>
          ${['待处理','处理中','待客户回复','已解决','已关闭'].map(s=>`<option ${state.ticketStatus===s?'selected':''}>${s}</option>`).join('')}
        </select>
        <select data-filter="ticketPriority">
          <option value="">全部优先级</option>
          ${['低','中','高','紧急'].map(s=>`<option ${state.ticketPriority===s?'selected':''}>${s}</option>`).join('')}
        </select>
        <button class="btn" data-action="resetTicketFilter">重置</button>
        <button class="btn primary" data-action="editTicket">新建工单</button>
      </div>
    </div>
    <div class="table-wrap" id="ticketTableSlot">${renderTicketTable()}</div>
  </section>`;
}
function renderTicketTable(){
  const all=filteredTickets();
  const size=5;
  const maxPage=Math.max(1,Math.ceil(all.length/size));
  state.ticketPage=clamp(state.ticketPage,1,maxPage);
  const page=state.ticketPage;
  const rows=all.slice((page-1)*size,page*size);
  if(!rows.length) return `<div class="empty"><b>没有符合条件的工单</b>可调整筛选条件，或新建工单记录客户问题</div>`;
  return `
  <table class="data">
    <thead><tr>
      <th>工单编号</th><th>标题</th><th>客户</th><th>类型</th><th>优先级</th><th>状态</th><th>处理人</th><th>截止</th><th class="right">操作</th>
    </tr></thead>
    <tbody>
      ${rows.map(t=>`<tr>
        <td>${esc(t.id)}</td>
        <td style="max-width:230px"><b>${esc(t.title)}</b><div class="muted" style="font-size:12px;white-space:normal">${esc(t.description.slice(0,42))}${t.description.length>42?'...':''}</div></td>
        <td>${esc(customerName(t.customerId))}</td>
        <td>${esc(t.type)}</td>
        <td>${priorityBadge(t.priority)}</td>
        <td>
          <select data-action="ticketStatus" data-id="${t.id}" class="btn sm" style="height:27px">
            ${['待处理','处理中','待客户回复','已解决','已关闭'].map(s=>`<option ${t.status===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </td>
        <td>${esc(t.assignee)}</td>
        <td>${fmtDate(t.due)}</td>
        <td class="actions">
          <button class="btn-link" data-action="viewTicket" data-id="${t.id}">详情</button>
          <button class="btn-link" data-action="editTicket" data-id="${t.id}">编辑</button>
          <button class="btn-link danger" data-action="deleteTicket" data-id="${t.id}">删除</button>
        </td>
      </tr>`).join('')}
    </tbody>
  </table>
  <div class="pager">
    <span>共 ${all.length} 条，第 ${page}/${maxPage} 页</span>
    <button class="btn sm" data-action="ticketPage" data-page="${page-1}" ${page<=1?'disabled':''}>上一页</button>
    <button class="btn sm" data-action="ticketPage" data-page="${page+1}" ${page>=maxPage?'disabled':''}>下一页</button>
  </div>`;
}

/* ===================== 视图：知识库 ===================== */
function renderKnowledge(){
  const categories=[...new Set(db.knowledge.map(k=>k.category))];
  return `
  <div class="grid-2" style="grid-template-columns:1.55fr .9fr">
    <section class="panel">
      <div class="panel-head">
        <h2>知识文章</h2><span class="spacer"></span>
        <div class="toolbar">
          <input data-filter="kbQ" placeholder="标题、正文、标签" value="${esc(state.kbQ)}">
          <select data-filter="kbCategory">
            <option value="">全部分类</option>
            ${categories.map(c=>`<option ${state.kbCategory===c?'selected':''}>${esc(c)}</option>`).join('')}
          </select>
          <select data-filter="kbStatus">
            <option value="">全部状态</option>
            <option ${state.kbStatus==='已发布'?'selected':''}>已发布</option>
            <option ${state.kbStatus==='草稿'?'selected':''}>草稿</option>
          </select>
          <button class="btn primary" data-action="editKb">新增文章</button>
        </div>
      </div>
      <div id="kbTableSlot" class="table-wrap">${renderKbTable()}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>回复查询</h2></div>
      <div class="panel-body">
        <form id="kbSearchForm" class="toolbar" style="align-items:stretch">
          <input id="kbSearchInput" style="flex:1;min-width:0;height:34px" placeholder="输入客户问题或订单关键词，例如：退款多久到账">
          <button class="btn primary" type="submit">查询</button>
        </form>
        <div id="kbResultSlot">${renderKbResults()}</div>
      </div>
    </section>
  </div>`;
}
function renderKbTable(){
  const rows=filteredKnowledge();
  if(!rows.length) return `<div class="empty"><b>暂无知识文章</b>可补充常见问题、处理步骤和统一回复口径</div>`;
  return `<table class="data">
    <thead><tr><th>标题</th><th>分类</th><th>语言</th><th>状态</th><th>查看量</th><th>更新时间</th><th class="right">操作</th></tr></thead>
    <tbody>
      ${rows.map(k=>`<tr>
        <td style="max-width:300px"><b>${esc(k.title)}</b><div class="muted" style="font-size:12px">${k.tags.map(t=>'#'+esc(t)).join(' ')}</div></td>
        <td>${esc(k.category)}</td><td>${esc(k.language)}</td>
        <td><span class="badge ${k.status==='已发布'?'success':'warning'}">${esc(k.status)}</span></td>
        <td>${k.views}</td><td>${fmtDate(k.updatedAt)}</td>
        <td class="actions">
          <button class="btn-link" data-action="viewKb" data-id="${k.id}">查看</button>
          <button class="btn-link" data-action="editKb" data-id="${k.id}">编辑</button>
          <button class="btn-link danger" data-action="deleteKb" data-id="${k.id}">删除</button>
        </td>
      </tr>`).join('')}
    </tbody>
  </table>`;
}
function renderKbResults(){
  if(!state.kbResult) return `<div class="empty"><b>输入客户问题开始查询</b>可按标题、标签、正文和语言匹配回复口径</div>`;
  if(!state.kbResult.length) return `<div class="empty"><b>没有匹配的知识文章</b>可补充该问题的处理口径，或创建工单跟进</div>`;
  return state.kbResult.map(r=>`<div class="kb-result">
    <h4>${esc(r.article.title)}</h4>
    <div class="score">匹配度：${r.score}　分类：${esc(r.article.category)}</div>
    <p>${multiline(r.article.content.slice(0,180))}${r.article.content.length>180?'...':''}</p>
  </div>`).join('');
}
function kbFields(){
  return [
    {name:'title',label:'文章标题',required:true,min:4,full:true},
    {name:'category',label:'分类',type:'select',required:true,options:['退款售后','物流查询','订单修改','发票咨询','产品故障','账号与设置','使用指南']},
    {name:'language',label:'语言',type:'select',required:true,options:['中文','English']},
    {name:'status',label:'状态',type:'select',required:true,options:['已发布','草稿']},
    {name:'tags',label:'标签',placeholder:'多个标签用逗号分隔'},
    {name:'content',label:'正文内容',type:'textarea',required:true,min:10,full:true}
  ];
}

/* ===================== 视图：客户 ===================== */
function renderCustomer(){
  return `
  <section class="panel">
    <div class="panel-head">
      <h2>客户列表</h2><span class="spacer"></span>
      <div class="toolbar">
        <input data-filter="customerQ" placeholder="姓名 / 电话 / 标签 / 备注" value="${esc(state.customerQ)}">
        <button class="btn" data-action="resetCustomerFilter">重置</button>
        <button class="btn primary" data-action="editCustomer">新增客户</button>
      </div>
    </div>
    <div id="customerTableSlot" class="table-wrap">${renderCustomerTable()}</div>
  </section>`;
}
function renderCustomerTable(){
  const rows=filteredCustomers();
  if(!rows.length) return `<div class="empty"><b>没有匹配的客户</b>可调整关键词，或在新建工单时补充客户资料</div>`;
  return `<table class="data">
    <thead><tr><th>姓名</th><th>联系方式</th><th>渠道</th><th>语言</th><th>客户等级</th><th>标签</th><th>最近联系</th><th class="right">操作</th></tr></thead>
    <tbody>
      ${rows.map(c=>`<tr>
        <td><b>${esc(c.name)}</b></td><td>${esc(c.phone)}</td><td>${esc(c.channel)}</td><td>${esc(c.language)}</td>
        <td><span class="badge ${c.level.includes('VIP')?'warning':'primary'}">${esc(c.level)}</span></td>
        <td>${c.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</td>
        <td>${fmtDateTime(c.lastContact)}</td>
        <td class="actions">
          <button class="btn-link" data-action="viewCustomer" data-id="${c.id}">详情</button>
          <button class="btn-link" data-action="editCustomer" data-id="${c.id}">编辑</button>
          <button class="btn-link danger" data-action="deleteCustomer" data-id="${c.id}">删除</button>
        </td>
      </tr>`).join('')}
    </tbody>
  </table>`;
}
function customerFields(){
  return [
    {name:'name',label:'客户姓名',required:true},
    {name:'phone',label:'联系方式',required:true},
    {name:'channel',label:'来源渠道',type:'select',required:true,options:['微信','网页','小程序','电话','邮件','抖音','其他']},
    {name:'language',label:'常用语言',type:'select',required:true,options:['中文','English']},
    {name:'level',label:'客户等级',type:'select',required:true,options:['普通客户','学生用户','企业客户','VIP客户']},
    {name:'tags',label:'标签',placeholder:'多个标签用逗号分隔'},
    {name:'note',label:'客户备注',type:'textarea',full:true,placeholder:'记录客户偏好、历史问题和注意事项'}
  ];
}

/* ===================== 视图：系统管理 ===================== */
function renderSystem(){
  const tabs=[['perm','角色权限'],['user','账号管理'],['log','操作日志'],['setting','系统设置']];
  return `
  <section class="panel">
    <div class="panel-head">
      ${tabs.map(([k,label])=>`<button class="btn sm ${state.systemTab===k?'primary':''}" data-action="systemTab" data-tab="${k}">${label}</button>`).join('')}
    </div>
    <div id="systemSlot">${renderSystemTab()}</div>
  </section>`;
}
function renderSystemTab(){
  if(state.systemTab==='perm'){
    return `<div class="panel-body">
      <div class="toolbar" style="margin-bottom:12px">
        <strong>当前角色：超级管理员</strong>
        <span class="badge success">业务权限已开通</span>
        <span class="spacer"></span>
        <button class="btn" data-action="copyPermissions">复制权限说明</button>
      </div>
      <div class="table-wrap">
        <table class="data perm-table">
          <thead><tr><th>功能模块</th><th>查看</th><th>新增</th><th>编辑</th><th>删除</th><th>导出</th><th>审批/分配</th></tr></thead>
          <tbody>
            ${PERMISSION_MODULES.map(m=>`<tr>
              <td><b>${m}</b></td>
              ${Array.from({length:6}).map(()=>'<td class="yes">允许</td>').join('')}
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <p class="muted" style="margin-bottom:0;margin-top:10px">当前账号可使用会话接待、工单处理、知识维护、客户资料和系统配置等功能；关键操作会记录到操作日志。</p>
    </div>`;
  }
  if(state.systemTab==='user'){
    return `<div class="panel-body flush">
      <div class="toolbar" style="padding:12px 14px;border-bottom:1px solid var(--light-border)">
        <strong>系统账号</strong><span class="spacer"></span>
        <button class="btn primary" data-action="editUser">新增账号</button>
      </div>
      <table class="data">
        <thead><tr><th>姓名</th><th>账号</th><th>角色</th><th>部门</th><th>状态</th><th>创建时间</th><th class="right">操作</th></tr></thead>
        <tbody>
          ${db.users.map(u=>`<tr>
            <td>${esc(u.name)}</td><td>${esc(u.account)}</td><td><span class="badge primary">${esc(u.role)}</span></td><td>${esc(u.dept)}</td>
            <td><span class="badge success">${esc(u.status)}</span></td><td>${fmtDate(u.createdAt)}</td>
            <td class="actions">
              <button class="btn-link" data-action="editUser" data-id="${u.id}">编辑</button>
              ${u.id!=='u1'?`<button class="btn-link danger" data-action="deleteUser" data-id="${u.id}">删除</button>`:'<span class="muted">当前登录账号</span>'}
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  }
  if(state.systemTab==='log'){
    return `<div class="panel-body flush">
      <table class="data">
        <thead><tr><th>时间</th><th>操作人</th><th>操作</th><th>对象</th></tr></thead>
        <tbody>
          ${db.logs.map(l=>`<tr><td class="log-time">${fmtDateTime(l.time)}</td><td>${esc(l.operator)}</td><td>${esc(l.action)}</td><td>${esc(l.target)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  }
  return `<div class="panel-body">
    <form id="profileForm" class="form-grid" style="max-width:760px">
      ${fieldHTML({name:'name',label:'姓名',required:true},db.profile.name)}
      ${fieldHTML({name:'account',label:'登录账号',required:true},db.profile.account)}
      ${fieldHTML({name:'phone',label:'手机号'},db.profile.phone)}
      ${fieldHTML({name:'email',label:'邮箱'},db.profile.email)}
      <div class="field full"><button class="btn primary" type="submit">保存资料</button></div>
    </form>
    <div class="section-title">接待偏好</div>
    <form id="prefsForm" style="max-width:760px">
      <div class="setting-row"><div><b>新消息声音提醒</b><div class="muted">客户发来新消息时进行声音提示</div></div>
        <label class="switch"><input type="checkbox" name="sound" ${db.settings.sound?'checked':''}><span class="slider"></span></label></div>
      <div class="setting-row"><div><b>新会话自动分配</b><div class="muted">开启后，新进入排队的会话按接待规则分配给在线客服</div></div>
        <label class="switch"><input type="checkbox" name="autoAssign" ${db.settings.autoAssign?'checked':''}><span class="slider"></span></label></div>
      <div class="setting-row"><div><b>回复助手</b><div class="muted">会话接待时可查询知识文章并生成回复建议</div></div>
        <label class="switch"><input type="checkbox" name="aiSuggest" ${db.settings.aiSuggest?'checked':''}><span class="slider"></span></label></div>
      <div style="margin-top:12px"><button class="btn primary" type="submit">保存设置</button></div>
    </form>
  </div>`;
}

/* ===================== 渲染入口 ===================== */
const VIEWS={dashboard:renderDashboard,chat:renderChat,ticket:renderTicket,knowledge:renderKnowledge,customer:renderCustomer,system:renderSystem};
function renderRoute(){
  const authed=sessionStorage.getItem(AUTH_KEY);
  $('#loginPage').classList.toggle('hidden',!!authed);
  $('#appShell').classList.toggle('hidden',!authed);
  if(!authed){
    const setLoginStat=(id,value)=>{ const el=$('#'+id); if(el) el.textContent=value; };
    setLoginStat('loginWaiting', db.conversations.filter(c=>c.status==='待人工').length);
    setLoginStat('loginTickets', db.tickets.filter(t=>!['已解决','已关闭'].includes(t.status)).length);
    setLoginStat('loginActive', db.conversations.filter(c=>c.status!=='已结束').length);
    return;
  }
  const route=(location.hash.replace('#/','').split('/')[0]||'dashboard');
  state.route=VIEWS[route]?route:'dashboard';
  $('#pageTitle').textContent=ROUTE_META[state.route][0];
  $('#pageSub').textContent=ROUTE_META[state.route][1];
  const dateEl=$('#topDate');
  if(dateEl){
    const now=new Date();
    const week=['周日','周一','周二','周三','周四','周五','周六'][now.getDay()];
    dateEl.textContent=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${week}`;
  }
  $$('.nav-item').forEach(a=>a.classList.toggle('active',a.dataset.route===state.route));
  $('#view').innerHTML=VIEWS[state.route]();
  if(state.route==='chat'){
    setTimeout(()=>{ const box=$('#messageBox'); if(box) box.scrollTop=box.scrollHeight; },0);
  }
}
function refreshSlot(name){
  if(name==='convList' && $('#convListSlot')) $('#convListSlot').innerHTML=renderConvList();
  if(name==='chat' && $('#chatSlot')) $('#chatSlot').innerHTML=renderChatPanel();
  if(name==='customer' && $('#customerSlot')) $('#customerSlot').innerHTML=renderCustomerPanel();
  if(name==='ticket' && $('#ticketTableSlot')) $('#ticketTableSlot').innerHTML=renderTicketTable();
  if(name==='kb' && $('#kbTableSlot')) $('#kbTableSlot').innerHTML=renderKbTable();
  if(name==='kbResult' && $('#kbResultSlot')) $('#kbResultSlot').innerHTML=renderKbResults();
  if(name==='customerTable' && $('#customerTableSlot')) $('#customerTableSlot').innerHTML=renderCustomerTable();
  if(name==='system' && $('#systemSlot')) $('#systemSlot').innerHTML=renderSystemTab();
}

/* ===================== 全局搜索 ===================== */
function renderSearchDropdown(){
  const q=state.searchQ.trim().toLowerCase();
  const dd=$('#searchDropdown');
  if(q.length<2){ dd.classList.add('hidden'); dd.innerHTML=''; return; }
  const tickets=db.tickets.filter(t=>`${t.id}${t.title}${customerName(t.customerId)}`.toLowerCase().includes(q)).slice(0,4);
  const customers=db.customers.filter(c=>`${c.name}${c.phone}${c.tags.join('')}`.toLowerCase().includes(q)).slice(0,4);
  const articles=db.knowledge.filter(k=>`${k.title}${k.content}`.toLowerCase().includes(q)).slice(0,4);
  if(!tickets.length&&!customers.length&&!articles.length){
    dd.innerHTML=`<div class="empty">没有找到匹配数据</div>`;
  }else{
    dd.innerHTML=`
      ${tickets.length?'<div class="search-group">工单</div>':''}
      ${tickets.map(t=>`<div class="search-item" data-action="jumpTicket" data-id="${t.id}"><b>${esc(t.id)} ${esc(t.title)}</b><p>${esc(customerName(t.customerId))} · ${esc(t.status)}</p></div>`).join('')}
      ${customers.length?'<div class="search-group">客户</div>':''}
      ${customers.map(c=>`<div class="search-item" data-action="jumpCustomer" data-id="${c.id}"><b>${esc(c.name)}</b><p>${esc(c.phone)} · ${esc(c.channel)}</p></div>`).join('')}
      ${articles.length?'<div class="search-group">知识</div>':''}
      ${articles.map(k=>`<div class="search-item" data-action="jumpKb" data-id="${k.id}"><b>${esc(k.title)}</b><p>${esc(k.category)} · ${esc(k.status)}</p></div>`).join('')}`;
  }
  dd.classList.remove('hidden');
}

/* ===================== 动作处理 ===================== */
const Actions={
  logout(){ sessionStorage.removeItem(AUTH_KEY); location.hash=''; renderRoute(); },
  closeModal(){ closeModal(); },

  selectConv(el){ state.convId=el.dataset.id; state.aiSuggestion[state.convId]=null; const c=db.conversations.find(x=>x.id===state.convId); if(c&&c.unread){c.unread=0;saveDB();} refreshSlot('convList'); refreshSlot('chat'); refreshSlot('customer'); },
  selectAndOpenChat(el){ state.convId=el.dataset.id; location.hash='#/chat'; renderRoute(); },
  acceptConv(el){
    const c=db.conversations.find(x=>x.id===el.dataset.id); c.status='人工中'; c.assignee=db.profile.name; c.unread=0;
    saveDB(); addLog('接入会话',customerName(c.customerId)); renderRoute(); toast('已接入该会话');
  },
  finishConv(el){
    const c=db.conversations.find(x=>x.id===el.dataset.id); c.status='已结束'; saveDB(); addLog('结束会话',customerName(c.customerId)); renderRoute(); toast('会话已结束');
  },
  reopenConv(el){
    const c=db.conversations.find(x=>x.id===el.dataset.id); c.status='人工中'; saveDB(); renderRoute(); toast('已恢复接待该会话');
  },
  clearChatInput(){ const input=$('#chatInput'); if(input) input.value=''; },
  suggestReply(el){
    const c=db.conversations.find(x=>x.id===el.dataset.id);
    const lastCustomer=[...c.messages].reverse().find(m=>m.from==='customer');
    state.aiLoading=true; refreshSlot('chat');
    setTimeout(()=>{
      state.aiLoading=false;
      const query=lastCustomer?.text||'';
      const results=searchKnowledge(query,c.language);
      let text='';
      if(results.length){
        const top=results[0].article;
        text=`${c.language==='English'?'Hello, ':'您好，'}根据知识库《${top.title}》：\n${top.content}`;
        state.aiSuggestion[c.id]={text,sources:results};
      }else{
        text=c.language==='English'
          ? 'Sorry, I did not find a matching article. I will create a ticket and assign it to a specialist.'
          : '抱歉，当前知识库没有完全匹配的处理方案。我将为您创建工单，并由对应处理人继续跟进。';
        state.aiSuggestion[c.id]={text,sources:[]};
      }
      refreshSlot('chat');
    },420);
  },
  useSuggestion(el){ const s=state.aiSuggestion[el.dataset.id]; const input=$('#chatInput'); if(s&&input){input.value=s.text;input.focus();} },
  sendSuggestion(el){ const s=state.aiSuggestion[el.dataset.id]; if(s){ sendChatMessage(el.dataset.id,s.text); } },
  ticketFromConv(el){
    const c=db.conversations.find(x=>x.id===el.dataset.id);
    openTicketEditor(null,c.customerId,`会话转工单：${customerName(c.customerId)}的待处理问题`,c.messages[c.messages.length-1]?.text||'');
  },

  resetTicketFilter(){ state.ticketQ='';state.ticketStatus='';state.ticketPriority='';state.ticketPage=1; renderRoute(); },
  ticketPage(el){ const p=Number(el.dataset.page); if(p>0){state.ticketPage=p;refreshSlot('ticket');} },
  viewTicket(el){
    const t=db.tickets.find(x=>x.id===el.dataset.id); if(!t) return;
    detailModal(`工单详情 ${t.id}`,`
      <dl class="detail-list">
        <dt>标题</dt><dd><b>${esc(t.title)}</b></dd>
        <dt>客户</dt><dd>${esc(customerName(t.customerId))}</dd>
        <dt>类型</dt><dd>${esc(t.type)}</dd>
        <dt>优先级</dt><dd>${priorityBadge(t.priority)}</dd>
        <dt>状态</dt><dd>${ticketBadge(t.status)}</dd>
        <dt>处理人</dt><dd>${esc(t.assignee)}</dd>
        <dt>创建时间</dt><dd>${fmtDateTime(t.createdAt)}</dd>
        <dt>截止日期</dt><dd>${fmtDate(t.due)}</dd>
        <dt>问题描述</dt><dd>${multiline(t.description)}</dd>
      </dl>`, '关闭');
  },
  editTicket(el){ openTicketEditor(el.dataset.id); },
  deleteTicket: async function(el){
    const id=el.dataset.id; if(!(await confirmDialog(`确定删除工单 ${id} 吗？删除后不能恢复。`))) return;
    db.tickets=db.tickets.filter(t=>t.id!==id); saveDB(); addLog('删除工单',id); refreshSlot('ticket'); toast('工单已删除');
  },

  editKb(el){ openKbEditor(el.dataset.id); },
  viewKb(el){
    const k=db.knowledge.find(x=>x.id===el.dataset.id);
    detailModal(k.title,`<div class="toolbar" style="margin-bottom:10px">
      <span class="badge primary">${esc(k.category)}</span><span class="badge">${esc(k.language)}</span>
      <span class="badge ${k.status==='已发布'?'success':'warning'}">${esc(k.status)}</span>
      <span class="muted">浏览 ${k.views} · 更新于 ${fmtDateTime(k.updatedAt)}</span>
    </div><div style="white-space:pre-wrap;line-height:1.9">${esc(k.content)}</div>`, '关闭');
  },
  deleteKb: async function(el){
    const id=el.dataset.id; if(!(await confirmDialog('确定删除这篇知识文章吗？'))) return;
    db.knowledge=db.knowledge.filter(k=>k.id!==id); saveDB(); addLog('删除知识',id); refreshSlot('kb'); toast('知识文章已删除');
  },

  resetCustomerFilter(){ state.customerQ=''; renderRoute(); },
  editCustomer(el){ openCustomerEditor(el.dataset.id); },
  viewCustomer(el){
    const c=db.customers.find(x=>x.id===el.dataset.id);
    const convs=db.conversations.filter(x=>x.customerId===c.id);
    const tickets=db.tickets.filter(x=>x.customerId===c.id);
    detailModal(`客户详情 - ${c.name}`,`
      <dl class="detail-list">
        <dt>联系方式</dt><dd>${esc(c.phone)}</dd><dt>渠道</dt><dd>${esc(c.channel)}</dd>
        <dt>语言</dt><dd>${esc(c.language)}</dd><dt>等级</dt><dd>${esc(c.level)}</dd>
        <dt>标签</dt><dd>${c.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</dd>
        <dt>备注</dt><dd>${multiline(c.note)}</dd>
      </dl>
      <div class="section-title">会话记录（${convs.length}）</div>
      ${convs.length?convs.map(x=>`<div style="padding:6px 0;border-bottom:1px solid var(--light-border)">${statusBadge(x.status)} <span class="muted">${fmtDateTime(x.updatedAt)}</span><div>${esc(x.messages[x.messages.length-1]?.text)}</div></div>`).join(''):'<p class="muted">暂无会话</p>'}
      <div class="section-title">工单记录（${tickets.length}）</div>
      ${tickets.length?tickets.map(t=>`<div style="padding:6px 0;border-bottom:1px solid var(--light-border)">${ticketBadge(t.status)} <b>${esc(t.id)}</b> ${esc(t.title)}</div>`).join(''):'<p class="muted">暂无工单</p>'}
    `,'关闭');
  },
  deleteCustomer: async function(el){
    const id=el.dataset.id; if(!(await confirmDialog('删除客户后，历史会话和工单仍会保留客户编号。确定删除吗？'))) return;
    db.customers=db.customers.filter(c=>c.id!==id); saveDB(); addLog('删除客户',id); refreshSlot('customerTable'); toast('客户已删除');
  },

  systemTab(el){ state.systemTab=el.dataset.tab; renderRoute(); },
  editUser(el){ openUserEditor(el.dataset.id); },
  deleteUser: async function(el){
    const id=el.dataset.id; const u=db.users.find(x=>x.id===id);
    if(!(await confirmDialog(`确定删除账号 ${u.name}（${u.account}）吗？`))) return;
    db.users=db.users.filter(x=>x.id!==id); saveDB(); addLog('删除账号',u.account); refreshSlot('system'); toast('账号已删除');
  },
  copyPermissions(){
    const text=PERMISSION_MODULES.map(m=>`${m}：查看/新增/编辑/删除/导出/分配 全部允许`).join('\n');
    if(navigator.clipboard?.writeText){ navigator.clipboard.writeText(text).then(()=>toast('权限说明已复制')); }
    else{
      const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('权限说明已复制');
    }
  },
  jumpTicket(el){ const t=db.tickets.find(x=>x.id===el.dataset.id); state.ticketQ=t?.id||''; state.ticketPage=1; $('#searchDropdown').classList.add('hidden'); location.hash='#/ticket'; renderRoute(); },
  jumpCustomer(el){ const c=db.customers.find(x=>x.id===el.dataset.id); state.customerQ=c?.name||''; $('#searchDropdown').classList.add('hidden'); location.hash='#/customer'; renderRoute(); },
  jumpKb(el){ const k=db.knowledge.find(x=>x.id===el.dataset.id); state.kbQ=k?.title||''; $('#searchDropdown').classList.add('hidden'); location.hash='#/knowledge'; renderRoute(); }
};

function openTicketEditor(id,presetCustomer='',presetTitle='',presetDesc=''){
  const t=id?db.tickets.find(x=>x.id===id):null;
  const presetCustomerName=presetCustomer ? customerName(presetCustomer) : '';
  const values=t
    ? {...t, customerName:customerName(t.customerId), due:String(t.due||'').slice(0,10)}
    : {customerName:presetCustomerName,title:presetTitle,description:presetDesc,type:'退款售后',priority:'中',status:'待处理',assignee:db.profile.name,due:isoDaysOffset(3).slice(0,10)};
  formModal({
    title:id?'编辑工单':'新建工单',fields:ticketFields(),values,width:'lg',
    onSubmit(data){
      const inputName=String(data.customerName||'').trim();
      if(!inputName) throw new Error('请选择或输入客户姓名');

      let customer=db.customers.find(c=>c.name===inputName);
      if(!customer){
        const current=t ? customerById(t.customerId) : null;
        if(current){
          current.name=inputName;
          customer=current;
          addLog('修改客户姓名',customer.id);
        }else{
          customer={
            id:uid('c'),
            name:inputName,
            phone:'未填写',
            channel:'手工工单',
            language:'中文',
            level:'普通客户',
            tags:['工单新建'],
            lastContact:new Date().toISOString(),
            note:'由新建工单时自动创建，可在客户管理中补充联系方式和备注。'
          };
          db.customers.unshift(customer);
          addLog('新增客户',customer.name);
        }
      }

      data.customerId=customer.id;
      delete data.customerName;
      data.due=new Date(data.due).toISOString();
      if(t){ Object.assign(t,data); addLog('编辑工单',t.id); toast('工单已更新'); }
      else{
        data.id=`TK${new Date().getFullYear()}${pad(new Date().getMonth()+1)}${pad(new Date().getDate())}${String(db.tickets.length+1).padStart(3,'0')}`;
        data.createdAt=new Date().toISOString();
        db.tickets.unshift(data); addLog('创建工单',data.id); toast('工单已创建');
      }
      saveDB();
      if(state.route==='ticket') refreshSlot('ticket');
      if(state.route==='customer') refreshSlot('customer');
    }
  });
}
function openKbEditor(id){
  const k=id?db.knowledge.find(x=>x.id===id):null;
  formModal({
    title:id?'编辑知识文章':'新增知识文章',fields:kbFields(),width:'lg',
    values:k?{...k,tags:k.tags.join('，')}:{category:'退款售后',language:'中文',status:'草稿'},
    onSubmit(data){
      data.tags=data.tags?data.tags.split(/[,，]/).map(x=>x.trim()).filter(Boolean):[];
      data.updatedAt=new Date().toISOString();
      if(k){ Object.assign(k,data); addLog('编辑知识',k.title); toast('文章已更新'); }
      else{ data.id=uid('k');data.views=0; db.knowledge.unshift(data); addLog('新增知识',data.title); toast('文章已新增'); }
      saveDB(); refreshSlot('kb');
    }
  });
}
function openCustomerEditor(id){
  const c=id?db.customers.find(x=>x.id===id):null;
  formModal({
    title:id?'编辑客户':'新增客户',fields:customerFields(),
    values:c?{...c,tags:c.tags.join('，')}:{channel:'微信',language:'中文',level:'普通客户'},
    onSubmit(data){
      data.tags=data.tags?data.tags.split(/[,，]/).map(x=>x.trim()).filter(Boolean):[];
      data.lastContact=new Date().toISOString();
      if(c){ Object.assign(c,data); addLog('编辑客户',c.name); toast('客户资料已更新'); }
      else{ data.id=uid('c'); db.customers.unshift(data); addLog('新增客户',data.name); toast('客户已新增'); }
      saveDB(); refreshSlot('customerTable');
    }
  });
}
function openUserEditor(id){
  const u=id?db.users.find(x=>x.id===id):null;
  formModal({
    title:id?'编辑账号':'新增账号',
    fields:[
      {name:'name',label:'姓名',required:true},
      {name:'account',label:'登录账号',required:true},
      {name:'role',label:'角色',type:'select',required:true,options:['超级管理员','客服主管','客服专员']},
      {name:'dept',label:'部门',required:true},
      {name:'status',label:'状态',type:'select',required:true,options:['启用','停用']}
    ],
    values:u||{role:'超级管理员',dept:'客服中心',status:'启用'},
    onSubmit(data){
      if(u){ Object.assign(u,data); addLog('编辑账号',u.account); }
      else{ data.id=uid('u');data.createdAt=new Date().toISOString();db.users.push(data);addLog('新增账号',data.account); }
      saveDB(); refreshSlot('system'); toast('账号已保存');
    }
  });
}
function sendChatMessage(convId,text){
  const c=db.conversations.find(x=>x.id===convId);
  if(!c||!text.trim()) return;
  if(c.status==='已结束'){ toast('会话已结束，请先重新打开','warning'); return; }
  c.messages.push({id:uid('m'),from:'agent',text:text.trim(),time:new Date().toISOString()});
  c.updatedAt=new Date().toISOString();
  if(c.status==='待人工'||c.status==='机器人接待'){ c.status='人工中'; c.assignee=db.profile.name; }
  state.aiSuggestion[c.id]=null;
  saveDB(); addLog('发送会话消息',customerName(c.customerId));
  refreshSlot('convList'); refreshSlot('chat'); refreshSlot('customer');
  setTimeout(()=>{ const box=$('#messageBox'); if(box) box.scrollTop=box.scrollHeight; },0);
}

/* ===================== 事件绑定 ===================== */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');
  if(!el) return;
  const action=el.dataset.action;
  if(Actions[action]){
    e.preventDefault();
    Actions[action](el,e);
  }
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.id==='globalSearch'){ state.searchQ=el.value; renderSearchDropdown(); return; }
  if(el.dataset.filter){
    const key=el.dataset.filter;
    state[key]=el.value;
    if(key.startsWith('ticket')) state.ticketPage=1;
    if(key==='convQ') refreshSlot('convList');
    if(key==='ticketQ') refreshSlot('ticket');
    if(key==='kbQ') refreshSlot('kb');
    if(key==='customerQ') refreshSlot('customerTable');
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.filter){
    state[el.dataset.filter]=el.value;
    if(el.dataset.filter.startsWith('ticket')) state.ticketPage=1;
    if(el.dataset.filter==='convStatus'||el.dataset.filter==='convLang') refreshSlot('convList');
    if(el.dataset.filter==='ticketStatus'||el.dataset.filter==='ticketPriority') refreshSlot('ticket');
    if(el.dataset.filter==='kbCategory'||el.dataset.filter==='kbStatus') refreshSlot('kb');
  }
  if(el.dataset.action==='ticketStatus'){
    const t=db.tickets.find(x=>x.id===el.dataset.id);
    if(t){ const old=t.status; t.status=el.value; saveDB(); addLog('更新工单状态',`${t.id}：${old} → ${t.status}`); refreshSlot('ticket'); toast('工单状态已更新'); }
  }
});
document.addEventListener('submit',async e=>{
  const form=e.target;
  if(form.id==='loginForm'){
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form).entries());
    const err=$('#loginError');
    if(!data.username.trim()||!data.password.trim()){ err.textContent='请输入工号和密码'; return; }
    err.textContent='正在验证账号...';
    const loginOk=await verifyLogin(data.username.trim(),data.password);
    if(!loginOk){ err.textContent='工号或密码不正确'; return; }
    if(form.remember.checked) localStorage.setItem(REMEMBER_KEY,data.username.trim());
    else localStorage.removeItem(REMEMBER_KEY);
    err.textContent=''; sessionStorage.setItem(AUTH_KEY,'1'); location.hash='#/dashboard'; renderRoute(); toast('登录成功');
  }
  if(form.id==='chatForm'){
    e.preventDefault();
    const input=$('#chatInput');
    const c=db.conversations.find(x=>x.id===state.convId);
    if(c&&input){ sendChatMessage(c.id,input.value); }
  }
  if(form.id==='kbSearchForm'){
    e.preventDefault();
    const q=$('#kbSearchInput').value.trim();
    if(!q){ toast('请输入要查询的客户问题','warning'); return; }
    state.kbResult=searchKnowledge(q);
    refreshSlot('kbResult');
  }
  if(form.id==='profileForm'){
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form).entries());
    Object.assign(db.profile,data); saveDB(); addLog('修改个人资料',data.account); toast('资料已保存');
  }
  if(form.id==='prefsForm'){
    e.preventDefault();
    db.settings.sound=form.sound.checked;
    db.settings.autoAssign=form.autoAssign.checked;
    db.settings.aiSuggest=form.aiSuggest.checked;
    saveDB(); addLog('修改接待偏好','设置'); toast('接待设置已保存');
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') closeModal();
  if(e.key==='Enter' && e.target.id==='chatInput' && !e.shiftKey){
    e.preventDefault(); $('#chatForm')?.requestSubmit();
  }
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.top-search')) $('#searchDropdown')?.classList.add('hidden');
});
window.addEventListener('hashchange',renderRoute);
window.addEventListener('DOMContentLoaded',()=>{
  const savedAccount=localStorage.getItem(REMEMBER_KEY);
  const usernameInput=document.querySelector('#loginForm [name="username"]');
  const rememberInput=document.querySelector('#loginForm [name="remember"]');
  if(savedAccount && usernameInput){
    usernameInput.value=savedAccount;
    if(rememberInput) rememberInput.checked=true;
  }else if(rememberInput){
    rememberInput.checked=false;
  }
  if(!location.hash) location.hash='#/dashboard';
  renderRoute();
});
