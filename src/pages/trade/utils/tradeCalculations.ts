/**
 * Trade calculation utilities
 * Handles calculations for both DEX and direct trading
 */
import { parseEther } from 'viem';
import { DEBUG } from '@/constants/env';
import { SWAP_CONFIG } from '@/constants/chains/tok';
import { formatEtherValue, formatPrice, formatBalance } from '@/utils/formatUtils';

export interface CalculationInputs {
  inputAmount: string;
  contractData: any[] | null;
  tokBalance: number;
  targetTokenBalance: number;
  isBuy: boolean;
  isOnDex: boolean;
  tokReserve: number;
  targetTokenReserve: number;
};

export interface CalculationResults {
  outputAmount: string;
  pricePerToken: string;
  priceImpact: number;
  minimumReceived: string;
  isValid: boolean;
  validationError: string | null;
};

// Calculate percentage-based amount
export function calculatePercentageAmount(percentage: number, inputs: CalculationInputs) {
  const { tokBalance, targetTokenBalance } = inputs;
  const balance = inputs.isBuy ? tokBalance : targetTokenBalance;

  if (!percentage || !balance) return '0';

  const amount = (percentage / 100) * balance;
  return formatBalance(amount, 8);
};

// Update all calculations
export function updateCalculations(inputs: CalculationInputs) {
  const {
    inputAmount,
    isBuy,
    contractData,
    tokReserve,
    targetTokenReserve,
    isOnDex
  } = inputs;

  // Calculate output amount
  const outputAmount = calculateOutputAmount(inputAmount,
    isOnDex,
    isBuy,
    contractData,
    tokReserve,
    targetTokenReserve);

  // Calculate price per token
  const inputValue = parseFloat(inputAmount) || 0;
  const outputValue = parseFloat(outputAmount) || 0;
  const pricePerToken = outputValue > 0 ? formatPrice(inputValue / outputValue, { decimals: 8 }) : '0';

  // Calculate price impact (only relevant for DEX)
  const priceImpact = isOnDex
    ? calculatePriceImpact(inputAmount, outputAmount, tokReserve, targetTokenReserve, isBuy)
    : 0;

  // Calculate minimum received (with slippage)
  const minimumReceived = calculateMinimumReceived(outputAmount, SWAP_CONFIG.SLIPPAGE_TOLERANCE);

  // Validate trade
  const validation = validateTrade(inputs);

  const results = {
    outputAmount,
    pricePerToken,
    priceImpact,
    minimumReceived,
    isValid: validation.isValid,
    validationError: validation.error,
  };

  return results;
};

// Validate trade parameters
export function validateTrade(inputs: CalculationInputs) {
  const { inputAmount, tokBalance, targetTokenBalance, isBuy } = inputs;

  const inputValue = parseFloat(inputAmount);

  if (!inputValue || inputValue <= 0) {
    return { isValid: false, error: null };
  };

  if (isBuy) {
    // Validate TOK balance for buying
    if (inputValue > tokBalance) {
      return {
        isValid: false,
        error: `Insufficient balance. Maximum: ${formatBalance(tokBalance, 4)} TOK`,
      };
    };

    // Validate buy limit (example: 10000 TOK max)
    const maxBuyLimit = 10000
    if (inputValue > maxBuyLimit) {
      return {
        isValid: false,
        error: `Maximum buy amount: ${maxBuyLimit} TOK`,
      };
    };
  } else {
    // Validate target token balance for selling
    if (inputValue > targetTokenBalance) {
      return {
        isValid: false,
        error: `Insufficient balance. Maximum: ${formatBalance(targetTokenBalance, 8)} tokens`,
      };
    };
  };

  return { isValid: true, error: null };
};

/**
 * Calculate output amount based on trading mode
 * 
 * @param inputAmount Input amount as string
 * @param isOnDex Whether trading on DEX or direct
 * @param isBuy Whether this is a buy operation
 * @param contractData Contract data for direct trading
 * @param tokReserve TOK reserve in the pool for DEX trading
 * @param targetTokenReserve Target token reserve in the pool for DEX trading
 * @returns Output amount as string
 */
export function calculateOutputAmount(
  inputAmount: string,
  isOnDex: boolean,
  isBuy: boolean,
  contractData: any = null,
  tokReserve: number = 0,
  targetTokenReserve: number = 0,
): string {
  if (!inputAmount) return '0';

  try {
    if (isOnDex) {
      return calculateDexOutput(inputAmount, tokReserve, targetTokenReserve, isBuy);
    } else {
      return calculateDirectOutput(inputAmount, contractData, isBuy);
    }
  } catch (error) {
    DEBUG && console.error('Error calculating output amount:', error);
    return '0';
  };
};

/**
 * Calculate output amount for DEX trading using constant product formula (x*y=k)
 * 
 * @param inputAmount Input amount as string
 * @param tokReserve TOK reserve in the pool
 * @param targetTokenReserve Target token reserve in the pool
 * @param isBuy Whether this is a buy operation (TOK → Token) or sell (Token → TOK)
 * @returns Output amount as string
 */
export function calculateDexOutput(
  inputAmount: string,
  tokReserve: number,
  targetTokenReserve: number,
  isBuy: boolean,
): string {
  if (!inputAmount || !tokReserve || !targetTokenReserve) return '0';

  try {
    // Convert to bigint for precise calculations
    const tokAmount = parseEther(inputAmount);
    const tok = parseEther(tokReserve.toString());
    const targetToken = parseEther(targetTokenReserve.toString());

    // Fee calculation (0.3% fee = 0.997 multiplier)
    const decimalValue = 0.997;
    const feeMultiplier = BigInt(Math.floor(decimalValue * 10 ** 18));
    const scale = BigInt(10 ** 18);

    let outputAmount: bigint;

    if (isBuy) {
      // Buy: TOK → Token (x in, y out)
      // Formula: dy = (y * dx * 0.997) / (x + dx * 0.997)
      const numerator = feeMultiplier * tokAmount * targetToken / scale;
      const denominator = tok + (tokAmount * feeMultiplier / scale);
      outputAmount = numerator / denominator;
    } else {
      // Sell: Token → TOK (y in, x out)
      // Formula: dx = (x * dy * 0.997) / (y + dy * 0.997)
      const numerator = feeMultiplier * tokAmount * tok / scale;
      const denominator = targetToken + (tokAmount * feeMultiplier / scale);
      outputAmount = numerator / denominator;
    };

    return formatEtherValue(outputAmount);
  } catch (error) {
    DEBUG && console.error('Error calculating DEX output:', error);
    return '0';
  };
};

/**
 * Calculate output amount for direct trading using bonding curve
 * 
 * @param inputAmount Input amount as string
 * @param contractData Contract data from useTradingContractData
 * @param isBuy Whether this is a buy operation (TOK → Token) or sell (Token → TOK)
 * @returns Output amount as string
 */
export function calculateDirectOutput(
  inputAmount: string,
  contractData: any,
  isBuy: boolean,
): string {
  if (!inputAmount || !contractData) return '0';

  try {
    const tokAmount = parseEther(inputAmount);
    const tok = contractData[0]?.result as bigint || BigInt(0);
    const supply = contractData[1]?.result as bigint || BigInt(0);
    const k = parseEther('0.01'); // Default k value

    if (isBuy) {
      // Buy calculation
      const totalTok = tok + tokAmount;
      const sqrtTok = sqrt(totalTok);

      const factor = (k * BigInt(2)) / BigInt(3);
      const erc20Amount = factor * sqrtTok - supply;

      const result = erc20Amount > 0 ? erc20Amount : BigInt(0);
      return formatEtherValue(result);
    } else {
      // Sell calculation
      const remainSupply = supply - tokAmount;
      const num = (remainSupply * BigInt(3)) / BigInt(2) / k;

      const result = tok - (num * num);
      return formatEtherValue(result > 0 ? result : BigInt(0));
    }
  } catch (error) {
    DEBUG && console.error('Error calculating direct output:', error);
    return '0';
  };
};

/**
 * Calculate square root of a bigint
 * @param value bigint to calculate square root of
 * @returns Square root as bigint
 */
function sqrt(value: bigint): bigint {
  if (value < BigInt(0)) {
    throw new Error('Square root of negative numbers is not supported');
  };

  if (value === BigInt(0)) {
    return BigInt(0);
  };

  let z = value;
  let x = (value / BigInt(2)) + BigInt(1);

  while (x < z) {
    z = x;
    x = (value / x + x) / BigInt(2);
  }

  return z;
};

/**
 * Calculate price impact for a trade
 * 
 * @param inputAmount Input amount as string
 * @param outputAmount Output amount as string
 * @param tokReserve TOK reserve in the pool
 * @param targetTokenReserve Target token reserve in the pool
 * @param isBuy Whether this is a buy operation
 * @returns Price impact as percentage (0-100)
 */
export function calculatePriceImpact(
  inputAmount: string,
  outputAmount: string,
  tokReserve: number,
  targetTokenReserve: number,
  isBuy: boolean,
): number {
  if (!inputAmount || !outputAmount || !tokReserve || !targetTokenReserve) return 0;

  try {
    const input = parseFloat(inputAmount);
    const output = parseFloat(outputAmount);

    if (input === 0 || output === 0) return 0;

    // Calculate current price
    const currentPrice = isBuy
      ? tokReserve / targetTokenReserve
      : targetTokenReserve / tokReserve;

    // Calculate execution price
    const executionPrice = isBuy
      ? input / output
      : output / input;

    // Calculate price impact
    const priceImpact = Math.abs((executionPrice - currentPrice) / currentPrice) * 100;

    return Math.min(priceImpact, 99.99); // Cap at 99.99%
  } catch (error) {
    console.error('Error calculating price impact:', error);
    return 0;
  };
};

/**
 * Calculate minimum received amount with slippage
 * 
 * @param outputAmount Output amount as string
 * @param slippageTolerance Slippage tolerance as decimal (e.g., 0.005 for 0.5%)
 * @returns Minimum received amount as string
 */
export function calculateMinimumReceived(
  outputAmount: string,
  slippageTolerance: number = SWAP_CONFIG?.SLIPPAGE_TOLERANCE || 0.005,
): string {
  if (!outputAmount) return '0';

  try {
    const output = parseFloat(outputAmount);
    const minimumReceived = output * (1 - slippageTolerance);
    return formatPrice(minimumReceived, { decimals: 8 });
  } catch (error) {
    DEBUG && console.error('Error calculating minimum received:', error);
    return '0';
  };
};

/**
 * Calculate exchange rate between tokens
 * 
 * @param inputAmount Input amount as string
 * @param outputAmount Output amount as string
 * @returns Exchange rate as string (formatted)
 */
export function calculateExchangeRate(
  inputAmount: string,
  outputAmount: string,
): string {
  if (!inputAmount || !outputAmount) return '0';

  try {
    const input = parseFloat(inputAmount);
    const output = parseFloat(outputAmount);

    if (input === 0 || output === 0) return '0';

    const rate = input / output;

    // Format based on size using unified formatting
    if (rate < 0.0001) return rate.toExponential(4);
    if (rate < 0.01) return formatPrice(rate, { decimals: 8 });
    if (rate < 1) return formatPrice(rate, { decimals: 6 });
    if (rate < 1000) return formatPrice(rate, { decimals: 4 });
    return formatPrice(rate, { decimals: 2 });
  } catch (error) {
    DEBUG && console.error('Error calculating exchange rate:', error);
    return '0';
  };
};
