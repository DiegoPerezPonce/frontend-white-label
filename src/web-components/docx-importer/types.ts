export interface DocxConversionResult {
  html: string;
  tocHtml: string;
  warnings: string[];
}

export interface DocxConvertedEventDetail extends DocxConversionResult {
  fileName: string;
}

export type DocxImporterMode = 'preview' | 'output-only';

declare global {
  interface HTMLElementTagNameMap {
    'docx-importer': DocxImporterElement;
  }

  interface HTMLElementEventMap {
    'docx-converted': CustomEvent<DocxConvertedEventDetail>;
    'docx-error': CustomEvent<{ message: string }>;
  }
}

export interface DocxImporterElement extends HTMLElement {
  mode: DocxImporterMode;
}
