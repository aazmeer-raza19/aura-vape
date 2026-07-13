export interface StorePaymentDetails {
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankName: string;
  whatsappNumber: string;
  whatsappDisplay: string;
}

function formatWhatsappDisplay(number: string) {
  const digits = number.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  return number;
}

export function getStorePaymentDetails(): StorePaymentDetails {
  const whatsappNumber = process.env.STORE_WHATSAPP_NUMBER ?? "923001234567";

  return {
    bankAccountTitle: process.env.STORE_BANK_ACCOUNT_TITLE ?? "AURA VAPE",
    bankAccountNumber: process.env.STORE_BANK_ACCOUNT_NUMBER ?? "0000000000000000",
    bankName: process.env.STORE_BANK_NAME ?? "Your Bank Name",
    whatsappNumber,
    whatsappDisplay: formatWhatsappDisplay(whatsappNumber),
  };
}

export function buildWhatsappPaymentLink(
  details: StorePaymentDetails,
  orderNumber: string,
  total: number,
) {
  const phone = details.whatsappNumber.replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hi AURA VAPE, I placed order ${orderNumber} (Total: Rs. ${total}). I have sent the payment screenshot. Please verify.`,
  );

  return `https://wa.me/${phone}?text=${message}`;
}
