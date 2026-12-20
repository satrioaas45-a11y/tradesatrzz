export const mockStrategies = [
  {
    id: 'STR-001',
    name: 'Breakout',
    description: 'Enter when price breaks through a key level with supporting volume.',
    rules: ['Wait for a candle to close outside the level', 'Place the stop loss on the other side of the level', 'Avoid breakouts during major news'],
  },
  {
    id: 'STR-002',
    name: 'Pullback',
    description: 'Enter in the direction of the trend after price retraces to a value area.',
    rules: ['The trend must be clear on a higher timeframe', 'Enter in the retracement area', 'Target at least 2R'],
  },
  {
    id: 'STR-003',
    name: 'Support and Resistance',
    description: 'Enter on price reactions at a tested support or resistance level.',
    rules: ['The level must be touched at least twice', 'Wait for candle confirmation', 'Do not enter in the middle of a range'],
  },
  {
    id: 'STR-004',
    name: 'Reversal',
    description: 'Enter when there are signs of a direction change after a long move.',
    rules: ['Look for a clear reversal pattern', 'Use a smaller position size', 'Exit quickly if the setup fails'],
  },
  {
    id: 'STR-005',
    name: 'Trend Following',
    description: 'Follow the dominant trend and hold the position while the trend lasts.',
    rules: ['Only trade in the direction of the trend', 'Use a trailing stop', 'Do not add to a losing position'],
  },
];