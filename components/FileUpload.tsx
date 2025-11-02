import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { ExcelIcon } from './icons/ExcelIcon';

interface FileUploadProps {
    onFileChange: (file: File) => void;
    file: File | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, file }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFileChange(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    }, [onFileChange]);
    
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(e.target.files && e.target.files.length > 0) {
            onFileChange(e.target.files[0]);
        }
    }

    return (
        <div 
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${isDragging ? 'border-[#D50000] bg-red-50 dark:bg-red-900/50' : 'border-slate-300 dark:border-slate-600 hover:border-[#D50000]'}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <input
                type="file"
                id="file-upload"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileSelect}
                accept=".xlsx, .xls"
            />
            
            {file ? (
                <div className="flex flex-col items-center justify-center text-slate-700 dark:text-slate-300">
                    <ExcelIcon />
                    <p className="mt-2 font-semibold text-lg">{file.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">({(file.size / 1024).toFixed(2)} KB)</p>
                    <label htmlFor="file-upload" className="mt-4 text-[#D50000] dark:text-[#e57373] hover:underline cursor-pointer font-medium">
                        Click to change file
                    </label>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                    <UploadIcon />
                    <p className="mt-4 font-semibold">
                        <label htmlFor="file-upload" className="text-[#D50000] dark:text-[#e57373] hover:underline cursor-pointer">
                            Click to upload
                        </label>
                         {' '}or drag and drop
                    </p>
                    <p className="text-sm">Excel files (.xlsx, .xls)</p>
                </div>
            )}
        </div>
    );
};