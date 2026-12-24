/** Toàn bộ nội dung chữ của trang "Kiểm chứng nào!". */

export type Tone = 'emerald' | 'amber' | 'coral' | 'blue' | 'purple' | 'cyan'

export const HASHTAGS = [
  '#KIEMCHUNGNAO', '#SOISANGSUTHAT', '#PHONGCHONGLUADAO', '#KHONGVOITIN',
  '#KHONGBAMBUA', '#GIUKINOTP', '#DUNG5GIAY',
]

export const HERO_STATS = [
  { value: '6', label: 'chiêu trò công nghệ cao' },
  { value: '4', label: 'kịch bản nhập vai' },
  { value: '10', label: 'câu trắc nghiệm' },
]

// ---------------------------------------------------------------------------
// Dấu hiệu lừa đảo
// ---------------------------------------------------------------------------
export type TrickGroup = 'gia-danh' | 'tai-chinh' | 'cong-nghe'

export const TRICK_FILTERS: Array<{ id: TrickGroup | 'all'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'gia-danh', label: 'Giả danh' },
  { id: 'tai-chinh', label: 'Mồi tiền' },
  { id: 'cong-nghe', label: 'Bẫy công nghệ' },
]

export interface ScamTrick {
  id: string
  group: TrickGroup
  tone: Tone
  title: string
  bait: string
  signs: string[]
  remember: string
}

export const SCAM_TRICKS: ScamTrick[] = [
  {
    id: 'co-quan', group: 'gia-danh', tone: 'amber',
    title: 'Giả danh công an, ngân hàng, điện lực',
    bait: '“Anh/chị đang liên quan một đường dây rửa tiền. Giữ máy và không được nói với ai.”',
    signs: [
      'Hù dọa rửa tiền, ma túy, phạt nguội, khóa tài khoản',
      'Ép cài ứng dụng lạ (.apk) để “định danh” hoặc “cập nhật hóa đơn”',
      'Cấm bạn kể cho người thân',
    ],
    remember: 'Cơ quan nhà nước không làm việc hay gửi lệnh bắt qua điện thoại, Zalo.',
  },
  {
    id: 'viec-nhe', group: 'tai-chinh', tone: 'blue',
    title: 'Việc nhẹ lương cao, học bổng ảo',
    bait: '“Chỉ cần bấm like, chốt đơn tại nhà. Nhận 500k mỗi ngày!”',
    signs: [
      'Trả tiền thật cho vài đơn nhỏ để tạo lòng tin',
      'Sau đó đòi nạp số tiền lớn mới cho rút',
      'Báo trúng học bổng, quà tặng nhưng thu “phí hồ sơ” trước',
    ],
    remember: 'Việc nào bắt nộp tiền trước mới được nhận lương đều là lừa đảo.',
  },
  {
    id: 'deepfake', group: 'gia-danh', tone: 'purple',
    title: 'Giả người thân bằng Deepfake',
    bait: '“Mẹ ơi con đang cấp cứu, chuyển gấp cho con 20 triệu!”',
    signs: [
      'Tài khoản người quen bị chiếm rồi nhắn mượn tiền gấp',
      'Video call đúng mặt, đúng giọng nhưng chập chờn và tắt nhanh',
      'Số tài khoản nhận tiền không trùng tên người thân',
    ],
    remember: 'Tắt máy, gọi lại bằng số di động thường để xác nhận.',
  },
  {
    id: 'dau-tu', group: 'tai-chinh', tone: 'cyan',
    title: 'Sàn đầu tư, tiền ảo lãi “khủng”',
    bait: '“Chuyên gia đọc lệnh, cam kết lãi 30% mỗi tuần, bao lỗ.”',
    signs: [
      'Cam kết lợi nhuận cao, không rủi ro',
      'Kéo vào nhóm kín đầy người “khoe lãi”',
      'Rút tiền thì bị đòi thêm thuế, phí mở khóa',
    ],
    remember: 'Không khoản đầu tư thật nào dám cam kết lãi cao mà không rủi ro.',
  },
  {
    id: 'sms', group: 'cong-nghe', tone: 'coral',
    title: 'Tin nhắn giả thương hiệu ngân hàng',
    bait: '“Tài khoản của quý khách bị khóa. Xác minh ngay tại vietbank-xacthuc.top”',
    signs: [
      'Tin nhắn chèn chung luồng với tin thật (trạm phát sóng giả)',
      'Đường link đuôi lạ, sai vài ký tự',
      'Trang mở ra đòi mật khẩu và mã OTP',
    ],
    remember: 'Ngân hàng không gửi link yêu cầu đăng nhập hay nhập OTP.',
  },
  {
    id: 'apk', group: 'cong-nghe', tone: 'emerald',
    title: 'Ứng dụng .apk chiếm quyền điện thoại',
    bait: '“Cài app VNeID bản mới theo link này để được hỗ trợ nhanh.”',
    signs: [
      'Tải app ngoài CH Play / App Store',
      'App đòi quyền Trợ năng (Accessibility), đọc SMS',
      'Máy nóng, tự mở ứng dụng, màn hình đơ bất thường',
    ],
    remember: 'Chỉ cài ứng dụng từ kho chính thức, không cấp quyền Trợ năng cho app lạ.',
  },
]

// ---------------------------------------------------------------------------
// Soi Thật / Giả
// ---------------------------------------------------------------------------
export const REAL_SITE_FACTS = [
  'Tên miền kết thúc bằng .gov.vn, chỉ cấp cho cơ quan Nhà nước.',
  'Không bắt tải tệp lạ (.apk, .exe).',
  'Đăng nhập qua Căn cước công dân hoặc VNeID chính thức.',
]

export interface SiteClue {
  id: 'url' | 'lock' | 'urgent' | 'apk' | 'otp'
  name: string
  explain: string
}

export const FAKE_SITE_CLUES: SiteClue[] = [
  { id: 'url', name: 'Tên miền nhái', explain: 'Đuôi thật là .gov.vn. “-chinhphu-vn.org” chỉ là tên miền thường, ai cũng mua được.' },
  { id: 'lock', name: 'Không mã hóa', explain: 'Địa chỉ dùng http và bị báo “Không an toàn”. Dữ liệu bạn nhập có thể bị đọc trộm. Lưu ý: có ổ khóa cũng chưa chắc là thật.' },
  { id: 'urgent', name: 'Hối thúc, đe dọa', explain: 'Đồng hồ đếm ngược và lời dọa khóa hồ sơ nhằm làm bạn hoảng, không kịp suy nghĩ.' },
  { id: 'apk', name: 'Bắt tải tệp .apk', explain: 'Tệp cài ngoài kho ứng dụng có thể là mã độc chiếm quyền điện thoại.' },
  { id: 'otp', name: 'Đòi mật khẩu, OTP', explain: 'Cổng dịch vụ công không bao giờ hỏi mật khẩu ngân hàng hay mã OTP của bạn.' },
]

// ---------------------------------------------------------------------------
// Quy tắc vàng
// ---------------------------------------------------------------------------
export const RULE_3D = [
  {
    title: 'Đừng tin ngay', tone: 'emerald' as Tone,
    points: [
      'Cuộc gọi video có thể là Deepfake: giả được cả mặt lẫn giọng người thân, công an.',
      'Xác minh chéo: có người nhắn mượn tiền gấp thì gọi lại bằng số di động, không gọi qua app.',
      'Bỏ qua lời mời “việc nhẹ lương cao”, trúng thưởng, đầu tư sinh lời bất thường.',
    ],
  },
  {
    title: 'Đừng bấm bừa', tone: 'amber' as Tone,
    points: [
      'Không mở link lạ báo khóa tài khoản, phạt nguội hay nhận quà.',
      'Soi tên miền: trang giả thường chỉ sai vài ký tự.',
      'Không cài tệp .apk, không cấp quyền thiết bị theo lời người lạ.',
    ],
  },
  {
    title: 'Đừng cung cấp', tone: 'coral' as Tone,
    points: [
      'Không đưa OTP, mã PIN cho bất kỳ ai, kể cả người xưng công an, ngân hàng.',
      'Không đăng công khai ảnh CCCD, thẻ ngân hàng, vé máy bay.',
      'Bật xác thực 2 lớp (2FA) cho email và mạng xã hội.',
    ],
  },
]

export const RULE_TAC_TIM_TU = [
  { word: 'TẮC', meaning: 'Tạm dừng 5 giây', detail: 'Hít thở trước mọi tin nhắn hối chuyển tiền hay dọa khóa tài khoản. Kẻ gian cần bạn hoảng loạn.' },
  { word: 'TÌM', meaning: 'Tìm cách kiểm chứng', detail: 'Gọi số thường cho người thân, tra tên miền chính thức, hỏi người xung quanh.' },
  { word: 'TỪ', meaning: 'Từ chối và chặn', detail: 'Không đưa OTP, không tải tệp lạ, chặn ngay tài khoản nghi vấn.' },
]

export const RULE_4B = [
  { code: 'B1', title: 'Bít đường tiền', detail: 'Khóa thẻ, khóa ngân hàng điện tử: gọi tổng đài in mặt sau thẻ hoặc khóa trong app chính thức.' },
  { code: 'B2', title: 'Bẻ khóa kết nối', detail: 'Lỡ cài .apk hoặc cấp quyền lạ: bật Chế độ máy bay, tắt Wi-Fi để cắt điều khiển từ xa.' },
  { code: 'B3', title: 'Bảo vệ tài khoản', detail: 'Dùng thiết bị sạch đổi mật khẩu email, mạng xã hội, ngân hàng và đăng xuất khỏi mọi thiết bị.' },
  { code: 'B4', title: 'Báo cơ quan chức năng', detail: 'Giữ ảnh tin nhắn, số điện thoại, số tài khoản, biên lai rồi trình báo Công an phường/xã.' },
]

export interface TimedStep { endsAt: number; title: string; detail: string }

export const GOLDEN_MINUTE: TimedStep[] = [
  { endsAt: 15, title: 'Ngắt kết nối ngay', detail: 'Bật Chế độ máy bay, tắt Wi-Fi và 4G/5G để cắt quyền điều khiển từ xa.' },
  { endsAt: 30, title: 'Bít đường tiền', detail: 'Mượn máy khác gọi tổng đài ngân hàng (số mặt sau thẻ) để khóa thẻ, khóa tài khoản.' },
  { endsAt: 45, title: 'Đổi mật khẩu trên máy sạch', detail: 'Đổi mật khẩu Email, Facebook, Zalo, ngân hàng; đăng xuất khỏi tất cả thiết bị.' },
  { endsAt: 60, title: 'Lưu bằng chứng, báo Công an', detail: 'Chụp tin nhắn, số tài khoản, biên lai và trình báo Công an phường/xã gần nhất.' },
]

// ---------------------------------------------------------------------------
// Kịch bản nhập vai
// ---------------------------------------------------------------------------
export interface ScenarioNode {
  messages: string[]
  choices?: Array<{ label: string; next: string }>
  outcome?: 'safe' | 'lost'
  lesson?: string
}

export interface Scenario {
  id: string
  title: string
  channel: string
  contact: string
  start: string
  nodes: Record<string, ScenarioNode>
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'cong-an', title: 'Cuộc gọi “công an”', channel: 'Cuộc gọi thoại', contact: '“Cán bộ điều tra”', start: 'a',
    nodes: {
      a: {
        messages: ['Chào anh/chị. Tên của anh/chị xuất hiện trong chuyên án rửa tiền.', 'Yêu cầu giữ bí mật tuyệt đối. Anh/chị hợp tác chứ?'],
        choices: [
          { label: 'Dạ vâng, tôi cần làm gì ạ?', next: 'b' },
          { label: 'Tôi sẽ tự đến Công an phường hỏi.', next: 'safe' },
        ],
      },
      b: {
        messages: ['Cài ứng dụng “Bộ Công An.apk” theo link tôi gửi để xác minh tài sản.'],
        choices: [
          { label: 'Cài đặt và cấp quyền', next: 'lost' },
          { label: 'Không cài. Cúp máy và gọi người nhà.', next: 'safe' },
        ],
      },
      safe: { messages: ['Bạn cúp máy. Công an phường xác nhận không có chuyên án nào.'], outcome: 'safe', lesson: 'Công an làm việc bằng giấy mời tại trụ sở, không điều tra qua điện thoại và không bắt cài app.' },
      lost: { messages: ['Ứng dụng đọc được SMS và tự chuyển tiền trong tài khoản.'], outcome: 'lost', lesson: 'Cuộc gọi hù dọa + yêu cầu giữ bí mật + cài app lạ là ba dấu hiệu đỏ.' },
    },
  },
  {
    id: 'cong-tac-vien', title: 'Tuyển cộng tác viên', channel: 'Tin nhắn Zalo', contact: '“HR sàn TMĐT”', start: 'a',
    nodes: {
      a: {
        messages: ['Bạn ơi, bên mình tuyển CTV chốt đơn online, lương 300–500k/ngày 💰', 'Làm thử đơn 100k, hoàn ngay 130k nha!'],
        choices: [
          { label: 'Làm thử xem sao', next: 'b' },
          { label: 'Từ chối và chặn', next: 'safe' },
        ],
      },
      b: {
        messages: ['Đã hoàn 130k ✅ Uy tín chưa nè!', 'Đơn VIP 15 triệu, hoa hồng 40%. Phải làm đủ 3 đơn mới được rút.'],
        choices: [
          { label: 'Nạp 15 triệu', next: 'lost' },
          { label: 'Dừng lại, không nạp thêm', next: 'safe' },
        ],
      },
      safe: { messages: ['Bạn chặn tài khoản và báo cáo nhóm lừa đảo.'], outcome: 'safe', lesson: 'Khoản hoàn nhỏ lúc đầu là mồi câu. Việc thật không bắt bạn ứng tiền.' },
      lost: { messages: ['“Bạn thao tác sai, nạp thêm 30 triệu để mở khóa.” Tiền không bao giờ quay lại.'], outcome: 'lost', lesson: 'Càng nạp để “gỡ” càng mất. Dừng ngay, giữ bằng chứng và trình báo.' },
    },
  },
  {
    id: 'nguoi-than', title: 'Người thân mượn tiền', channel: 'Video call Messenger', contact: '“Em họ”', start: 'a',
    nodes: {
      a: {
        messages: ['(Video 5 giây, đúng mặt em, tiếng rè) “Anh ơi mạng yếu quá…”', 'Em bị tai nạn, anh chuyển 20 triệu vào STK này giúp em, gấp lắm!'],
        choices: [
          { label: 'Thấy mặt rồi, chuyển luôn', next: 'lost' },
          { label: 'Hỏi một chuyện chỉ hai người biết', next: 'b' },
        ],
      },
      b: {
        messages: ['Anh hỏi gì kỳ vậy, đang cấp cứu mà! Chuyển trước đi rồi nói sau.'],
        choices: [
          { label: 'Tắt máy, gọi số di động của em', next: 'safe' },
          { label: 'Thôi chuyển một nửa vậy', next: 'lost' },
        ],
      },
      safe: { messages: ['Em họ bắt máy, đang ngồi học và không hề bị tai nạn.'], outcome: 'safe', lesson: 'Mặt và giọng đều có thể làm giả. Kênh xác minh phải do chính bạn chọn.' },
      lost: { messages: ['Tài khoản nhận tiền đứng tên người lạ. Facebook của em đã bị chiếm.'], outcome: 'lost', lesson: 'Gấp gáp + số tài khoản không trùng tên = dừng lại và gọi lại.' },
    },
  },
  {
    id: 'dien-luc', title: 'Nhân viên “điện lực”', channel: 'SMS + cuộc gọi', contact: '“Điện lực khu vực”', start: 'a',
    nodes: {
      a: {
        messages: ['[EVN] Quý khách nợ cước, sẽ cắt điện sau 2 giờ. Xem hóa đơn: evn-thanhtoan.cc'],
        choices: [
          { label: 'Bấm link xem hóa đơn', next: 'b' },
          { label: 'Tự mở app điện lực chính thức để tra', next: 'safe' },
        ],
      },
      b: {
        messages: ['Trang yêu cầu đăng nhập ngân hàng và nhập mã OTP để thanh toán 87.000đ.'],
        choices: [
          { label: 'Nhập OTP cho nhanh, có 87k thôi', next: 'lost' },
          { label: 'Đóng trang, đổi mật khẩu ngân hàng', next: 'safe' },
        ],
      },
      safe: { messages: ['Bạn kiểm tra trên kênh chính thức và giữ an toàn tài khoản.'], outcome: 'safe', lesson: 'Luôn tự vào kênh chính thức, đừng đi theo link người khác gửi.' },
      lost: { messages: ['Mã OTP đó thực ra xác nhận lệnh chuyển toàn bộ số dư.'], outcome: 'lost', lesson: 'Số tiền nhỏ chỉ là cớ. OTP là chìa khóa két sắt của bạn.' },
    },
  },
]

// ---------------------------------------------------------------------------
// Trắc nghiệm
// ---------------------------------------------------------------------------
export interface QuizQuestion { prompt: string; options: string[]; answer: number; explain: string }

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { prompt: 'Người tự xưng công an gọi điện, yêu cầu bạn giữ bí mật và chuyển tiền “để xác minh”. Bạn làm gì?', options: ['Chuyển một ít để chứng minh trong sạch', 'Cúp máy, liên hệ Công an phường và người thân', 'Xin số hiệu rồi làm theo', 'Gửi ảnh CCCD để họ kiểm tra'], answer: 1, explain: 'Cơ quan chức năng không xử lý vụ án qua điện thoại và không yêu cầu chuyển tiền để xác minh.' },
  { prompt: 'Địa chỉ nào đáng tin là trang của cơ quan Nhà nước Việt Nam?', options: ['dichvucong-gov-vn.com', 'dichvucong.gov.vn.xacthuc.top', 'dichvucong.gov.vn', 'gov-dichvucong.vip'], answer: 2, explain: 'Hãy đọc phần cuối của tên miền, ngay trước dấu “/”. Chỉ .gov.vn đứng cuối mới là của cơ quan Nhà nước.' },
  { prompt: '“Nhân viên ngân hàng” xin mã OTP để hủy giao dịch lạ. Bạn nên?', options: ['Không đọc mã, cúp máy và gọi tổng đài in trên thẻ', 'Đọc mã vì đang khẩn cấp', 'Đọc 3 số đầu thôi', 'Nhắn mã qua Zalo cho an toàn'], answer: 0, explain: 'Ngân hàng không bao giờ hỏi OTP. Ai hỏi OTP đều là kẻ lừa đảo.' },
  { prompt: 'Bạn thân nhắn mượn tiền gấp qua Facebook. Cách xác minh tốt nhất là?', options: ['Nhắn lại hỏi “Có phải bạn không?”', 'Xem ảnh đại diện', 'Gọi video ngay trong Messenger', 'Gọi vào số di động bạn đã lưu từ trước'], answer: 3, explain: 'Tài khoản có thể đã bị chiếm, video có thể là Deepfake. Hãy đổi sang kênh do bạn chủ động chọn.' },
  { prompt: 'Lỡ cài tệp .apk lạ, điện thoại có dấu hiệu bị điều khiển. Việc đầu tiên?', options: ['Đăng Facebook hỏi bạn bè', 'Bật Chế độ máy bay, tắt Wi-Fi', 'Mở app ngân hàng kiểm tra số dư', 'Sạc đầy pin'], answer: 1, explain: 'Cắt mạng để kẻ gian mất quyền điều khiển, sau đó dùng máy sạch khóa tài khoản.' },
  { prompt: 'Lời mời nào là dấu hiệu lừa đảo rõ nhất?', options: ['Tuyển dụng có hợp đồng, phỏng vấn trực tiếp', 'Học bổng đăng trên website trường', 'Đóng “phí hồ sơ” trước để nhận học bổng bất ngờ', 'Ngân hàng nhắc đổi mật khẩu trong app'], answer: 2, explain: 'Quà hay học bổng bắt nộp tiền trước là mẫu lừa đảo kinh điển.' },
  { prompt: 'Mật khẩu và bảo mật tài khoản nào an toàn hơn cả?', options: ['Dùng một mật khẩu mạnh cho mọi nơi', 'Mật khẩu là ngày sinh', 'Lưu mật khẩu trong tin nhắn', 'Mỗi nơi một mật khẩu và bật xác thực 2 lớp'], answer: 3, explain: 'Một nơi bị lộ sẽ không kéo theo nơi khác, và 2FA chặn người chỉ biết mật khẩu.' },
  { prompt: 'Sàn đầu tư cam kết lãi 30% mỗi tuần, không rủi ro. Bạn kết luận?', options: ['Gần như chắc chắn là lừa đảo', 'Nạp thử số nhỏ rồi tính', 'Tin được vì nhiều người khoe lãi', 'Tin được nếu có giấy chứng nhận dạng ảnh'], answer: 0, explain: 'Lãi cao “bao lỗ” không tồn tại. Ảnh khoe lãi và giấy chứng nhận đều dễ làm giả.' },
  { prompt: 'Công thức “TẮC – TÌM – TỪ” nghĩa là gì?', options: ['Tắt máy – Tìm kẻ gian – Từ bỏ', 'Tạm dừng – Tìm cách kiểm chứng – Từ chối và chặn', 'Tải app – Tìm link – Từ tốn trả lời', 'Tắt mạng – Tìm tiền – Từ chức'], answer: 1, explain: 'Dừng 5 giây, kiểm chứng bằng nguồn độc lập, rồi từ chối và chặn.' },
  { prompt: 'Đã lỡ chuyển tiền cho kẻ lừa đảo. Điều nào KHÔNG nên làm?', options: ['Gọi ngân hàng ngay', 'Giữ tin nhắn và biên lai', 'Trả “phí thu hồi” cho người hứa lấy lại tiền', 'Trình báo Công an'], answer: 2, explain: 'Dịch vụ “lấy lại tiền bị lừa” thu phí trước thường là cú lừa thứ hai.' },
]

export interface QuizRank { id: string; minRatio: number; title: string; message: string }

export const QUIZ_RANKS: QuizRank[] = [
  { id: 'khien-vang', minRatio: 0.9, title: 'Khiên Vàng', message: 'Kẻ lừa đảo gặp bạn chỉ phí cước. Hãy chỉ lại cho người thân nhé!' },
  { id: 'canh-giac', minRatio: 0.7, title: 'Người Cảnh Giác', message: 'Rất tốt. Xem lại các câu sai để bịt nốt kẽ hở.' },
  { id: 'tap-su', minRatio: 0.5, title: 'Tập Sự Phòng Vệ', message: 'Bạn đã có nền tảng. Ôn lại mục Dấu hiệu và Kịch bản.' },
  { id: 'nguy-co', minRatio: 0, title: 'Đang Gặp Nguy Cơ', message: 'Đừng lo, lướt lại trang một lượt rồi thử lại. Biết trước là thắng.' },
]
