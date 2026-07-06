# 오늘의 운세 증명서 (앱인토스 미니앱)

생년월일을 입력하면 오늘의 총운/재물운/애정운/건강운을 "운세 증명서" 형태로 보여주고,
시간대별 상세 풀이는 인앱 결제(IAP)로 잠금 해제하는 1인 개발 미니앱입니다.

이 저장소는 **바로 클릭해볼 수 있는 로컬 프로토타입**이자, 앱인토스(Apps in Toss)
정식 프로젝트에 옮겨 붙일 핵심 코드 3종을 함께 담고 있습니다.

## 1. 로컬에서 바로 실행해보기

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속 → 생년월일 입력 → 운세 증명서 확인 →
"상세 풀이 보기" 버튼으로 모의 결제(진짜 결제 아님, `confirm()` 다이얼로그) 흐름까지 체험할 수 있어요.

`vite.config.ts`, `index.html`, `src/main.tsx`는 로컬 미리보기 전용 껍데기이며,
실제 앱인토스 프로젝트에는 옮기지 않아도 됩니다.

## 2. 실제 앱인토스 프로젝트에 적용하기

```bash
npx create-ait-app today-fortune-cert
```

생성 질문에서:
- TDS 사용 → Y
- AI skills 추가 → Claude Code
- 예제 코드 추가 → 인앱 결제 선택

생성된 프로젝트에 **이 저장소의 파일들을 다음 위치에 덮어씌우세요.**

| 이 저장소의 파일 | 붙여넣을 위치 | 비고 |
|---|---|---|
| `granite.config.ts` | 프로젝트 루트 | `appName` 등 CLI가 생성한 값과 비교 후 병합 |
| `src/lib/fortune.ts` | `src/lib/fortune.ts` | 운세 로직 (순수 함수, 프레임워크 의존성 없음) |
| `src/lib/iap.ts` | `src/lib/iap.ts` | 결제 어댑터 — 실제 IAP SDK 연동 지점 |
| `src/lib/ads.ts` | `src/lib/ads.ts` | 광고 유닛 ID 상수 |
| `src/components/BannerAdSlot.tsx` | `src/components/BannerAdSlot.tsx` | 배너 광고 자리 — 실제 `BannerAd` 컴포넌트 연동 지점 |
| `src/pages/index.tsx` | `src/pages/index.tsx` | 화면 전체 |
| `src/styles.css` | `src/styles.css` | 실제 TDS 컴포넌트로 바꾼다면 대부분 대체됨 |

> 이 프로토타입의 UI는 TDS(Toss Design System) 컴포넌트 없이 순수 CSS로 톤앤매너만
> 흉내낸 것입니다. 정식 배포 전에는 버튼/인풋/바텀시트 등을 실제 `@apps-in-toss/tds-mobile`
> 컴포넌트로 교체하는 걸 권장해요.

### `src/lib/iap.ts` 를 실제 결제로 교체하기

지금은 `purchaseDetailReport()`가 `confirm()` 다이얼로그로 결제를 흉내만 냅니다.
실제 연동 시 이 함수 내부만 아래 흐름으로 바꾸면 UI(`index.tsx`)는 그대로 재사용할 수 있어요.

1. 상품 결제 요청 (`DETAIL_SKU`)
2. 결제 성공 콜백에서 지급 완료 처리 (`completeProductGrant`)
3. 앱 재실행 시 미지급 건 복원 (`getPendingOrders`, SDK 1.2.2+)

### `src/components/BannerAdSlot.tsx` 를 실제 배너 광고로 교체하기

상세 풀이를 아직 구매하지 않은 사용자에게만 결과 화면 하단에 배너 광고 자리가 보여요
(구매하면 광고 없이 깔끔한 화면을 보여주는 구조라 구매 유인도 겸해요). 지금은
자리만 차지하는 플레이스홀더이고, 실제 연동 시 아래처럼 교체하면 됩니다.

```tsx
import { BannerAd } from "@apps-in-toss/web-framework";
import { AD_UNIT_ID } from "../lib/ads";

export default function BannerAdSlot() {
  return <BannerAd adUnitId={AD_UNIT_ID} />;
}
```

`AD_UNIT_ID`는 앱인토스 콘솔의 '광고 관리'에서 발급받은 값으로 `src/lib/ads.ts`에서 교체하세요.

## 3. 콘솔에서 해야 할 일

1. **앱 등록**: 앱인토스 콘솔에서 `appName`을 `granite.config.ts`와 동일하게 등록
2. **사업자 정보 등록**: 인앱 결제를 쓰려면 사업자 정보 + 정산 정보 등록이 먼저 필요해요 (검토 2~3영업일)
3. **상품 등록**: '인앱 결제 > 상품 관리'에서 `fortune_detail_report` sku로 상품 등록 (판매가 1,000원)
   - 실제 등록한 sku가 다르다면 `src/lib/iap.ts`의 `DETAIL_SKU` 값을 맞춰주세요.
4. **광고 유닛 등록**: '광고 관리'에서 배너 광고 유닛을 발급받아 `src/lib/ads.ts`의 `AD_UNIT_ID` 값을 맞춰주세요.

## 4. 정식 프로젝트에서 빌드 및 테스트

```bash
npm install
npm run dev      # 로컬 개발 서버
npm run build     # .ait 파일 생성 → 콘솔에 업로드해서 테스트
```

인앱 결제는 샌드박스 앱에서 테스트 가능해요 (실제 결제 X). 소액 결제라도 실결제 테스트 시
환불 승인은 앱마켓 정책을 따릅니다.

## 5. 다음 단계로 추가하면 좋은 것

- **공유 리워드**: 결과 화면에 "친구에게 공유하고 보상받기" 버튼 → `contactsViral` 연동
- **구독 상품**: 매일 아침 푸시로 운세를 보내주는 프리미엄 구독 (`IAP` 구독 API)
- **구매 복원**: 기기를 바꿔도 결제 내역이 유지되도록 `getPendingOrders` / `completeProductGrant` 연동 (SDK 1.2.2+)

## 6. 운세 로직 커스터마이징

`src/lib/fortune.ts`의 `TOTAL_TEXTS`, `MONEY_TEXTS`, `LOVE_TEXTS`, `HEALTH_TEXTS`,
`OVERALL_DETAILS`, `ADVICE_POOL`, `CAUTION_POOL`, `TIME_MORNING/AFTERNOON/EVENING` 배열에
문구를 추가할수록 같은 생년월일이라도 더 다양한 결과가 나와요. 지금은 각 3~7개씩만 있어서
콘텐츠를 20~30개씩 늘리는 게 재방문율을 위한 다음 작업이에요.

결과는 "생년월일 + 오늘 날짜"를 시드로 결정론적으로 계산돼요(`src/lib/fortune.ts`의 해시 함수).
그래서 같은 사람이 같은 날 다시 열어도 같은 결과가 나오고, 날짜가 바뀌면 자연스럽게 새 운세가
나옵니다. 서버 없이도 "매일 바뀌는 느낌"을 낼 수 있는 구조예요.
