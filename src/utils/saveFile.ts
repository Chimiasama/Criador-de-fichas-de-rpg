import { Capacitor, registerPlugin } from '@capacitor/core';

const SheetFiles = registerPlugin<{
  saveFile(options: { name: string; data: string }): Promise<void>;
  printSheet(): Promise<void>;
}>('SheetFiles');

export function printSheet(): void {
  if (Capacitor.getPlatform() === 'android') {
    void SheetFiles.printSheet().catch(() => window.alert('Não foi possível abrir a impressão.'));
  } else {
    window.print();
  }
}

export function saveFile(blob: Blob, name: string): void {
  if (Capacitor.getPlatform() === 'android') {
    const reader = new FileReader();
    reader.onerror = () => window.alert('Não foi possível ler o arquivo para exportar.');
    reader.onload = () => {
      const data = String(reader.result).split(',', 2)[1];
      void SheetFiles.saveFile({ name, data }).catch(() => window.alert('Não foi possível exportar o arquivo.'));
    };
    reader.readAsDataURL(blob);
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
