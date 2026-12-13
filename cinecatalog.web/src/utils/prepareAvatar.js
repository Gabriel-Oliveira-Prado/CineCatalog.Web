

// O arquivo original é lido apenas no navegador; a API recebe pixels sem metadados.
export async function readPhoto(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Escolha uma foto JPG, PNG ou WebP.');
  if(!file.size || file.size>5*1024*1024) throw new Error('Escolha uma foto de até 5 MB.');
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode().catch(()=>{throw new Error('Não foi possível abrir essa imagem.');});
    return image;
  } finally { URL.revokeObjectURL(url); }
}

export function encodePhoto(canvas) {
  const {data}=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
  let pixels='';
  for(let i=0;i<data.length;i+=4) pixels+=String.fromCharCode(data[i],data[i+1],data[i+2]);
  return btoa(pixels);
}

export async function prepareAvatar(file,{width=192,height=192}={}) {
    const image=await readPhoto(file);
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx) throw new Error('Não foi possível preparar a foto neste navegador.');
    ctx.fillStyle='#141923';ctx.fillRect(0,0,width,height);
    const scale=Math.min(image.naturalWidth/width,image.naturalHeight/height),w=width*scale,h=height*scale;
    ctx.drawImage(image,(image.naturalWidth-w)/2,(image.naturalHeight-h)/2,w,h,0,0,width,height);
    return {preview:canvas.toDataURL('image/png'),rgb:encodePhoto(canvas)};
}
