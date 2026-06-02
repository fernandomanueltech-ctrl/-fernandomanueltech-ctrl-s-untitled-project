/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Payment, Client } from '../types';
import { X, Printer, ShieldCheck, Mail, Phone, Calendar, CreditCard, ChevronRight, Hash, Award } from 'lucide-react';

interface InvoicePrintModalProps {
  payment: Payment;
  clients: Client[];
  onClose: () => void;
}

export default function InvoicePrintModal({ payment, clients, onClose }: InvoicePrintModalProps) {
  const clientObj = clients.find(c => c.id === payment.clientId);
  
  // Tax setting in Angola: 14% (normal), 7% (simplified regime), 0% (exempt)
  const [taxRegime, setTaxRegime] = useState<'14' | '7' | 'exempt'>('exempt');
  
  const amount = payment.amount;
  
  // Calculations based on the regime
  let serviceBase = amount;
  let taxAmount = 0;
  let finalTotal = amount;

  if (taxRegime === '14') {
    // Treat the payment.amount as total index, calculating base and 14% IVA
    serviceBase = amount / 1.14;
    taxAmount = amount - serviceBase;
  } else if (taxRegime === '7') {
    serviceBase = amount / 1.07;
    taxAmount = amount - serviceBase;
  } else {
    serviceBase = amount;
    taxAmount = 0;
    finalTotal = amount;
  }

  const formattedCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const handlePrint = () => {
    window.print();
  };

  // Document reference prefix and type
  const isPaid = payment.status === 'Pago';
  const docType = isPaid ? 'FATURA-RECIBO' : 'FATURA PRÓ-FORMA';
  const docCode = isPaid ? 'FR' : 'FP';
  const docNumber = `${docCode} LUTH-${new Date(payment.dueDate).getFullYear()}/${payment.id.toUpperCase().substring(0, 6)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs select-none print:bg-white print:p-0 print:static print:overflow-visible print:block">
      {/* Container Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full flex flex-col max-h-[90vh] overflow-hidden shadow-2xl transition-all print:border-none print:shadow-none print:bg-white print:text-black print:max-h-none print:static print:w-full print:block">
        
        {/* Custom control panel - Head (HIDDEN WHEN PRINTING) */}
        <div className="p-4 bg-slate-950/70 border-b border-slate-800 flex flex-wrap gap-4 items-center justify-between print:hidden">
          <div className="flex items-center space-x-2.5">
            <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500">
              <Printer className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">Centro de Faturação</h3>
              <p className="text-[10px] text-slate-400">Gerar PDF oficial e configurar enquadramento fiscal (AGT)</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Tax Regime Selector */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 space-x-1">
              <span className="text-[9px] font-mono text-slate-400 px-2 uppercase font-semibold">Tributação:</span>
              <button
                onClick={() => setTaxRegime('exempt')}
                className={`text-[10px] font-semibold px-2 py-1 rounded transition-colors cursor-pointer ${
                  taxRegime === 'exempt'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
                title="Isento nos termos do Artigo 12.º do CIVA"
              >
                Isenção (Exempt)
              </button>
              <button
                onClick={() => setTaxRegime('14')}
                className={`text-[10px] font-semibold px-2 py-1 rounded transition-colors cursor-pointer ${
                  taxRegime === '14'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
                title="Taxa standard IVA de 14% em Angola"
              >
                14% IVA
              </button>
              <button
                onClick={() => setTaxRegime('7')}
                className={`text-[10px] font-semibold px-2 py-1 rounded transition-colors cursor-pointer ${
                  taxRegime === '7'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
                title="Regime simplificado AGT (7%)"
              >
                7% IVA
              </button>
            </div>

            {/* Print Trigger Button */}
            <button
              onClick={handlePrint}
              className="bg-amber-500 hover:bg-amber-600 font-extrabold text-slate-950 text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm hover:shadow-md"
              id="confirm-print-invoice"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir Fatura</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title="Fechar janela"
              id="close-print-invoice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Outer content container allowing internal scroll */}
        <div id="invoice-printable-area" className="flex-1 overflow-y-auto p-8 sm:p-10 bg-slate-950 text-slate-300 print:text-black print:bg-white print:overflow-visible print:p-0 print:block">
          
          {/* Custom style injection purely for browser print layouts to ensure everything else hides perfectly */}
          <style dangerouslySetInnerHTML={{__html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #invoice-printable-area, #invoice-printable-area * {
                visibility: visible !important;
              }
              #invoice-printable-area {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background-color: white !important;
                color: black !important;
                padding: 0 !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
              }
              /* Force dark font for crisp printing */
              .print-text-dark {
                color: #000000 !important;
              }
              .print-border-dark {
                border-color: #cdcdcd !important;
              }
              .print-bg-gray {
                background-color: #f3f4f6 !important;
              }
            }
          `}} />

          {/* MAIN INVOICE RECONCILIATION SHEET */}
          <div className="max-w-3xl mx-auto space-y-8 select-text">
            
            {/* INVOICE HEADER SECTION */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-850 pb-6 print-border-dark">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                  <span className="text-sm font-black tracking-widest text-slate-100 uppercase font-mono print-text-dark">LUTHERS EVENTOS</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  Luthers Eventos, Limitada — Fardas e Festividades<br />
                  Sede Comercial: Via AL8, Talatona, Luanda<br />
                  NIF Corporativo: <span className="font-semibold font-mono print-text-dark text-slate-305">5402390141</span><br />
                  Email: faturamento@lutherseventos.ao | Contato: +244 923 000 000
                </p>
              </div>

              <div className="text-right mt-4 md:mt-0 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-500 font-mono font-bold uppercase print-text-dark print:border print-border-dark">
                  {docType}
                </span>
                <h2 className="text-xs font-bold text-slate-100 font-mono tracking-wider print-text-dark mt-1">
                  {docNumber}
                </h2>
                <p className="text-[9px] text-slate-400 font-mono">
                  Data: {isPaid ? (payment.paymentDate || new Date().toISOString().split('T')[0]) : new Date().toISOString().split('T')[0]}
                </p>
              </div>
            </div>

            {/* ADQUIRENTE & METADATA SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-slate-900/50 border border-slate-850 print-bg-gray print-text-dark print-border-dark print:p-4">
              <div className="space-y-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Cliente Proprietário</span>
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-slate-200 print-text-dark">{clientObj ? clientObj.name : payment.clientName}</p>
                  <p className="text-[10px] text-slate-400 print-text-dark flex items-center gap-1">
                    <span>NIF:</span>
                    <span className="font-mono font-bold text-slate-300 print-text-dark">{clientObj ? clientObj.nif : "Isento / Não Informado"}</span>
                  </p>
                  {clientObj && (
                    <>
                      <p className="text-[10px] text-slate-400 print-text-dark">Morada: {clientObj.address}</p>
                      <p className="text-[10px] text-slate-400 print-text-dark">Província: {clientObj.province || "Luanda"}</p>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Metadata do Evento</span>
                <div className="space-y-0.5 text-xs">
                  <p className="font-semibold text-slate-200 print-text-dark">{payment.eventTitle}</p>
                  <p className="text-[10px] text-slate-400 print-text-dark">Acordo de Operações: Luthers ERP Integrador</p>
                  <p className="text-[10px] text-slate-400 print-text-dark flex items-center gap-1.5 font-mono">
                    <span>Vencimento:</span>
                    <span className="text-slate-300 print-text-dark">{payment.dueDate}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 print-text-dark flex items-center gap-1.5 font-mono">
                    <span>Estado:</span>
                    <span className={`font-semibold ${isPaid ? 'text-emerald-400' : 'text-amber-500'} print-text-dark`}>{payment.status}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* BILLING GRID LINES */}
            <div className="space-y-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Especificação de Artigos / Serviços</span>
              
              <div className="border border-slate-850 rounded-xl overflow-hidden print-border-dark">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-850 text-slate-400 text-[10px] font-mono print-bg-gray print-text-dark print-border-dark uppercase tracking-wider">
                      <th className="p-4 w-12 text-center">Ord.</th>
                      <th className="p-4">Descrição do Serviço / Tranche</th>
                      <th className="p-4 text-center">Qtd.</th>
                      <th className="p-4 text-right">Preço Unitário (AOA)</th>
                      <th className="p-4 text-right w-36">Total (AOA)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 print-border-dark print-text-dark">
                    <tr className="hover:bg-slate-900/10 transition-colors text-slate-300 print-text-dark">
                      <td className="p-4 text-center text-slate-500 font-mono print-text-dark">1</td>
                      <td className="p-4">
                        <p className="font-bold text-slate-200 print-text-dark">Prestação de Serviços Ambientais / Tranche Evento</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 print-text-dark">
                          Pagamento parcial contratual indexado ao evento: &ldquo;{payment.eventTitle}&rdquo;. Inclui planeamento geral, locação de espaço corporativo e coordenação com a cadeia de fornecedores adjudicados.
                        </p>
                      </td>
                      <td className="p-4 text-center font-mono print-text-dark">1</td>
                      <td className="p-4 text-right font-mono text-slate-300 print-text-dark">{formattedCurrency(serviceBase)}</td>
                      <td className="p-4 text-right font-mono font-semibold text-slate-100 print-text-dark">{formattedCurrency(serviceBase)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* TOTALS & TAX BREAKDOWN */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 pt-2">
              <div className="max-w-md text-[10px] text-slate-400 space-y-2 print-text-dark leading-relaxed">
                {/* Tax Note */}
                {taxRegime === 'exempt' ? (
                  <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10 print-border-dark">
                    <strong>Motivo da Isenção de IVA (Angola):</strong><br />
                    Isento nos termos do Artigo 12.º do Código do IVA de Angola (Regime de Isenção Geral para pequenos produtores de serviços ou micro-operações de feiras).
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10 print-border-dark">
                    <strong>Enquadramento Fiscal Regime {taxRegime === '14' ? 'Geral' : 'Simplificado'}:</strong><br />
                    IVA à taxa de {taxRegime}% calculado por retrocesso sobre o valor consolidado.
                  </div>
                )}
                
                {isPaid && payment.receiptNumber && (
                  <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-850 print-bg-gray print-border-dark print:p-3">
                    <span className="font-bold text-slate-250 print-text-dark block">DADOS DE LIQUIDAÇÃO CONSOLIDADA:</span>
                    Via de Transação: <span className="text-slate-100 print-text-dark font-sans font-medium">{payment.method}</span><br />
                    N.º Comprovativo/Referência: <span className="font-mono font-bold text-amber-500 print-text-dark">{payment.receiptNumber}</span><br />
                    Data da Confirmação de Tesouraria: <span className="font-mono">{payment.paymentDate || payment.dueDate}</span>
                  </div>
                )}
              </div>

              <div className="w-full md:w-80 bg-slate-900/40 border border-slate-850 rounded-xl p-4 space-y-2 print-bg-gray print-border-dark print-text-dark">
                <div className="flex justify-between text-xs text-slate-400 print-text-dark font-mono">
                  <span>Base Tributável:</span>
                  <span>{formattedCurrency(serviceBase)}</span>
                </div>
                
                <div className="flex justify-between text-xs text-slate-400 print-text-dark font-mono">
                  <span>IVA ({taxRegime === 'exempt' ? '0%' : `${taxRegime}%`}):</span>
                  <span>{formattedCurrency(taxAmount)}</span>
                </div>
                
                <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-bold text-slate-100 print-text-dark font-mono">
                  <span>VALOR TOTAL (AOA):</span>
                  <span className="text-amber-500 print-text-dark text-base font-black">{formattedCurrency(finalTotal)}</span>
                </div>
              </div>
            </div>

            {/* BANCO LOCAL COORDENADAS (FOR PRO-FORMA ADJUDICATIONS) */}
            {!isPaid && (
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 text-xs space-y-3 print-border-dark print-text-dark">
                <div className="flex items-center space-x-1.5 text-amber-500 font-bold uppercase text-[10px] tracking-widest print-text-dark">
                  <CreditCard className="h-4 w-4" />
                  <span>Canais Bancários de Recebimento Comercial</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed print-text-dark">
                  Para liquidação legal deste documento, efetue a transferência kwanza para as coordenadas abaixo e submeta o comprovativo para o e-mail <strong>faturamento@lutherseventos.ao</strong> com a referência <strong>{docNumber}</strong>:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-[10px]">
                  <div className="p-2.5 rounded bg-slate-950 border border-slate-855 print-bg-gray print-border-dark">
                    <span className="font-bold text-slate-200 print-text-dark block">BANCO BAI (Angola)</span>
                    <span className="text-slate-405 print-text-dark">IBAN:</span> AO06 0040 0000 4528 9301 1019 1<br />
                    <span className="text-slate-405 print-text-dark">Beneficiário:</span> Luthers Eventos Lda
                  </div>
                  <div className="p-2.5 rounded bg-slate-950 border border-slate-850 print-bg-gray print-border-dark">
                    <span className="font-bold text-slate-200 print-text-dark block">BANCO BFA (Angola)</span>
                    <span className="text-slate-405 print-text-dark">IBAN:</span> AO06 0006 0000 1289 3412 1014 4<br />
                    <span className="text-slate-405 print-text-dark">Beneficiário:</span> Luthers Eventos Lda
                  </div>
                </div>
              </div>
            )}

            {/* TAX FOOTER STATEMENT & AGT LEGAL ACCURACY - REQUIRED IN ANGOLA */}
            <div className="border-t border-slate-850 pt-6 text-center text-slate-500 text-[10px] font-sans space-y-1 print-border-dark print-text-dark leading-relaxed">
              <p>&ldquo;Processado por programa certificado n.º 00/AGT/2026 — Luthers ERP&rdquo;</p>
              <p className="text-[9px] text-slate-600">
                Os bens e serviços foram colocados à disposição do adquirente na data e local indicados no contrato de serviços integrados e em conformidade fiscal com o art. 12 do Código do IVA.
              </p>
              <div className="flex justify-center items-center gap-1 text-[8px] uppercase font-bold tracking-wider text-slate-600 font-mono mt-1 pt-1 border-t border-slate-900 border-dashed print-border-dark">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                <span>Doc. de Simulação Tributária do Ecossistema Luthers ERP</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
