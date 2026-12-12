const size=192;

// Decodifica no navegador, recorta o centro e envia só os pixels da miniatura, sem EXIF.
export async function prepareAvatar(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Escolha uma foto JPG, PNG ou WebP.');
  if(!file.size || file.size>5*1024*1024) throw new Error('Escolha uma foto de até 5 MB.');
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode().catch(()=>{throw new Error('Não foi possível abrir essa imagem.');});
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx) throw new Error('Não foi possível preparar a foto neste navegador.');
    ctx.fillStyle='#141923';ctx.fillRect(0,0,size,size);
    const side=Math.min(image.naturalWidth,image.naturalHeight);
    ctx.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,size,size);
    const {data}=ctx.getImageData(0,0,size,size);
    let pixels='';
    for(let i=0;i<data.length;i+=4) pixels+=String.fromCharCode(data[i],data[i+1],data[i+2]);
    return {preview:canvas.toDataURL('image/png'),rgb:btoa(pixels)};
  } finally { URL.revokeObjectURL(url); }
}
