import { useState, useCallback, useMemo } from 'react';
import { TradingTypes } from '@/types/trading';
import { formatPrice } from '@/utils/formatUtils';
import { VideoTypes } from '@/types/video';

export type ActionTab = 'Buy' | 'Sell' | 'Info';

interface UseTradingFormProps {
  initialTab?: ActionTab;
}

interface TradingFormState {
  activeTab: ActionTab;
  inputAmount: string;
  selectedPercentage: number;
}

interface TradingFormValidation {
  isValid: boolean;
  error: string | null;
}

export interface UseTradingFormReturn {
  // State
  activeTab: ActionTab;
  inputAmount: string;
  selectedPercentage: number;
  
  // Validation
  validation: TradingFormValidation;
  
  // Computed values
  isBuyMode: boolean;
  isSellMode: boolean;
  hasInputAmount: boolean;
  
  // Actions
  setActiveTab: (tab: ActionTab) => void;
  setInputAmount: (amount: string) => void;
  setSelectedPercentage: (percentage: number) => void;
  handlePercentageSelect: (percentage: number, availableBalance: number) => void;
  resetForm: () => void;
  clearInput: () => void;
}

/**
 * Hook for managing trading form state
 * Handles form inputs, validation, and state transitions
 */
export function useTradingForm({ 
  initialTab = 'Buy' 
}: UseTradingFormProps): UseTradingFormReturn {
  
  // Form state
  const [formState, setFormState] = useState<TradingFormState>({
    activeTab: initialTab,
    inputAmount: '0',
    selectedPercentage: 0,
  });

  // Basic validation
  const validation = useMemo<TradingFormValidation>(() => {
    const { inputAmount } = formState;
    const inputValue = parseFloat(inputAmount);

    if (!inputAmount || inputAmount.trim() === '') {
      return { isValid: false, error: null };
    }

    if (isNaN(inputValue) || inputValue <= 0) {
      return { 
        isValid: false, 
        error: 'Invalid amount' 
      };
    }

    return { isValid: true, error: null };
  }, [formState.inputAmount]);

  // Computed values
  const isBuyMode = formState.activeTab === 'Buy';
  const isSellMode = formState.activeTab === 'Sell';
  const hasInputAmount = formState.inputAmount.trim() !== '' && parseFloat(formState.inputAmount) > 0;

  // Actions
  const setActiveTab = useCallback((tab: ActionTab) => {
    setFormState(prev => ({
      ...prev,
      activeTab: tab,
      inputAmount: '',
      selectedPercentage: 0,
    }));
  }, []);

  const setInputAmount = useCallback((amount: string) => {
    // Basic input sanitization
    const sanitizedAmount = amount.replace(/[^0-9.]/g, '');
    
    // Prevent multiple decimal points
    const parts = sanitizedAmount.split('.');
    const cleanAmount = parts.length > 2 
      ? `${parts[0]}.${parts.slice(1).join('')}`
      : sanitizedAmount;

    setFormState(prev => ({
      ...prev,
      inputAmount: cleanAmount,
      selectedPercentage: 0, // Clear percentage when manually typing
    }));
  }, []);

  const setSelectedPercentage = useCallback((percentage: number) => {
    setFormState(prev => ({
      ...prev,
      selectedPercentage: percentage,
    }));
  }, []);

  const handlePercentageSelect = useCallback((percentage: number, availableBalance: number) => {
    if (!percentage || !availableBalance) {
      setInputAmount('0');
      setSelectedPercentage(0);
      return;
    }

    const amount = (percentage / 100) * availableBalance;
    const formattedAmount = formatPrice(amount, { decimals: 8, showZeros: false }); // Remove trailing zeros
    
    setFormState(prev => ({
      ...prev,
      inputAmount: formattedAmount,
      selectedPercentage: percentage,
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormState(prev => ({
      ...prev,
      inputAmount: '',
      selectedPercentage: 0,
    }));
  }, []);

  const clearInput = useCallback(() => {
    setFormState(prev => ({
      ...prev,
      inputAmount: '',
      selectedPercentage: 0,
    }));
  }, []);

  return {
    // State
    activeTab: formState.activeTab,
    inputAmount: formState.inputAmount,
    selectedPercentage: formState.selectedPercentage,
    
    // Validation
    validation,
    
    // Computed values
    isBuyMode,
    isSellMode,
    hasInputAmount,
    
    // Actions
    setActiveTab,
    setInputAmount,
    setSelectedPercentage,
    handlePercentageSelect,
    resetForm,
    clearInput,
  };
}