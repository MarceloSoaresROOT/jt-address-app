import React, { useState, useCallback, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultsTable } from './components/ResultsTable';
import { Spinner } from './components/icons/Spinner';
import { CheckCircleIcon } from './components/icons/CheckCircleIcon';
import { getFullAddress } from './services/geminiService';
import type { ProcessedRow } from './types';
import { AddressModal } from './components/AddressModal';

declare global {
    interface Window {
        XLSX: any;
    }
}

// Temporary type for processing before finalizing
type ProcessingResult = ProcessedRow & { numberFound: boolean };

const App: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [processedData, setProcessedData] = useState<ProcessedRow[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    // State for manual input modal
    const [rowsNeedingInput, setRowsNeedingInput] = useState<ProcessingResult[]>([]);
    const [completedRows, setCompletedRows] = useState<ProcessedRow[]>([]);
    const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
    const [modalQueueSize, setModalQueueSize] = useState(0);


    const handleFileChange = (selectedFile: File) => {
        if (selectedFile && (selectedFile.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || selectedFile.type === 'application/vnd.ms-excel')) {
            resetState();
            setFile(selectedFile);
        } else {
            setError("Please upload a valid Excel file (.xlsx or .xls).");
        }
    };

    const processFile = useCallback(async () => {
        if (!file) {
            setError("No file selected.");
            return;
        }

        setIsProcessing(true);
        setError(null);
        setProcessedData(null);
        setCompletedRows([]);
        setRowsNeedingInput([]);

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = e.target?.result;
                const workbook = window.XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json: any[][] = window.XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                if (json.length < 2) {
                    throw new Error("The Excel file is empty or has only a header row.");
                }

                const headers = json[0].map(h => String(h || '').trim().toLowerCase());
                const dataRows = json.slice(1);

                const complementoIndex = headers.indexOf('complemento');
                const cepIndex = headers.indexOf('cep destino');
                const jmsIndex = headers.indexOf('número de pedido jms');

                if (complementoIndex === -1 || cepIndex === -1 || jmsIndex === -1) {
                    const missingCols = [];
                    if (complementoIndex === -1) missingCols.push("'Complemento'");
                    if (cepIndex === -1) missingCols.push("'CEP destino'");
                    if (jmsIndex === -1) missingCols.push("'Número de pedido JMS'");
                    throw new Error(`Could not find required column(s): ${missingCols.join(', ')}. Please check your Excel file.`);
                }
                
                const processingPromises: Promise<ProcessingResult>[] = dataRows.map(async (row, index) => {
                    const complemento = row[complementoIndex] ? String(row[complementoIndex]) : '';
                    const cep = row[cepIndex] ? String(row[cepIndex]) : '';
                    const jmsOrderNumber = row[jmsIndex] ? String(row[jmsIndex]) : `Row ${index + 2}`;

                    if (!cep && !complemento) {
                        return { 
                            original: row, originalComplemento: complemento, originalCep: cep,
                            fullAddress: "Missing CEP and Complemento", originalIndex: index, jmsOrderNumber, numberFound: true
                        };
                    }

                    const { fullAddress, numberFound } = await getFullAddress(complemento, cep);
                    return { 
                        original: row, originalComplemento: complemento, originalCep: cep,
                        fullAddress, originalIndex: index, jmsOrderNumber, numberFound
                    };
                });

                const results = await Promise.all(processingPromises);
                
                const needsInput = results.filter(r => !r.numberFound);
                const complete = results.filter(r => r.numberFound);
                
                if (needsInput.length > 0) {
                    setCompletedRows(complete);
                    setRowsNeedingInput(needsInput);
                    setModalQueueSize(needsInput.length);
                    setIsModalVisible(true);
                } else {
                    setProcessedData(complete.sort((a,b) => a.originalIndex - b.originalIndex));
                    setIsProcessing(false);
                }

            } catch (err: any) {
                console.error("Error processing file:", err);
                setError(err.message || "An unexpected error occurred while processing the file.");
                setIsProcessing(false);
            }
        };
        reader.onerror = () => {
             setError("Failed to read the file.");
             setIsProcessing(false);
        }
        reader.readAsBinaryString(file);
    }, [file]);
    
    const finalizeProcessing = (finalRows: ProcessedRow[]) => {
        const finalData = finalRows.sort((a, b) => a.originalIndex - b.originalIndex);
        setProcessedData(finalData);
        setIsModalVisible(false);
        setRowsNeedingInput([]);
        setIsProcessing(false);
    }

    const handleNumberSubmit = (houseNumber: string) => {
        const currentRow = rowsNeedingInput[0];
        if (!currentRow) return;

        const updatedAddress = `${currentRow.fullAddress}, Nº ${houseNumber.trim()}`;
        const updatedRow = { ...currentRow, fullAddress: updatedAddress };

        const newCompleted = [...completedRows, updatedRow];
        const newNeedsInput = rowsNeedingInput.slice(1);

        if (newNeedsInput.length === 0) {
           finalizeProcessing(newCompleted);
        } else {
            setCompletedRows(newCompleted);
            setRowsNeedingInput(newNeedsInput);
        }
    };

    const handleSkip = () => {
        const currentRow = rowsNeedingInput[0];
        if (!currentRow) return;

        const newCompleted = [...completedRows, currentRow];
        const newNeedsInput = rowsNeedingInput.slice(1);

        if (newNeedsInput.length === 0) {
            finalizeProcessing(newCompleted);
        } else {
            setCompletedRows(newCompleted);
            setRowsNeedingInput(newNeedsInput);
        }
    };

    const downloadProcessedFile = () => {
        if (!processedData || !file) return;

        try {
            const originalReader = new FileReader();
            originalReader.onload = (e) => {
                const data = e.target?.result;
                const workbook = window.XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                
                const originalHeaders: any[] = window.XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0];
                const newHeaderColumnIndex = originalHeaders.length;
                
                window.XLSX.utils.sheet_add_aoa(worksheet, [["Endereço Completo"]], { origin: { r: 0, c: newHeaderColumnIndex } });

                processedData.forEach(item => {
                    const rowIndex = item.originalIndex + 1;
                    window.XLSX.utils.sheet_add_aoa(worksheet, [[item.fullAddress]], { origin: { r: rowIndex, c: newHeaderColumnIndex } });
                });

                const newFileName = `processed_${file.name}`;
                window.XLSX.writeFile(workbook, newFileName);
            };
            originalReader.readAsBinaryString(file);
        } catch(err: any) {
            console.error("Error generating download:", err);
            setError("Failed to generate the download file.");
        }
    };
    
    const resetState = () => {
      setFile(null);
      setProcessedData(null);
      setError(null);
      setIsProcessing(false);
      setRowsNeedingInput([]);
      setCompletedRows([]);
      setIsModalVisible(false);
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
            <div className="w-full max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 md:p-10 transition-all duration-300">
                <>
                    <header className="text-center mb-8">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/3/35/J%26T_Express_logo.svg" alt="J&T Express Logo" className="h-12 w-auto mx-auto mb-4" />
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Excel Address Enhancer</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            Upload your Excel file to automatically generate complete addresses from CEP and complement data.
                        </p>
                    </header>

                    {error && (
                        <div className="bg-red-100 dark:bg-red-900/50 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
                            <strong className="font-bold">Error: </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}
                    
                    {!processedData && !isProcessing && (
                        <FileUpload onFileChange={handleFileChange} file={file} />
                    )}

                    {file && !processedData && !isProcessing && (
                        <div className="mt-6 text-center">
                            <button
                                onClick={processFile}
                                className="w-full bg-[#D50000] hover:bg-[#b70000] text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center"
                            >
                                Enhance Addresses
                            </button>
                        </div>
                    )}

                    {isProcessing && !isModalVisible && (
                         <div className="text-center p-8">
                            <div className="inline-block"><Spinner size="lg" /></div>
                            <p className="mt-4 text-lg font-medium text-slate-600 dark:text-slate-300">Looking up addresses...</p>
                            <p className="text-slate-500 dark:text-slate-400">This may take a moment for large files.</p>
                        </div>
                    )}

                    {isModalVisible && rowsNeedingInput.length > 0 && (
                        <AddressModal
                            isOpen={isModalVisible}
                            jmsOrderNumber={rowsNeedingInput[0].jmsOrderNumber}
                            currentAddress={rowsNeedingInput[0].fullAddress}
                            onSubmit={handleNumberSubmit}
                            onSkip={handleSkip}
                            totalQueue={modalQueueSize}
                            currentQueuePosition={modalQueueSize - rowsNeedingInput.length + 1}
                        />
                    )}

                    {processedData && (
                        <div className="mt-8 animate-fade-in">
                            <div className="flex items-center justify-center text-green-500 mb-4">
                                <CheckCircleIcon />
                                <h2 className="text-2xl font-semibold ml-2">Processing Complete!</h2>
                            </div>
                            <p className="text-center text-slate-500 dark:text-slate-400 mb-6">A new column 'Endereço Completo' has been added. Here's a preview:</p>
                            <ResultsTable data={processedData} />
                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button
                                    onClick={downloadProcessedFile}
                                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-all"
                                >
                                    Download Processed File
                                </button>
                                <button
                                    onClick={resetState}
                                    className="w-full bg-slate-500 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all"
                                >
                                    Process Another File
                                </button>
                            </div>
                        </div>
                    )}
                </>
            </div>
        </div>
    );
};

export default App;