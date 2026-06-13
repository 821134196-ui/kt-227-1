export interface RefundRule {
  minDays: number;
  maxDays: number;
  refundRate: number;
  description: string;
}

export const REFUND_RULES: RefundRule[] = [
  {
    minDays: 7,
    maxDays: Infinity,
    refundRate: 1.0,
    description: '开课前7天及以上，全额退款',
  },
  {
    minDays: 3,
    maxDays: 7,
    refundRate: 0.8,
    description: '开课前3-7天，退款80%',
  },
  {
    minDays: 1,
    maxDays: 3,
    refundRate: 0.5,
    description: '开课前1-3天，退款50%',
  },
  {
    minDays: 0,
    maxDays: 1,
    refundRate: 0,
    description: '开课后，不予退款',
  },
];

export const calculateRefundAmount = (originalAmount: number, scheduleStartTime: Date): { amount: number; rule: RefundRule } => {
  const now = new Date();
  const diffMs = scheduleStartTime.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  for (const rule of REFUND_RULES) {
    if (diffDays >= rule.minDays && diffDays < rule.maxDays) {
      const refundAmount = Math.round(originalAmount * rule.refundRate * 100) / 100;
      return { amount: refundAmount, rule };
    }
  }

  const lastRule = REFUND_RULES[REFUND_RULES.length - 1];
  return {
    amount: Math.round(originalAmount * lastRule.refundRate * 100) / 100,
    rule: lastRule,
  };
};
