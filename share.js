export function bindScoreCopy(root,level,name,stars){
  const text='Alhamdulillah! Saya baru menamatkan Benteng Cahaya Level '+level+' (Surah '+name+') dengan '+stars+' Bintang ⭐';
  const copy=root.querySelector('#copyScore'),status=root.querySelector('#copyStatus');
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(text);
      status.textContent='Skor disalin.';
    }catch{
      let field=root.querySelector('textarea');
      if(!field){field=document.createElement('textarea');field.readOnly=true;field.ariaLabel='Ringkasan skor';field.value=text;root.append(field)}
      field.focus();field.select();field.setSelectionRange(0,text.length);
      let copied=false;try{copied=document.execCommand('copy')}catch{}
      if(copied){field.remove();copy.focus();status.textContent='Skor disalin.'}
      else status.textContent='Pilih dan salin ringkasan di bawah.';
    }
  };
}
