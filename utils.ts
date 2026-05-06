import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currencyCode: string = 'INR') {
  const locales: Record<string, string> = {
    'INR': 'en-IN',
    'USD': 'en-US',
    'EUR': 'de-DE',
    'GBP': 'en-GB',
    'AUD': 'en-AU',
    'JPY': 'ja-JP'
  };

  return new Intl.NumberFormat(locales[currencyCode] || 'en-US', {
    style: 'currency',
    currency: currencyCode,
  }).format(amount);
}

export function downloadTransactionsAsCSV(transactions: any[]) {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  const rows = transactions.map(t => [
    t.date,
    t.type,
    t.category,
    t.description || '',
    t.amount
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadTransactionsAsPDF(transactions: any[], currency: string = 'INR') {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text('Transaction History', 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Exported on: ${new Date().toLocaleString()}`, 14, 30);

  const headers = [['Date', 'Type', 'Category', 'Description', 'Amount']];
  const rows = transactions.map(t => [
    t.date,
    t.type.toUpperCase(),
    t.category,
    t.description || '-',
    `${t.amount} ${currency}`
  ]);

  autoTable(doc, {
    head: headers,
    body: rows,
    startY: 40,
    theme: 'grid',
    headStyles: { fillColor: [37, 70, 229] },
    alternateRowStyles: { fillColor: [245, 247, 255] }
  });

  doc.save(`transactions_${new Date().toISOString().split('T')[0]}.pdf`);
}
