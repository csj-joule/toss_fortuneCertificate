// 앱인토스(AiT) Granite 프레임워크 설정 파일.
// `npx create-ait-app today-fortune-cert` 로 생성한 실제 프로젝트의
// granite.config.ts 를 이 내용으로 덮어써서 사용하세요.
// (CLI 버전에 따라 필드가 달라질 수 있으니, 생성 직후 파일과 한 번 대조해보세요.)

import { defineConfig } from "@granite-js/react-native/config";

export default defineConfig({
  // 앱인토스 콘솔에 등록한 앱 이름과 반드시 동일해야 해요.
  appName: "today-fortune-cert",
  scheme: "today-fortune-cert",

  // 콘솔 > 앱 정보에 노출되는 기본 정보
  displayName: "오늘의 운세 증명서",

  webViewProps: {
    // 인앱 결제 등 네이티브 브릿지를 쓰는 미니앱이므로 true 권장
    bounces: false,
  },

  outdir: "dist",
});
