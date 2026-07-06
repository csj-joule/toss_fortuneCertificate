import { AD_UNIT_ID } from "../lib/ads";

// 로컬 프리뷰용 배너 광고 플레이스홀더.
// 실제 앱인토스 프로젝트에서는 아래 내용을 @apps-in-toss/web-framework의
// <BannerAd adUnitId={AD_UNIT_ID} /> 로 교체하세요.
export default function BannerAdSlot() {
  return (
    <div className="banner-ad" aria-label="광고 영역">
      <span className="banner-ad-badge">AD</span>
      <span className="banner-ad-text">배너 광고 영역 ({AD_UNIT_ID})</span>
    </div>
  );
}
