import { useMemo } from 'react';
import { TradingTypes } from '@/types/trading';
import { formatEtherValue, formatBalance, formatPrice } from '@/utils/formatUtils';
import { 
  CalculationInputs, 
  CalculationResults, 
  updateCalculations 
} from '../utils/tradeCalculations';
import { usePoolReserves, useTradingContractData } from './useContractData';
import { VideoTypes } from '@/types/video';

interface UseTradingCalculationsProps {
  videoInfo: VideoTypes.Video;
  inputAmount: string;
  isBuyMode: boolean;
  tokBalance: number;
  targetTokenBalance: number;
}

interface ExtendedCalculationResults extends CalculationResults {
  // Additional computed values
  hasOutput: boolean;
  canTrade: boolean;
  exchangeRate: string;
  balanceValidation: {
    isValid: boolean;
    error: string | null;
  };
}

export interface UseTradingCalculationsReturn {
  // Calculation results
  results: ExtendedCalculationResults;
  
  // Input validation specific to balances
  balanceError: string | null;
  hasValidInput: boolean;
  
  // Loading states
  isCalculating: boolean;
}

/**
 * Hook for managing trading calculations
 * Handles price calculations, validation, and output amounts
 */
export function useTradingCalculations({
  videoInfo,
  inputAmount,
  isBuyMode,
  tokBalance,
  targetTokenBalance,
}: UseTradingCalculationsProps): UseTradingCalculationsReturn {

  // Fetch contract and pool data
  const { data: contractData } = useTradingContractData(
    videoInfo.contractAddress || ''
  );
  
  const { data: poolReserves } = usePoolReserves(
    videoInfo.contractAddress || ''
  );

  // Calculate target token balance from contract data
  const calculatedTargetBalance = useMemo(() => {
    if (!contractData?.[3]) return 0;
    
    const balanceResult = contractData[3];
    
    // Check if the call was successful
    if (balanceResult.status !== 'success' || !balanceResult.result) {
      return 0;
    }
    
    try {
      // Ensure result is a bigint before formatting
      const balance = balanceResult.result;
      if (typeof balance === 'bigint') {
        return parseFloat(formatEtherValue(balance));
      } else {
        return 0;
      }
    } catch (error) {
      return 0;
    }
  }, [contractData]);

  // Use the higher precision target balance if available
  const finalTargetBalance = calculatedTargetBalance || targetTokenBalance;

  // Prepare calculation inputs
  const calculationInputs = useMemo<CalculationInputs>(() => {
    const isOnDex = (videoInfo.tradeChannel ?? 1) === 2;
    
    return {
      inputAmount: inputAmount || '0',
      contractData: contractData as any || null,
      tokBalance: tokBalance || 0,
      targetTokenBalance: finalTargetBalance || 0,
      isBuy: isBuyMode,
      isOnDex,
      tokReserve: Number(poolReserves?.pairOverview?.overview?.tokenHoldings['ERC20-Tokens'][0]?.value) || 0,
      targetTokenReserve: Number(poolReserves?.pairOverview?.overview?.tokenHoldings['ERC20-Tokens'][1]?.value) || 0,
    };
  }, [
    inputAmount,
    contractData,
    tokBalance,
    finalTargetBalance,
    isBuyMode,
    videoInfo.tradeChannel,
    poolReserves?.pairOverview?.overview?.tokenHoldings['ERC20-Tokens'][0]?.value,
    poolReserves?.pairOverview?.overview?.tokenHoldings['ERC20-Tokens'][1]?.value,
  ]);

  // Perform calculations
  const calculationResults = useMemo(() => {
    return updateCalculations(calculationInputs);
  }, [calculationInputs]);

  // Balance validation
  const balanceValidation = useMemo(() => {
    const inputValue = parseFloat(inputAmount);
    
    if (!inputAmount || inputValue <= 0) {
      return { isValid: true, error: null }; // No error for empty input
    }

    if (isBuyMode) {
      // Check TOK balance for buying
      if (inputValue > tokBalance) {
        return {
          isValid: false,
          error: `Insufficient TOK balance. Available: ${formatBalance(tokBalance, 4)} TOK`,
        };
      }

      // Check max buy limit
      const maxBuyLimit = 10000;
      if (inputValue > maxBuyLimit) {
        return {
          isValid: false,
          error: `Maximum buy amount: ${maxBuyLimit} TOK`,
        };
      }
    } else {
      // Check target token balance for selling
      if (inputValue > finalTargetBalance) {
        return {
          isValid: false,
          error: `Insufficient token balance. Available: ${formatBalance(finalTargetBalance, 8)} ${videoInfo.tokenSymbol || 'tokens'}`,
        };
      }
    }

    return { isValid: true, error: null };
  }, [inputAmount, isBuyMode, tokBalance, finalTargetBalance, videoInfo.tokenSymbol]);

  // Extended results with additional computed values
  const extendedResults = useMemo<ExtendedCalculationResults>(() => {
    const hasOutput = parseFloat(calculationResults.outputAmount) > 0;
    const canTrade = calculationResults.isValid && balanceValidation.isValid && hasOutput;
    
    // Calculate exchange rate (price per unit)
    const inputValue = parseFloat(inputAmount) || 0;
    const outputValue = parseFloat(calculationResults.outputAmount) || 0;
    let exchangeRate = '0';
    
    if (inputValue > 0 && outputValue > 0) {
      const rate = isBuyMode 
        ? inputValue / outputValue  // TOK per token
        : outputValue / inputValue; // TOK per token
      
      exchangeRate = formatPrice(rate, { decimals: 8, showZeros: false });
    }

    return {
      ...calculationResults,
      hasOutput,
      canTrade,
      exchangeRate,
      balanceValidation,
    };
  }, [calculationResults, balanceValidation, inputAmount, isBuyMode]);

  // Loading state (for future async calculations if needed)
  const isCalculating = useMemo(() => {
    // Currently calculations are synchronous, but this can be used
    // for loading states if we move to async calculations
    return false;
  }, []);

  // Determine the primary error to show
  const balanceError = useMemo(() => {
    if (balanceValidation.error) return balanceValidation.error;
    if (calculationResults.validationError) return calculationResults.validationError;
    return null;
  }, [balanceValidation.error, calculationResults.validationError]);

  const hasValidInput = useMemo(() => {
    const inputValue = parseFloat(inputAmount);
    return !!(inputAmount && inputValue > 0 && !isNaN(inputValue));
  }, [inputAmount]);

  return {
    results: extendedResults,
    balanceError,
    hasValidInput,
    isCalculating,
  };
}