import { convertDocxToHtml } from './docxToHtml';
import type { DocxImporterMode } from './types';

const COMPONENT_STYLES = `
:host {
  display: block;
  font-family: var(--font-sans, system-ui, sans-serif);
  color: var(--color-text, #1a2b3c);
}

.dropzone {
  border: 2px dashed var(--color-border, #d8e4ee);
  border-radius: var(--radius-md, 12px);
  padding: 2rem 1.5rem;
  text-align: center;
  background: var(--color-surface, #f4f8fb);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.dropzone--active {
  border-color: var(--color-primary, #1e5a8a);
  background: color-mix(in srgb, var(--color-primary, #1e5a8a) 8%, var(--color-surface, #f4f8fb));
}

.dropzone__title {
  margin: 0 0 0.5rem;
  font-size: 1.1rem;
}

.dropzone__hint {
  margin: 0 0 1rem;
  color: var(--color-text-muted, #5a6b7c);
  font-size: 0.95rem;
}

.file-input {
  display: none;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.65rem 1.1rem;
  border-radius: 999px;
  border: 1px solid transparent;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  background: var(--color-primary, #1e5a8a);
  color: var(--color-background, #ffffff);
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn--ghost {
  background: transparent;
  color: var(--color-primary, #1e5a8a);
  border-color: var(--color-border, #d8e4ee);
}

.status {
  margin: 1rem 0 0;
  color: var(--color-text-muted, #5a6b7c);
  font-size: 0.9rem;
}

.status--error {
  color: var(--color-error, #b42318);
}

.preview {
  margin-top: 1.5rem;
  padding: 1.25rem;
  border: 1px solid var(--color-border, #d8e4ee);
  border-radius: var(--radius-lg, 20px);
  background: var(--color-background, #ffffff);
}

.preview__title {
  margin: 0 0 1rem;
  font-size: 1rem;
  color: var(--color-text-muted, #5a6b7c);
}

.preview__content :is(h1, h2, h3, h4) {
  color: var(--color-primary, #1e5a8a);
  line-height: 1.25;
}

.preview__content :is(h1, h2, h3, h4, p, ul, ol) {
  margin: 0 0 0.85rem;
}

.preview__content .docx-toc {
  margin-bottom: 1.5rem;
  padding: 1rem 1.25rem;
  border-radius: var(--radius-md, 12px);
  background: var(--color-surface, #f4f8fb);
}

.preview__content .docx-toc__title {
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

.preview__content .docx-toc__list {
  margin: 0;
  padding-left: 1.25rem;
}

.preview__content .docx-toc__item--level-2 {
  margin-left: 0.75rem;
}

.preview__content .docx-toc__item--level-3 {
  margin-left: 1.5rem;
}

.preview__content .docx-toc__item--level-4 {
  margin-left: 2.25rem;
}
`;

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export class DocxImporter extends HTMLElement {
  static readonly tagName = 'docx-importer';

  private readonly shadow: ShadowRoot;
  private dropzone: HTMLElement | null = null;
  private fileInput: HTMLInputElement | null = null;
  private statusEl: HTMLElement | null = null;
  private previewEl: HTMLElement | null = null;
  private convertButton: HTMLButtonElement | null = null;
  private selectedFile: File | null = null;
  private isProcessing = false;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
  }

  static get observedAttributes(): string[] {
    return ['mode'];
  }

  get mode(): DocxImporterMode {
    const value = this.getAttribute('mode');
    return value === 'output-only' ? 'output-only' : 'preview';
  }

  set mode(value: DocxImporterMode) {
    this.setAttribute('mode', value);
  }

  connectedCallback(): void {
    this.render();
    this.bindEvents();
  }

  attributeChangedCallback(): void {
    this.updatePreviewVisibility();
  }

  private render(): void {
    this.shadow.innerHTML = `
      <style>${COMPONENT_STYLES}</style>
      <div class="dropzone" part="dropzone">
        <p class="dropzone__title">Importar documento Word</p>
        <p class="dropzone__hint">Arrastra un archivo .docx con títulos y subtítulos o selecciónalo manualmente.</p>
        <div class="actions">
          <button type="button" class="btn" data-action="pick">Seleccionar .docx</button>
          <button type="button" class="btn btn--ghost" data-action="convert" disabled>Convertir a HTML</button>
        </div>
        <input class="file-input" type="file" accept=".docx,${DOCX_MIME}" />
        <p class="status" data-role="status">Ningún archivo seleccionado.</p>
      </div>
      <section class="preview" data-role="preview" hidden>
        <h3 class="preview__title">Vista previa HTML</h3>
        <div class="preview__content" data-role="preview-content"></div>
      </section>
    `;

    this.dropzone = this.shadow.querySelector('.dropzone');
    this.fileInput = this.shadow.querySelector('.file-input');
    this.statusEl = this.shadow.querySelector('[data-role="status"]');
    this.previewEl = this.shadow.querySelector('[data-role="preview"]');
    this.convertButton = this.shadow.querySelector('[data-action="convert"]');
  }

  private bindEvents(): void {
    const pickButton = this.shadow.querySelector('[data-action="pick"]');

    pickButton?.addEventListener('click', () => this.fileInput?.click());
    this.convertButton?.addEventListener('click', () => {
      void this.processSelectedFile();
    });

    this.fileInput?.addEventListener('change', () => {
      const file = this.fileInput?.files?.[0] ?? null;
      void this.handleFile(file);
    });

    this.dropzone?.addEventListener('dragover', (event) => {
      event.preventDefault();
      this.dropzone?.classList.add('dropzone--active');
    });

    this.dropzone?.addEventListener('dragleave', () => {
      this.dropzone?.classList.remove('dropzone--active');
    });

    this.dropzone?.addEventListener('drop', (event) => {
      event.preventDefault();
      this.dropzone?.classList.remove('dropzone--active');
      const file = event.dataTransfer?.files?.[0] ?? null;
      void this.handleFile(file);
    });
  }

  private async handleFile(file: File | null): Promise<void> {
    if (!file) {
      this.selectedFile = null;
      this.setStatus('Ningún archivo seleccionado.');
      this.convertButton?.toggleAttribute('disabled', true);
      return;
    }

    if (!this.isDocxFile(file)) {
      this.selectedFile = null;
      this.setStatus('Solo se admiten archivos .docx.', true);
      this.convertButton?.toggleAttribute('disabled', true);
      this.dispatchError('Solo se admiten archivos .docx.');
      return;
    }

    this.selectedFile = file;
    this.setStatus(`Archivo listo: ${file.name}`);
    this.convertButton?.toggleAttribute('disabled', false);

    if (this.mode === 'preview') {
      await this.processSelectedFile();
    }
  }

  private async processSelectedFile(): Promise<void> {
    if (!this.selectedFile || this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    this.convertButton?.toggleAttribute('disabled', true);
    this.setStatus('Convirtiendo documento...');

    try {
      const buffer = await this.selectedFile.arrayBuffer();
      const result = await convertDocxToHtml(buffer);

      if (this.mode === 'preview') {
        const previewContent = this.shadow.querySelector('[data-role="preview-content"]');
        if (previewContent) {
          previewContent.innerHTML = result.html;
        }
        this.previewEl?.removeAttribute('hidden');
      }

      this.setStatus(
        result.warnings.length
          ? `Conversión completada con ${result.warnings.length} aviso(s).`
          : 'Conversión completada.',
      );

      this.dispatchEvent(
        new CustomEvent('docx-converted', {
          detail: {
            ...result,
            fileName: this.selectedFile.name,
          },
          bubbles: true,
          composed: true,
        }),
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo convertir el documento.';
      this.setStatus(message, true);
      this.dispatchError(message);
    } finally {
      this.isProcessing = false;
      this.convertButton?.toggleAttribute('disabled', !this.selectedFile);
    }
  }

  private isDocxFile(file: File): boolean {
    const lowerName = file.name.toLowerCase();
    return lowerName.endsWith('.docx') || file.type === DOCX_MIME;
  }

  private setStatus(message: string, isError = false): void {
    if (!this.statusEl) {
      return;
    }

    this.statusEl.textContent = message;
    this.statusEl.classList.toggle('status--error', isError);
  }

  private updatePreviewVisibility(): void {
    if (this.mode === 'output-only') {
      this.previewEl?.setAttribute('hidden', '');
    }
  }

  private dispatchError(message: string): void {
    this.dispatchEvent(
      new CustomEvent('docx-error', {
        detail: { message },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

export function registerDocxImporter(tagName = DocxImporter.tagName): void {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, DocxImporter);
  }
}
