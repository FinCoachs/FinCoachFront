import { type ExportFormat, exportName } from '../utils/exportData';

/** Imprime la page dans un cadre invisible : le navigateur propose « Enregistrer au format PDF ». */
const print = (html: string) =>
  new Promise<void>((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.onload = () => {
      const page = frame.contentWindow;
      if (!page) return reject(new Error('Impression impossible'));
      page.onafterprint = () => frame.remove();
      page.print();
      resolve();
    };
    frame.srcdoc = html;
    document.body.append(frame);
  });

/**
 * Version web ; voir exportFile.native.ts pour le téléphone.
 * `content` : le texte du CSV, ou la page HTML à mettre en PDF.
 * Vrai si le fichier est déjà dans les téléchargements.
 */
export const exportFile = async (format: ExportFormat, content: string) => {
  if (format === 'pdf') {
    await print(content);
    return false;
  }
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = exportName(format);
  link.click();
  URL.revokeObjectURL(url);
  return true;
};

/** Rien ne reste dans l'application web. */
export const clearExports = () => {};
