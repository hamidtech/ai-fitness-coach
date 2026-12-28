const encode = (canvas, type, q) =>
  new Promise((res, rej) =>
    canvas.toBlob(
      (blob) =>
        blob?.type === type ? res(blob) : rej(Error('Format unavailable')),
      type,
      q,
    ),
  )
export async function convert(file, result) {
  const canvas = document.createElement('canvas')
  if (file.type.startsWith('image/')) {
    const img = await createImageBitmap(file),
      scale = Math.min(1, 2048 / Math.max(img.width, img.height))
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    img.close()
    return encode(canvas, 'image/webp', 0.86)
  }
  if (file.type !== 'application/pdf')
    throw Error('Use a browser-supported photo or PDF.')
  const pdf = await import('pdfjs-dist'),
    { PDFDocument } = await import('pdf-lib')
  pdf.GlobalWorkerOptions.workerSrc = (
    await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ).default
  const task = pdf.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
  })
  const source = await task.promise
  try {
    if (source.numPages > 30) throw Error('Split PDFs longer than 30 pages.')
    const out = await PDFDocument.create()
    for (let i = 1; i <= source.numPages; i++) {
      result.textContent = 'Page ' + i + ' of ' + source.numPages
      const page = await source.getPage(i),
        view = page.getViewport({ scale: 1 }),
        viewport = page.getViewport({
          scale: 2200 / Math.max(view.width, view.height),
        })
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      await page.render({ canvas, viewport }).promise
      const photo = await out.embedJpg(
        await (await encode(canvas, 'image/jpeg', 0.84)).arrayBuffer(),
      )
      out
        .addPage([view.width, view.height])
        .drawImage(photo, { width: view.width, height: view.height })
      page.cleanup()
    }
    return new Blob([await out.save()], { type: 'application/pdf' })
  } finally {
    await task.destroy()
  }
}
