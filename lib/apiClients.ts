// yahoo-finance2 v3 requires instantiation via `new YahooFinance()`
// The default export is the YahooFinance class itself.
import YahooFinanceClass from 'yahoo-finance2';

// Create a singleton instance
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const yahooFinance = new (YahooFinanceClass as any)({ suppressNotices: ['yahooSurvey'] });

export { yahooFinance };
