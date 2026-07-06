import { useMemo, useState } from "react";
import {
  BirthInfo,
  CalendarType,
  DetailReport,
  FortuneResult,
  birthKey,
  getDailyFortune,
  getDetailReport,
} from "../lib/fortune";
import { DETAIL_PRICE_LABEL, hasPurchasedToday, purchaseDetailReport } from "../lib/iap";
import BannerAdSlot from "../components/BannerAdSlot";
import "../styles.css";

type Step = "input" | "result";

const CURRENT_YEAR = new Date().getFullYear();

function isValidDate(year: number, month: number, day: number): boolean {
  if (!year || !month || !day) return false;
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}

export default function TodayFortunePage() {
  const [step, setStep] = useState<Step>("input");
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [calendarType, setCalendarType] = useState<CalendarType>("solar");
  const [gender, setGender] = useState<"male" | "female" | "unknown">("unknown");
  const [error, setError] = useState<string | null>(null);

  const [birth, setBirth] = useState<BirthInfo | null>(null);
  const [result, setResult] = useState<FortuneResult | null>(null);
  const [detail, setDetail] = useState<DetailReport | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [showPurchaseSheet, setShowPurchaseSheet] = useState(false);

  const today = useMemo(() => new Date(), []);

  const displayName = name.trim().length > 0 ? name.trim() : "회원";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const y = Number(year);
    const m = Number(month);
    const d = Number(day);

    if (!isValidDate(y, m, d)) {
      setError("생년월일을 다시 확인해주세요.");
      return;
    }
    if (y < 1900 || y > CURRENT_YEAR) {
      setError(`연도는 1900~${CURRENT_YEAR} 사이로 입력해주세요.`);
      return;
    }

    setError(null);

    const info: BirthInfo = { year: y, month: m, day: d, calendarType, gender };
    const fortune = getDailyFortune(info, today);
    const key = `${birthKey(info)}::${today.toDateString()}`;
    const alreadyPurchased = hasPurchasedToday(key);

    setBirth(info);
    setResult(fortune);
    setDetail(alreadyPurchased ? getDetailReport(info, today) : null);
    setUnlocked(alreadyPurchased);
    setStep("result");
  }

  async function handleConfirmPurchase() {
    if (!birth) return;
    setPurchasing(true);
    setPurchaseError(null);

    const key = `${birthKey(birth)}::${today.toDateString()}`;
    const res = await purchaseDetailReport(key);

    if (res.success) {
      setDetail(getDetailReport(birth, today));
      setUnlocked(true);
      setShowPurchaseSheet(false);
    } else {
      setPurchaseError(res.reason ?? "결제가 완료되지 않았어요.");
    }
    setPurchasing(false);
  }

  function handleReset() {
    setStep("input");
    setResult(null);
    setDetail(null);
    setUnlocked(false);
    setPurchaseError(null);
    setShowPurchaseSheet(false);
  }

  return (
    <div className="page">
      {step === "input" && (
        <form className="card input-card" onSubmit={handleSubmit}>
          <p className="eyebrow">오늘의 운세 증명서</p>
          <h1>생년월일을 알려주세요</h1>
          <p className="subtitle">오늘의 총운·재물운·애정운·건강운을 확인해요</p>

          <label className="field">
            <span>이름 (선택)</span>
            <input
              type="text"
              placeholder="홍길동"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={10}
            />
          </label>

          <div className="field">
            <span>생년월일</span>
            <div className="date-row">
              <input
                type="number"
                inputMode="numeric"
                placeholder="년(YYYY)"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="월"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="일"
                value={day}
                onChange={(e) => setDay(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <span>양력 / 음력</span>
            <div className="segmented">
              <button
                type="button"
                className={calendarType === "solar" ? "active" : ""}
                onClick={() => setCalendarType("solar")}
              >
                양력
              </button>
              <button
                type="button"
                className={calendarType === "lunar" ? "active" : ""}
                onClick={() => setCalendarType("lunar")}
              >
                음력
              </button>
            </div>
          </div>

          <div className="field">
            <span>성별 (선택)</span>
            <div className="segmented">
              <button
                type="button"
                className={gender === "female" ? "active" : ""}
                onClick={() => setGender("female")}
              >
                여성
              </button>
              <button
                type="button"
                className={gender === "male" ? "active" : ""}
                onClick={() => setGender("male")}
              >
                남성
              </button>
              <button
                type="button"
                className={gender === "unknown" ? "active" : ""}
                onClick={() => setGender("unknown")}
              >
                선택 안함
              </button>
            </div>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="primary-btn">
            오늘의 운세 보기
          </button>
        </form>
      )}

      {step === "result" && result && (
        <div className="card cert-card">
          <div className="cert-header">
            <p className="eyebrow">FORTUNE CERTIFICATE</p>
            <h1>{result.dateLabel}</h1>
            <p className="subtitle">{displayName}님의 오늘의 운세</p>
          </div>

          <div className="score-hero">
            <div className="score-ring" style={{ ["--pct" as string]: result.score.total }}>
              <span className="score-num">{result.score.total}</span>
              <span className="score-label">총운</span>
            </div>
            <p className="headline">{result.headline}</p>
          </div>

          <div className="lucky-row">
            <div className="lucky-item">
              <span className="lucky-label">행운의 색</span>
              <span className="lucky-value">{result.luckyColor}</span>
            </div>
            <div className="lucky-item">
              <span className="lucky-label">행운의 숫자</span>
              <span className="lucky-value">{result.luckyNumber}</span>
            </div>
            <div className="lucky-item">
              <span className="lucky-label">행운의 방향</span>
              <span className="lucky-value">{result.luckyDirection}</span>
            </div>
          </div>

          <div className="category-list">
            <CategoryRow label="재물운" emoji="💰" score={result.score.money} text={result.text.money} />
            <CategoryRow label="애정운" emoji="💗" score={result.score.love} text={result.text.love} />
            <CategoryRow label="건강운" emoji="🌿" score={result.score.health} text={result.text.health} />
          </div>

          <div className="divider" />

          {!unlocked && (
            <div className="lock-card">
              <p className="lock-title">🔒 시간대별 상세 풀이</p>
              <p className="lock-desc">
                아침·오후·저녁 시간대별 흐름과 오늘의 조언, 주의사항까지 자세히 확인해보세요.
              </p>
              <button className="primary-btn" onClick={() => setShowPurchaseSheet(true)}>
                상세 풀이 보기 ({DETAIL_PRICE_LABEL})
              </button>
              {purchaseError && <p className="error-text">{purchaseError}</p>}
            </div>
          )}

          {unlocked && detail && (
            <div className="detail-card">
              <p className="detail-title">📜 상세 풀이</p>
              <p className="detail-overall">{detail.overall}</p>

              <div className="time-grid">
                <TimeBlock label="아침 (06-11시)" text={detail.byTime.morning} />
                <TimeBlock label="오후 (12-17시)" text={detail.byTime.afternoon} />
                <TimeBlock label="저녁 (18-23시)" text={detail.byTime.evening} />
              </div>

              <div className="detail-sub">
                <p>
                  <strong>💰 재물운</strong> {detail.money}
                </p>
                <p>
                  <strong>💗 애정운</strong> {detail.love}
                </p>
                <p>
                  <strong>🌿 건강운</strong> {detail.health}
                </p>
              </div>

              <div className="advice-box">
                <p>
                  <strong>오늘의 조언</strong> {detail.advice}
                </p>
                <p>
                  <strong>주의할 점</strong> {detail.caution}
                </p>
              </div>
            </div>
          )}

          {!unlocked && <BannerAdSlot />}

          <button className="ghost-btn" onClick={handleReset}>
            다른 생년월일로 다시 보기
          </button>
        </div>
      )}

      {showPurchaseSheet && (
        <div className="sheet-overlay" onClick={() => !purchasing && setShowPurchaseSheet(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <p className="sheet-title">오늘의 운세 상세 풀이</p>
            <p className="sheet-desc">
              아침·오후·저녁 시간대별 흐름, 오늘의 조언과 주의사항을 모두 확인할 수 있어요.
            </p>
            <div className="sheet-price-row">
              <span>결제 금액</span>
              <strong>{DETAIL_PRICE_LABEL}</strong>
            </div>
            <button className="primary-btn" onClick={handleConfirmPurchase} disabled={purchasing}>
              {purchasing ? "결제 진행 중..." : `${DETAIL_PRICE_LABEL} 결제하기`}
            </button>
            <button
              className="ghost-btn"
              onClick={() => setShowPurchaseSheet(false)}
              disabled={purchasing}
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryRow({
  label,
  emoji,
  score,
  text,
}: {
  label: string;
  emoji: string;
  score: number;
  text: string;
}) {
  return (
    <div className="category-row">
      <div className="category-top">
        <span className="category-name">
          {emoji} {label}
        </span>
        <span className="category-score">{score}점</span>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${score}%` }} />
      </div>
      <p className="category-text">{text}</p>
    </div>
  );
}

function TimeBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="time-block">
      <p className="time-label">{label}</p>
      <p className="time-text">{text}</p>
    </div>
  );
}
