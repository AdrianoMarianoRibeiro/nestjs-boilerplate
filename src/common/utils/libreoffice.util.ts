import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs';

const execAsync = promisify(exec);

export async function convertWithLibreOffice(
  inputFile: string,
  outputFormat: 'pdf' | 'docx',
): Promise<string> {
  const outputDir = path.dirname(inputFile);
  const command = `libreoffice --headless --convert-to ${outputFormat} --outdir ${outputDir} "${inputFile}"`;

  await execAsync(command);

  const baseName = path.basename(inputFile, path.extname(inputFile));
  const outputFile = path.join(outputDir, `${baseName}.${outputFormat}`);

  if (!fs.existsSync(outputFile)) {
    throw new Error(`Conversão falhou: ${outputFile} não foi criado.`);
  }

  return outputFile;
}
