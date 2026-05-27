/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { specSections, SpecSection } from '../specData';
import { Search, ChevronRight, FileText, CheckCircle, Copy, Check, Download } from 'lucide-react';

export default function SpecificationView() {
  const [activeSectionId, setActiveSectionId] = useState<string>("overview");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  // Filter sections based on search query
  const filteredSections = specSections.filter(section => 
    section.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    section.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    section.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeSection = specSections.find(s => s.id === activeSectionId) || specSections[0];

  const handleCopySpec = () => {
    const fullText = specSections.map(s => `## ${s.title}\n### ${s.subtitle}\n\n${s.content}`).join("\n\n---\n\n");
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSpec = () => {
    const fullText = specSections.map(s => `## ${s.title}\n### ${s.subtitle}\n\n${s.content}`).join("\n\n---\n\n");
    const element = document.createElement("a");
    const file = new Blob([fullText], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = "Especificacao_Funcional_Luthers_Eventos.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div id="spec-view" className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Index Sidebar */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2 font-sans">
            Pesquisa de Requisitos
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Pesquise na especificação..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500 transition-colors"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          </div>
        </div>

        <nav className="space-y-1">
          {filteredSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSectionId(section.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-xs font-medium flex items-center justify-between transition-all border ${
                activeSectionId === section.id
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 font-semibold shadow-xs'
                  : 'bg-slate-900/40 hover:bg-slate-900 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <FileText className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate">{section.title}</span>
              </div>
              <ChevronRight className={`h-3 w-3 transition-transform ${activeSectionId === section.id ? 'transform translate-x-1' : ''}`} />
            </button>
          ))}
          {filteredSections.length === 0 && (
            <div className="text-center py-8 text-xs text-slate-500">
              Nenhuma secção encontrada.
            </div>
          )}
        </nav>

        {/* Action Buttons */}
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
          <div className="text-xs text-slate-400 font-sans mb-3">
            Ações de Engenharia
          </div>
          <button
            onClick={handleCopySpec}
            className="w-full bg-slate-800 hover:bg-slate-700 active:bg-slate-700 text-slate-200 text-xs py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-400 font-medium">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copiar Especificação (MD)</span>
              </>
            )}
          </button>
          <button
            onClick={handleDownloadSpec}
            className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-medium py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Descarregar Spec (.md)</span>
          </button>
        </div>
      </div>

      {/* Specification Content Reader */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 lg:p-8 shadow-sm">
          {/* Document Header */}
          <div className="border-b border-slate-800 pb-5 mb-6">
            <span className="text-xs font-mono text-amber-500 font-semibold tracking-wider uppercase">
              LUTHERS EVENTOS • ESPECIFICAÇÃO OPERACIONAL ERP & CRM
            </span>
            <h1 className="text-2xl lg:text-3xl font-sans font-bold text-slate-100 tracking-tight mt-1">
              {activeSection.title}
            </h1>
            <p className="text-sm text-slate-400 italic mt-1 font-sans">
              {activeSection.subtitle}
            </p>
          </div>

          {/* Document Body */}
          <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed font-sans space-y-4">
            {activeSection.content.split('\n\n').map((paragraph, index) => {
              // Custom markdown rendering inside local spec data for simple visual layouts
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={index} className="text-base font-bold text-slate-200 mt-6 mb-2 tracking-tight">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              if (paragraph.startsWith('*   **')) {
                // List parsing
                const items = paragraph.split('\n');
                return (
                  <ul key={index} className="list-disc pl-5 space-y-1.5 text-slate-300 text-xs my-3">
                    {items.map((it, i) => {
                      const cleanItem = it.replace(/^\*\s+/, '');
                      // basic strong text highlight
                      const matches = cleanItem.match(/\*\*(.*?)\*\*(.*)/);
                      if (matches) {
                        return (
                          <li key={i}>
                            <strong className="text-slate-100">{matches[1]}</strong>
                            {matches[2]}
                          </li>
                        );
                      }
                      return <li key={i}>{cleanItem}</li>;
                    })}
                  </ul>
                );
              }
              if (paragraph.startsWith('1.  **') || paragraph.startsWith('2.  **')) {
                // Numbered list parsing
                const items = paragraph.split('\n');
                return (
                  <ol key={index} className="list-decimal pl-5 space-y-2 text-slate-300 text-xs my-3">
                    {items.map((it, i) => {
                      const cleanItem = it.replace(/^\d+\.\s+/, '');
                      const matches = cleanItem.match(/\*\*(.*?)\*\*(.*)/);
                      if (matches) {
                        return (
                          <li key={i}>
                            <strong className="text-slate-100">{matches[1]}</strong>
                            {matches[2]}
                          </li>
                        );
                      }
                      return <li key={i}>{cleanItem}</li>;
                    })}
                  </ol>
                );
              }
              if (paragraph.startsWith('```text') || paragraph.startsWith('```')) {
                // Code blocks / Diagrams
                const lines = paragraph.split('\n').filter(l => !l.startsWith('```'));
                return (
                  <pre key={index} className="bg-slate-950 border border-slate-800 p-4 rounded-lg font-mono text-xs text-amber-500 overflow-x-auto whitespace-pre my-4 leading-normal">
                    {lines.join('\n')}
                  </pre>
                );
              }
              if (paragraph.startsWith('|')) {
                // Table parsing
                const rows = paragraph.split('\n');
                return (
                  <div key={index} className="overflow-x-auto my-4 border border-slate-800 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs text-slate-300">
                      <thead>
                        <tr className="bg-slate-950 text-slate-200 border-b border-slate-800">
                          <th className="p-3 font-semibold">Tabela</th>
                          <th className="p-3 font-semibold">Campos Principais</th>
                          <th className="p-3 font-semibold">Tipo</th>
                          <th className="p-3 font-semibold">Chaves & Relacionamento</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {rows.filter(r => !r.includes('| :---') && !r.includes('| Tabela')).map((row, rIdx) => {
                          const cols = row.split('|').map(c => c.trim()).filter(Boolean);
                          if (cols.length < 4) return null;
                          return (
                            <tr key={rIdx} className="hover:bg-slate-900/40 transition-colors">
                              <td className="p-3 font-medium text-slate-100 whitespace-nowrap align-top">{cols[0].replace(/\*\*/g, '')}</td>
                              <td className="p-3 font-mono text-slate-300 text-3xs align-top" dangerouslySetInnerHTML={{ __html: cols[1].replace(/<br>/g, '<br/>') }}></td>
                              <td className="p-3 text-slate-400 text-3xs align-top " dangerouslySetInnerHTML={{ __html: cols[2].replace(/<br>/g, '<br/>') }}></td>
                              <td className="p-3 text-slate-400 text-3xs align-top" dangerouslySetInnerHTML={{ __html: cols[3].replace(/<br>/g, '<br/>') }}></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              }

              return (
                <p key={index} className="text-slate-300 text-xs md:text-sm leading-relaxed mb-4">
                  {paragraph}
                </p>
              );
            })}
          </div>

          {/* Quick Sign-off Badge */}
          <div className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-4 mt-8 flex items-start space-x-3 text-xs text-amber-400/90 font-sans">
            <CheckCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Validação Governamental & Conformidade:</strong> Esta especificação técnica está totalmente alinhada com as leis nacionais da República de Angola, nomeadamente a Lei n.º 22/11 de Proteção de Dados, garantindo as melhores práticas no tratamento de dados para a empresa Luthers Eventos.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
