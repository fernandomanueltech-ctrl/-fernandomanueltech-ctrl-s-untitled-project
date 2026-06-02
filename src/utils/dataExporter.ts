/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Supplier } from '../types';

/**
 * Escapes values containing commas, semicolons, quotes, or newlines for CSV compliance.
 */
function escapeCSVValue(val: any): string {
  if (val === null || val === undefined) return '';
  const stringified = String(val).trim();
  // If the value contains double quotes, escape them
  if (stringified.includes('"') || stringified.includes(';') || stringified.includes(',') || stringified.includes('\n')) {
    return `"${stringified.replace(/"/g, '""')}"`;
  }
  return stringified;
}

/**
 * Triggers a download of a client-side generated text/csv file.
 * Uses UTF-8 Semicolon format and inserts a Byte Order Mark (BOM)
 * to force Excel to read accents and Portuguese letters flawlessly.
 */
function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.join(';'),
    ...rows.map(row => row.join(';'))
  ].join('\n');

  // UTF-8 BOM
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

/**
 * Exports the Client List to a Microsoft Excel compatible CSV file.
 */
export function exportClientsToExcel(clients: Client[]) {
  const headers = [
    'ID',
    'Nome Completo / Razão Social',
    'NIF Angola',
    'Tipo de Cliente',
    'Email',
    'Telemóvel',
    'Província',
    'Endereço Completo',
    'Estado',
    'Data de Registo',
    'Quantidade de Contactos'
  ];

  const rows = clients.map(c => [
    escapeCSVValue(c.id),
    escapeCSVValue(c.name),
    escapeCSVValue(c.nif),
    escapeCSVValue(c.clientType),
    escapeCSVValue(c.email),
    escapeCSVValue(c.phone),
    escapeCSVValue(c.province),
    escapeCSVValue(c.address),
    escapeCSVValue(c.status),
    escapeCSVValue(c.createdAt ? c.createdAt.split('T')[0] : ''),
    escapeCSVValue(c.contacts ? c.contacts.length : 0)
  ]);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  downloadCSV(`Luthers_Clientes_Angola_${timestamp}.csv`, headers, rows);
}

/**
 * Exports the Supplier List to a Microsoft Excel compatible CSV file.
 */
export function exportSuppliersToExcel(suppliers: Supplier[]) {
  const headers = [
    'ID',
    'Razão Social / Fornecedor',
    'NIF Angola',
    'Categoria de Serviço',
    'Email',
    'Telemóvel',
    'Província de Atuação',
    'Estado',
    'Classificação (Estrelas)'
  ];

  const rows = suppliers.map(s => [
    escapeCSVValue(s.id),
    escapeCSVValue(s.name),
    escapeCSVValue(s.nif),
    escapeCSVValue(s.category),
    escapeCSVValue(s.email),
    escapeCSVValue(s.phone),
    escapeCSVValue(s.province),
    escapeCSVValue(s.status),
    escapeCSVValue(s.rating)
  ]);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  downloadCSV(`Luthers_Fornecedores_Angola_${timestamp}.csv`, headers, rows);
}
