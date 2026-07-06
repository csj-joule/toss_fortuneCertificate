// 배너 광고 어댑터.
// 로컬 프리뷰에서는 실제 광고 SDK 없이 자리만 차지하는 플레이스홀더를 보여줍니다.
// 실제 앱인토스 프로젝트에서는 src/components/BannerAdSlot.tsx 안의 플레이스홀더를
// `@apps-in-toss/web-framework`의 `BannerAd` 컴포넌트로 교체하면 됩니다.
//
// 예시:
//   import { BannerAd } from "@apps-in-toss/web-framework";
//   <BannerAd adUnitId={AD_UNIT_ID} />
//
// adUnitId는 앱인토스 콘솔의 '광고 관리'에서 발급받아 교체하세요.

export const AD_UNIT_ID = "REPLACE_WITH_YOUR_AD_UNIT_ID";
