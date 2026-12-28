const input=document.querySelector('#file'),result=document.querySelector('#result'),save=document.querySelector('#save')
const encode=(canvas,type,q)=>new Promise((res,rej)=>canvas.toBlob(blob=>blob?.type===type?res(blob):rej(Error('Format unavailable')),type,q))
async function convert(file){
 const canvas=document.createElement('canvas')
 if(file.type.startsWith('image/')){
 const img=await createImageBitmap(file),scale=Math.min(1,2048/Math.max(img.width,img.height))
 canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale)
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 return encode(canvas,'image/webp',.86)
 }
 if(file.type!=='application/pdf')throw Error('Use a browser-supported photo or PDF.')
 const pdf=await import('pdfjs-dist'),{PDFDocument}=await import('pdf-lib')
 pdf.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
 const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});const source=await task.promise
 try{
 if(source.numPages>30)throw Error('Split PDFs longer than 30 pages.')
 const out=await PDFDocument.create()
 for(let i=1;i<=source.numPages;i++){
 result.textContent='Page '+i+' of '+source.numPages
 const page=await source.getPage(i),view=page.getViewport({scale:1}),viewport=page.getViewport({scale:2200/Math.max(view.width,view.height)})
 canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
 await page.render({canvas,viewport}).promise
 const photo=await out.embedJpg(await (await encode(canvas,'image/jpeg',.84)).arrayBuffer())
 out.addPage([view.width,view.height]).drawImage(photo,{width:view.width,height:view.height});page.cleanup()
 }
 return new Blob([await out.save()],{type:'application/pdf'})
 }finally{await task.destroy()}
}
input.onchange=async()=>{
 const file=input.files[0];if(!file)return
 save.hidden=true;URL.revokeObjectURL(save.href);input.disabled=true;result.textContent='Preparing…'
 try{
 if(file.size>32*1024*1024)throw Error('Maximum input size is 32 MiB.')
 const out=await convert(file)
 save.download='fitatlas.'+(out.type==='image/webp'?'webp':'pdf');save.href=URL.createObjectURL(out);save.hidden=false
 result.textContent=Math.ceil(file.size/1024)+' → '+Math.ceil(out.size/1024)+' KiB. '+(file.size<=out.size?'Original is smaller. ':'')+'Check small text before use.'
 }catch(e){result.textContent='Cannot prepare file. '+e.message}finally{input.disabled=false}
}
