export function readImage(file: File): Promise<{ dataUrl: string; imageWidth: number; imageHeight: number }> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|webp|gif|avif|bmp)$/i.test(file.type)) {
      reject(new Error('Escolha um arquivo PNG, JPEG, WebP, GIF, AVIF ou BMP.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const image = new Image();
      image.onerror = () => reject(new Error('Não foi possível abrir a imagem.'));
      image.onload = () => resolve({
        dataUrl,
        imageWidth: image.naturalWidth,
        imageHeight: image.naturalHeight,
      });
      image.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
