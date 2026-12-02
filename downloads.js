// Menu "Unduh Semua Surat": mengunduh tilawah seluruh surat sekaligus + daftar status per surat.
import {stages} from './stages.js';
import {offlineState,onOfflineChange,refreshSaved,downloadAll,cancelDownloadAll,bulkRunning} from './offline.js';

const $=s=>document.querySelector(s);
const label={idle:'Belum diunduh',saving:'Mengunduh…',saved:'✓ Tersimpan',error:'Gagal · belum lengkap'};

export function bindDownloadAll(notify){
  const dialog=$('#downloadDialog'),list=$('#downloadList'),rows=new Map();
  for(const s of stages){
    const li=document.createElement('li'),name=document.createElement('span'),stat=document.createElement('span');
    name.textContent=String(s.rank).padStart(2,'0')+' · '+s.name;
    li.append(name,stat);list.append(li);rows.set(s.rank,{li,stat});
  }
  function paint(){
    let saved=0,done=0,total=0,failed=0;
    for(const s of stages){
      const e=offlineState(s.rank),row=rows.get(s.rank);
      total+=e.count;done+=e.status==='saved'?e.count:e.done;
      if(e.status==='saved')saved++;if(e.status==='error')failed++;
      row.li.dataset.status=e.status;
      row.stat.textContent=e.status==='saving'?e.done+'/'+e.count+' ayat':label[e.status];
    }
    const running=bulkRunning(),all=saved===stages.length,pct=Math.round(done/total*100);
    $('#downloadCount').textContent=saved+' / '+stages.length+' surat tersimpan';
    $('#downloadDetail').textContent=all?'Semua tilawah siap dimainkan offline.':running?'Mengunduh… '+pct+'%':failed?failed+' surat belum lengkap — ketuk Coba lagi.':'';
    $('#downloadMeter i').style.width=pct+'%';
    $('#downloadMeter').setAttribute('aria-valuenow',String(pct));
    const start=$('#downloadStart');
    start.hidden=all;start.disabled=running;
    start.textContent=running?'Mengunduh…':failed?'Coba lagi':saved?'Lanjutkan Unduhan':'Unduh Semua';
    $('#downloadCancel').hidden=!running;
    const menu=$('#downloadAll');
    menu.dataset.state=all?'done':running?'busy':'idle';
    $('#downloadAllText').textContent=all?'✓ Semua Surat Tersimpan':running?'Mengunduh '+pct+'%…':saved?'Unduh Semua Surat · '+saved+'/'+stages.length:'Unduh Semua Surat';
    $('#downloadAllBar i').style.width=pct+'%';
  }
  onOfflineChange(paint);
  $('#downloadAll').onclick=()=>{paint();dialog.showModal();refreshSaved()};
  $('#downloadCancel').onclick=cancelDownloadAll;
  $('#downloadStart').onclick=async()=>{
    const r=await downloadAll();
    notify(r.cancelled?'Unduhan dihentikan. Surat yang sudah selesai tetap tersimpan.':r.failed?r.failed+' surat belum selesai. Periksa koneksi lalu coba lagi.':'Semua tilawah tersimpan di perangkat.');
  };
  paint();refreshSaved();
}
