import React, { useState, useEffect, useCallback } from 'react';

interface AddressModalProps {
    isOpen: boolean;
    jmsOrderNumber: string;
    currentAddress: string;
    onSubmit: (houseNumber: string) => void;
    onSkip: () => void;
    totalQueue: number;
    currentQueuePosition: number;
}

export const AddressModal: React.FC<AddressModalProps> = ({
    isOpen,
    jmsOrderNumber,
    currentAddress,
    onSubmit,
    onSkip,
    totalQueue,
    currentQueuePosition
}) => {
    const [houseNumber, setHouseNumber] = useState('');

    const handleFormSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        if (houseNumber.trim()) {
            onSubmit(houseNumber);
            setHouseNumber('');
        }
    }, [houseNumber, onSubmit]);

    useEffect(() => {
        // Focus the input when the modal becomes visible or the item changes
        const inputElement = document.getElementById('house-number-input');
        if (isOpen && inputElement) {
            (inputElement as HTMLInputElement).focus();
        }
    }, [isOpen, jmsOrderNumber]);

    if (!isOpen) {
        return null;
    }

    return (
        // Overlay
        <div className="fixed inset-0 bg-slate-900 bg-opacity-75 flex items-center justify-center p-4 z-50 animate-fade-in" aria-modal="true" role="dialog">
            {/* Modal */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all">
                <header className="mb-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Address Correction Needed</h2>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full">
                           {currentQueuePosition} of {totalQueue}
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Please provide the house number for order:
                        <strong className="ml-1 text-slate-700 dark:text-slate-200">{jmsOrderNumber}</strong>
                    </p>
                </header>
                
                <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-300">Current Address:</p>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{currentAddress}</p>
                </div>

                <form onSubmit={handleFormSubmit}>
                    <label htmlFor="house-number-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Enter House Number
                    </label>
                    <input
                        id="house-number-input"
                        type="text"
                        value={houseNumber}
                        onChange={(e) => setHouseNumber(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D50000] focus:border-[#D50000]"
                        placeholder="e.g., 123, 45B, S/N"
                        required
                    />

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={onSkip}
                            className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors"
                        >
                            Skip
                        </button>
                         <button
                            type="submit"
                            disabled={!houseNumber.trim()}
                            className="w-full bg-[#D50000] hover:bg-[#b70000] text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-[#e57373] disabled:cursor-not-allowed"
                        >
                            Confirm & Next
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};