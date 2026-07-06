import type { DocxImporterMode } from './web-components/docx-importer';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'docx-importer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & { mode?: DocxImporterMode },
        HTMLElement
      >;
    }
  }
}

export {};
