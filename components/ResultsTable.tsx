import React from 'react';
import type { ProcessedRow } from '../types';

interface ResultsTableProps {
    data: ProcessedRow[];
}

const PREVIEW_ROWS = 5;

export const ResultsTable: React.FC<ResultsTableProps> = ({ data }) => {
    const previewData = data.slice(0, PREVIEW_ROWS);

    return (
        <div className="overflow-x-auto bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                <thead className="text-xs text-slate-700 uppercase bg-slate-100 dark:bg-slate-700 dark:text-slate-300">
                    <tr>
                        <th scope="col" className="px-6 py-3">Complemento</th>
                        <th scope="col" className="px-6 py-3">CEP destino</th>
                        <th scope="col" className="px-6 py-3 font-bold text-[#D50000] dark:text-[#e57373]">New: Endereço Completo</th>
                    </tr>
                </thead>
                <tbody>
                    {previewData.map((item, index) => (
                        <tr key={index} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600/50">
                            <td className="px-6 py-4 truncate max-w-[150px] sm:max-w-xs">{item.originalComplemento || '-'}</td>
                            <td className="px-6 py-4">{item.originalCep || '-'}</td>
                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                                <div>{item.fullAddress}</div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {data.length > PREVIEW_ROWS && (
                 <div className="text-center p-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 rounded-b-lg">
                    ... and {data.length - PREVIEW_ROWS} more rows.
                </div>
            )}
        </div>
    );
};