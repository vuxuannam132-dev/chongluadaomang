/** Dựng kết quả quét URL từ bằng chứng thu được. Không tự thêm thông tin chưa kiểm tra. */
import type { ScanResult } from './ai'
import type { DomainDissection } from './domain-analyzer'

type Verdict = DomainDissection['verdict']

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
    riskScore: 100 - dissection.computedScore,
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
