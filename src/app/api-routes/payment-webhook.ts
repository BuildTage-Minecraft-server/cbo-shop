import { handlePaymentNotification } from "@/features/confirm-payment";

export function GET(request: Request): Promise<Response> {
  return handlePaymentNotification(request);
}

export function POST(request: Request): Promise<Response> {
  return handlePaymentNotification(request);
}
