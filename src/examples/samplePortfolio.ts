import type { PortfolioInput } from "../domain/types.js";

export const samplePortfolio: PortfolioInput = {
  asOfDate: "2026-05-22",
  monthlyExpenses: 100000,
  policy: {
    baseCurrency: "INR",
    emergencyCashMonths: 6,
    rebalanceThresholdPercent: 5,
    maxSingleStockPercent: 6,
    maxIlliquidPercent: 40,
    riskProfile: "balanced",
    targetAllocation: {
      direct_equity: 5,
      equity_mutual_fund: 25,
      debt_mutual_fund: 15,
      fixed_deposit: 10,
      ppf: 10,
      cash: 5,
      real_estate: 25,
      gold: 5
    }
  },
  accounts: [
    { id: "acc-bank", name: "Primary Savings", accountType: "bank", institution: "Bank" },
    { id: "acc-broker", name: "Brokerage", accountType: "brokerage", institution: "Broker" },
    { id: "acc-mf", name: "Mutual Fund Folios", accountType: "mutual_fund" },
    { id: "acc-fd", name: "Fixed Deposits", accountType: "fixed_deposit" },
    { id: "acc-ppf", name: "PPF", accountType: "ppf" },
    { id: "acc-home", name: "Apartment", accountType: "real_estate" }
  ],
  assets: [
    {
      id: "asset-cash",
      name: "Savings Account Cash",
      assetClass: "cash",
      currency: "INR",
      behavior: {
        liquidity: "daily",
        valuationMethod: "manual",
        riskClass: "cash",
        incomeType: "interest",
        recommendationActions: ["hold", "buy"]
      }
    },
    {
      id: "asset-stock-hdfc",
      name: "HDFC Bank Ltd",
      symbol: "HDFCBANK",
      assetClass: "direct_equity",
      currency: "INR",
      behavior: {
        liquidity: "daily",
        valuationMethod: "market_price",
        riskClass: "equity",
        incomeType: "dividend",
        recommendationActions: ["buy", "sell", "hold"]
      }
    },
    {
      id: "asset-nifty-index",
      name: "Nifty 50 Index Fund",
      assetClass: "equity_mutual_fund",
      currency: "INR",
      behavior: {
        liquidity: "limited",
        valuationMethod: "nav",
        riskClass: "equity",
        incomeType: "none",
        recommendationActions: ["buy", "sell", "hold", "redirect_future_contributions"]
      }
    },
    {
      id: "asset-debt-fund",
      name: "Short Duration Debt Fund",
      assetClass: "debt_mutual_fund",
      currency: "INR",
      behavior: {
        liquidity: "limited",
        valuationMethod: "nav",
        riskClass: "fixed_income",
        incomeType: "none",
        recommendationActions: ["buy", "sell", "hold", "redirect_future_contributions"]
      }
    },
    {
      id: "asset-fd",
      name: "Bank Fixed Deposit",
      assetClass: "fixed_deposit",
      currency: "INR",
      behavior: {
        liquidity: "locked",
        valuationMethod: "accrual",
        riskClass: "fixed_income",
        incomeType: "interest",
        recommendationActions: ["hold", "wait_until_maturity"]
      }
    },
    {
      id: "asset-ppf",
      name: "Public Provident Fund",
      assetClass: "ppf",
      currency: "INR",
      behavior: {
        liquidity: "locked",
        valuationMethod: "accrual",
        riskClass: "fixed_income",
        incomeType: "interest",
        recommendationActions: ["hold", "redirect_future_contributions"]
      }
    },
    {
      id: "asset-home",
      name: "Primary Residence",
      assetClass: "real_estate",
      currency: "INR",
      behavior: {
        liquidity: "illiquid",
        valuationMethod: "manual",
        riskClass: "real_estate",
        incomeType: "none",
        recommendationActions: ["hold", "review_manual_value"]
      }
    }
  ],
  holdings: [
    {
      id: "hold-cash",
      accountId: "acc-bank",
      assetId: "asset-cash",
      currentValue: 150000,
      valuationDate: "2026-05-22"
    },
    {
      id: "hold-hdfc",
      accountId: "acc-broker",
      assetId: "asset-stock-hdfc",
      quantity: 700,
      currentValue: 1200000,
      costBasis: 850000,
      valuationDate: "2026-05-22"
    },
    {
      id: "hold-nifty-index",
      accountId: "acc-mf",
      assetId: "asset-nifty-index",
      currentValue: 2000000,
      costBasis: 1400000,
      valuationDate: "2026-05-22"
    },
    {
      id: "hold-debt-fund",
      accountId: "acc-mf",
      assetId: "asset-debt-fund",
      currentValue: 600000,
      costBasis: 550000,
      valuationDate: "2026-05-22"
    },
    {
      id: "hold-fd",
      accountId: "acc-fd",
      assetId: "asset-fd",
      currentValue: 500000,
      valuationDate: "2026-05-01",
      maturityDate: "2026-07-15",
      lockInUntil: "2026-07-15",
      interestRate: 7.1
    },
    {
      id: "hold-ppf",
      accountId: "acc-ppf",
      assetId: "asset-ppf",
      currentValue: 1200000,
      valuationDate: "2026-05-01",
      lockInUntil: "2036-03-31",
      interestRate: 7.1
    },
    {
      id: "hold-home",
      accountId: "acc-home",
      assetId: "asset-home",
      currentValue: 9000000,
      valuationDate: "2026-01-01"
    }
  ]
};
