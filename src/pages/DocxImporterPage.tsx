import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { registerDocxImporter } from '../web-components/docx-importer';
import type { DocxConvertedEventDetail } from '../web-components/docx-importer';

registerDocxImporter();

export function DocxImporterPage() {
  const outputRef = useRef<HTMLTextAreaElement>(null);
  const [lastFileName, setLastFileName] = useState<string | null>(null);
  const [warningCount, setWarningCount] = useState(0);

  useEffect(() => {
    const importer = document.querySelector('docx-importer');
    if (!importer) {
      return;
    }

    const handleConverted = (event: Event) => {
      const detail = (event as CustomEvent<DocxConvertedEventDetail>).detail;
      setLastFileName(detail.fileName);
      setWarningCount(detail.warnings.length);

      if (outputRef.current) {
        outputRef.current.value = detail.html;
      }
    };

    importer.addEventListener('docx-converted', handleConverted);
    return () => importer.removeEventListener('docx-converted', handleConverted);
  }, []);

  return (
    <div className="page">
      <Header />
      <main className="docx-tool">
        <div className="docx-tool__intro">
          <p className="docx-tool__eyebrow">Herramienta independiente</p>
          <h1 className="docx-tool__title">Importador Word → HTML</h1>
          <p className="docx-tool__description">
            WebComponent reutilizable que transforma documentos .docx con títulos y
            subtítulos en HTML limpio, incluyendo una tabla de contenidos generada
            automáticamente.
          </p>
          <p className="docx-tool__back">
            <Link to="/">← Volver al inicio</Link>
          </p>
        </div>

        <docx-importer mode="preview" />

        <section className="docx-tool__output">
          <div className="docx-tool__output-header">
            <h2 className="docx-tool__section-title">HTML generado</h2>
            {lastFileName ? (
              <p className="docx-tool__meta">
                Último archivo: <strong>{lastFileName}</strong>
                {warningCount > 0 ? ` · ${warningCount} aviso(s)` : ''}
              </p>
            ) : (
              <p className="docx-tool__meta">Importa un .docx para ver el resultado.</p>
            )}
          </div>
          <textarea
            ref={outputRef}
            className="docx-tool__textarea"
            readOnly
            rows={16}
            placeholder="El HTML convertido aparecerá aquí..."
          />
        </section>
      </main>
    </div>
  );
}
