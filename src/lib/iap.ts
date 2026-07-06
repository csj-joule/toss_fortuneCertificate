// 인앱 결제(IAP) 어댑터.
// 로컬 프리뷰에서는 실제 결제 없이 confirm() 다이얼로그로 흉내만 냅니다.
// 실제 앱인토스 프로젝트에서는 이 파일의 구현부만 @apps-in-toss/web-framework의
// IAP API로 교체하면 됩니다 (예: 상품 결제 요청 / getPendingOrders / completeProductGrant,
// SDK 1.2.2+ 기준 구매 복원 플로우 포함). UI(index.tsx)는 이 파일의 함수 시그니처만 알면 되도록
// 분리해두었어요.

export const DETAIL_SKU = "fortune_detail_report";
export const DETAIL_PRICE_LABEL = "1,000원";

const STORAGE_PREFIX = "today-fortune:purchased:";

export interface PurchaseResult {
  success: boolean;
  reason?: string;
}

// 오늘 이미 구매했는지 확인 (실서비스에서는 서버/영수증 검증 또는
// getPendingOrders 등으로 엔타이틀먼트를 확인해야 합니다. localStorage는 프리뷰 전용 임시 저장소입니다.)
export function hasPurchasedToday(entitlementKey: string): boolean {
  try {
    return localStorage.getItem(STORAGE_PREFIX + entitlementKey) === "1";
  } catch {
    return false;
  }
}

// 결제 의사 확인(바텀시트로 "결제하기"를 눌렀는지)은 UI(index.tsx)에서 이미 끝난 뒤
// 호출되는 함수예요. 여기서는 실제 결제창 왕복만 흉내냅니다.
export async function purchaseDetailReport(entitlementKey: string): Promise<PurchaseResult> {
  // TODO(실제 연동): 아래 mock을 @apps-in-toss/web-framework의 결제 요청 API 호출로 교체하세요.
  // 예시 흐름:
  //   1) requestPayment({ sku: DETAIL_SKU }) 호출
  //   2) 결제 성공 콜백에서 completeProductGrant(orderId) 호출해 서버에 지급 완료 처리
  //   3) 앱 재실행 시에는 getPendingOrders()로 미지급 건이 있는지 확인해 복원
  await new Promise((resolve) => setTimeout(resolve, 500)); // 결제창 왕복 대기 흉내

  try {
    localStorage.setItem(STORAGE_PREFIX + entitlementKey, "1");
  } catch {
    // localStorage를 못 쓰는 환경이어도 이번 세션 안에서는 정상 동작하도록 성공 처리
  }

  return { success: true };
}
