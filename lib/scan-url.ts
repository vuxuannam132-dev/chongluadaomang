/** Dựng kết quả quét URL từ bằng chứng thu được. Không tự thêm thông tin chưa kiểm tra. */
import type { ScanResult } from './ai'
import { mergeVerdict, type DomainDissection } from './domain-analyzer'

type Verdict = DomainDissection['verdict']

const SUSPICIOUS_RISK = { min: 35, max: 74 }
const SAFE_RISK_MAX = 25
const DANGEROUS_RISK_MIN = 75

const ACTIONS: Record<Verdict, string[]> = {
  DANGEROUS: [
    'Đóng trang, không đăng nhập, không nạp tiền, không tải tệp',
    'Nếu đã nhập mật khẩu hoặc OTP: đổi mật khẩu và gọi ngân hàng ngay',
    'Báo cho người thân để họ không bấm vào địa chỉ này',
  ],
  SUSPICIOUS: [
    'Đối chiếu địa chỉ với kênh chính thức trước khi đăng nhập',
    'Chưa nhập mật khẩu, OTP hay thông tin thẻ',
    'Không chuyển tiền đặt cọc qua trang này',
  ],
  SAFE: [
    'Vẫn kiểm tra kỹ thanh địa chỉ trước khi đăng nhập',
    'Không đưa OTP cho bất kỳ ai',
    'Quét lại nếu trang bỗng đòi chuyển tiền hoặc cài ứng dụng',
  ],
}

const HEADLINES: Record<Verdict, string> = {
  DANGEROUS: '⛔ NGUY HIỂM: Có bằng chứng rõ ràng, không nên truy cập',
  SUSPICIOUS: '⚠️ CẦN CHÚ Ý: Chưa đủ căn cứ để tin trang này',
  SAFE: '✓ Chưa thấy dấu hiệu lừa đảo',
}

export function riskForVerdict(verdict: Verdict, risk: number): number {
  if (verdict === 'DANGEROUS') return Math.max(DANGEROUS_RISK_MIN, risk)
  if (verdict === 'SAFE') return Math.min(SAFE_RISK_MAX, risk)
  return Math.min(SUSPICIOUS_RISK.max, Math.max(SUSPICIOUS_RISK.min, risk))
}

function summarize(dissection: DomainDissection): string {
  const reasons = dissection.criteria.filter((c) => c.points < 0).slice(0, 2)
  if (reasons.length) return reasons.map((c) => c.detail).join(' ')
  if (dissection.verdict === 'SUSPICIOUS') return 'Không đọc được nội dung trang nên chưa thể xác nhận an toàn.'
  return 'Đã kiểm tra địa chỉ, danh sách đen và nội dung trang; chưa thấy hành vi gài bẫy. Đây không phải bảo đảm tuyệt đối.'
}

export function buildUrlResult(
  dissection: DomainDissection,
  technical: Omit<ScanResult['technicalDetails'], 'inputType'>
): ScanResult {
  const { verdict } = dissection
  return {
    verdict,
    riskScore: riskForVerdict(verdict, 100 - dissection.computedScore),
    simpleSummary: { headline: HEADLINES[verdict], twoLineSummary: summarize(dissection), actionItems: ACTIONS[verdict] },
    technicalDetails: { inputType: 'URL', ...technical },
    contextMismatch: {
      detected: Boolean(dissection.impersonatedBrand),
      claimedIdentity: dissection.impersonatedBrand ?? undefined,
      mismatchExplanation: dissection.impersonatedBrand
        ? `Địa chỉ không thuộc sở hữu chính thức của ${dissection.impersonatedBrand}.`
        : undefined,
      newsEvidence: [],
    },
    scamCategory: dissection.isGambling ? 'GAMBLING_FRAUD' : verdict === 'SAFE' ? 'UNKNOWN' : 'PHISHING',
  }
}

/** Gộp ý kiến AI vào kết quả theo bằng chứng. Số liệu kỹ thuật giữ nguyên, không lấy từ AI. */
export function applyAiOpinion(base: ScanResult, dissection: DomainDissection, ai: ScanResult): ScanResult {
  const verdict = mergeVerdict(dissection, ai.verdict)
  const agrees = ai.verdict === verdict
  return {
    ...base,
    verdict,
    riskScore: riskForVerdict(verdict, agrees ? ai.riskScore : base.riskScore),
    simpleSummary: agrees
      ? ai.simpleSummary
      : verdict === dissection.verdict
        ? base.simpleSummary
        : { headline: HEADLINES[verdict], twoLineSummary: base.simpleSummary.twoLineSummary, actionItems: ACTIONS[verdict] },
    scamCategory: dissection.isGambling ? 'GAMBLING_FRAUD' : verdict === 'SAFE' ? 'UNKNOWN' : ai.scamCategory !== 'UNKNOWN' ? ai.scamCategory : base.scamCategory,
  }
}
