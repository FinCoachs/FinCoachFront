import { Directory, File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { type ExportFormat, exportName } from '../utils/exportData';
import { logError } from './logger';

const SHARING = {
  csv: { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' },
  pdf: { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' },
};

const exportsFolder = () => new Directory(Paths.cache, 'exports');

/** Efface le dernier fichier préparé : il contient toutes les données de la personne. */
export const clearExports = () => {
  try {
    const folder = exportsFolder();
    if (folder.exists) folder.delete();
  } catch (e) {
    logError('export', e);
  }
};

/**
 * Prépare le fichier puis ouvre le partage du téléphone, où la personne choisit
 * de l'enregistrer ou de l'envoyer. On ne sait pas ce qu'elle a choisi : renvoie faux.
 */
export const exportFile = async (format: ExportFormat, content: string) => {
  clearExports();
  const folder = exportsFolder();
  folder.create();
  const file = new File(folder, exportName(format));
  if (format === 'csv') {
    file.write(content);
  } else {
    const { uri } = await printToFileAsync({ html: content });
    await new File(uri).move(file);
  }
  await shareAsync(file.uri, { ...SHARING[format], dialogTitle: 'Exporter mes données' });
  return false;
};
