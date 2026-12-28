const verifiedDemoAttempts = new Set();

export const paymentVerificationService = {
  verifyDemoPayment({ reference, explicitlySimulated }) {
    if (!explicitlySimulated) throw new Error('Demo QR payment was not explicitly confirmed.');
    if (!reference) throw new Error('Payment reference is required.');
    if (verifiedDemoAttempts.has(reference)) throw new Error('This demo payment reference was already confirmed.');
    verifiedDemoAttempts.add(reference);
    return {
      verified: true,
      source: 'Demo QR',
      gatewayTransactionId: `DEMO-VERIFIED-${reference}`,
    };
  },
  verifyGatewayPayment() {
    throw new Error('Real gateway payments require a trusted server webhook or verification API.');
  },
};
