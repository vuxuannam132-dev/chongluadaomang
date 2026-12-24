/** Toàn bộ nội dung chữ của trang "Kiểm chứng nào!". */

export type Tone = 'emerald' | 'amber' | 'coral' | 'blue' | 'purple' | 'cyan'

export const HASHTAGS = [
  '#KIEMCHUNGNAO', '#SOISANGSUTHAT', '#PHONGCHONGLUADAO', '#KHONGVOITIN',
  '#KHONGBAMBUA', '#GIUKINOTP', '#DUNG5GIAY',
]

export const HERO_STATS = [
  { value: '8', label: 'tin nhắn thử phản xạ' },
  { value: '4', label: 'kịch bản nhập vai' },
  { value: '10', label: 'câu trắc nghiệm' },
]

// ---------------------------------------------------------------------------
// Dấu hiệu lừa đảo
// ---------------------------------------------------------------------------

export interface InboxMessage {
  id: string
  sender: string
  channel: string
  text: string
  isScam: boolean
  /** Cụm từ trong `text` được tô đỏ sau khi trả lời. */
  flags: string[]
  why: string
}

export const INBOX_MESSAGES: InboxMessage[] = [
  { id: 'evn', sender: 'DIENLUC-HOTRO', channel: 'Tin nhắn SMS', isScam: true,
    text: 'Điện lực thông báo: hộ của quý khách còn nợ cước, sẽ cắt điện sau 2 giờ. Thanh toán ngay tại evn-thanhtoan.top',
    flags: ['sẽ cắt điện sau 2 giờ', 'evn-thanhtoan.top'],
    why: 'Hù dọa thời gian gấp và gửi link đuôi .top. Hãy tra cước trên ứng dụng hoặc tổng đài chính thức của điện lực.' },
  { id: 'otp-real', sender: 'Ngân hàng của bạn', channel: 'Tin nhắn SMS', isScam: false,
    text: 'Ma OTP la 482913 cho giao dich 150,000 VND ban dang thuc hien. Tuyet doi KHONG cung cap ma nay cho bat ky ai.',
    flags: ['KHONG cung cap ma nay cho bat ky ai'],
    why: 'Không có link, không yêu cầu gửi lại mã, còn nhắc bạn giữ kín. Nếu bạn KHÔNG thực hiện giao dịch nào thì gọi ngân hàng ngay.' },
  { id: 'police', sender: 'Cán bộ điều tra Minh', channel: 'Zalo, người lạ', isScam: true,
    text: 'Anh chị liên quan đường dây rửa tiền. Giữ bí mật, chuyển toàn bộ tiền vào tài khoản tạm giữ để xác minh.',
    flags: ['Giữ bí mật', 'chuyển toàn bộ tiền', 'tài khoản tạm giữ'],
    why: 'Công an không làm việc qua Zalo, không có "tài khoản tạm giữ". Yêu cầu giữ bí mật là để bạn không hỏi người thân.' },
  { id: 'job', sender: 'CSKH Tuyển CTV', channel: 'Telegram', isScam: true,
    text: 'Việc nhẹ tại nhà: thả tim nhận 50.000đ. Đơn VIP chỉ cần nạp trước 500.000đ, hoàn 30% sau 5 phút.',
    flags: ['nạp trước 500.000đ', 'hoàn 30% sau 5 phút'],
    why: 'Trả ít tiền thật để tạo lòng tin, rồi bắt nạp đơn lớn và không cho rút.' },
  { id: 'school', sender: 'Cô chủ nhiệm (đã lưu)', channel: 'Nhóm lớp', isScam: false,
    text: 'Thứ Bảy này 8 giờ họp phụ huynh tại phòng 204. Anh chị sắp xếp đến đúng giờ giúp cô nhé.',
    flags: [],
    why: 'Chỉ thông báo lịch họp, không đòi tiền, không link, không hối thúc bất thường.' },
  { id: 'deepfake', sender: 'Con trai (số lạ)', channel: 'Video call Messenger', isScam: true,
    text: 'Mẹ ơi con bị tai nạn, điện thoại hỏng nên mượn nick bạn. Chuyển gấp 30 triệu vào số này, đừng gọi ba.',
    flags: ['mượn nick bạn', 'Chuyển gấp 30 triệu', 'đừng gọi ba'],
    why: 'Giọng và mặt có thể bị giả bằng AI. Cúp máy, gọi lại số cũ của con hoặc hỏi một câu chỉ gia đình biết.' },
  { id: 'delivery', sender: 'Giao hàng nhanh 247', channel: 'Tin nhắn SMS', isScam: true,
    text: 'Đơn hàng của bạn giao thất bại. Cập nhật địa chỉ và đóng phí 12.000đ tại giaohang-vn.cc/nhan',
    flags: ['đóng phí 12.000đ', 'giaohang-vn.cc/nhan'],
    why: 'Phí nhỏ là mồi để lấy số thẻ và OTP. Mở ứng dụng mua hàng để kiểm tra đơn.' },
  { id: 'bill', sender: 'Chị Hà hàng xóm (đã lưu)', channel: 'Zalo', isScam: false,
    text: 'Chiều chị qua lấy giúp em gói hàng gửi ở nhà bảo vệ nhé, em về muộn.',
    flags: [],
    why: 'Người quen, việc đời thường, không liên quan đến tiền hay tài khoản. Nếu sau đó họ xin chuyển tiền thì gọi xác nhận.' },
]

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
  { prompt: 'Bạn nhận SMS từ đúng đầu số tên ngân hàng, nằm chung luồng với các tin OTP cũ, báo “tài khoản sắp bị khóa” kèm link. Kết luận nào đúng?', options: ['Đúng đầu số của ngân hàng nên bấm được', 'Vẫn có thể là tin giả phát từ trạm sóng giả, tự mở app để kiểm tra', 'Link có chữ https nên an toàn', 'Bấm vào xem thử, chỉ cần không nhập OTP'], answer: 1, explain: 'Trạm phát sóng giả có thể mạo danh tên người gửi, khiến tin nằm chung luồng với tin thật. Đừng bấm link trong SMS.' },
  { prompt: 'Người mua gửi ảnh “đã chuyển khoản” và mã QR, bảo quét để “xác nhận nhận tiền liên ngân hàng”. Bạn xử lý thế nào?', options: ['Quét vì QR chỉ dùng để nhận tiền', 'Giao hàng trước vì đã có ảnh biên lai', 'Kiểm tra số dư trong app; không quét, không đăng nhập để “nhận tiền”', 'Quét nhưng nhập sai mật khẩu lần đầu để thử'], answer: 2, explain: 'Nhận tiền không cần quét mã hay đăng nhập. Ảnh biên lai làm giả được, chỉ số dư trong app của bạn mới đáng tin.' },
  { prompt: 'Trang đăng nhập có ổ khóa, tên miền là “vietcombank.com.vn.xac-minh.info”. Trang này thuộc về ai?', options: ['Chủ sở hữu tên miền “xac-minh.info”', 'Vietcombank, vì tên ngân hàng đứng đầu', 'Cơ quan cấp chứng chỉ đã kiểm duyệt nên an toàn', 'Vietcombank, vì có đuôi .com.vn'], answer: 0, explain: 'Chủ sở hữu quyết định bởi phần cuối tên miền. Ổ khóa chỉ cho biết đường truyền được mã hóa, không cho biết chủ trang là ai.' },
  { prompt: 'Sau khi mất tiền, một “luật sư” có giấy phép bằng ảnh nói đã tìm thấy tài khoản kẻ lừa đảo, chỉ cần bạn đóng phí phong tỏa 10%. Bạn làm gì?', options: ['Đóng phí vì 10% còn hơn mất hết', 'Yêu cầu giảm phí rồi mới đóng', 'Gửi sao kê và mã OTP để họ lập hồ sơ', 'Không đóng, tự trình báo tại cơ quan Công an và ngân hàng'], answer: 3, explain: 'Chỉ cơ quan có thẩm quyền mới phong tỏa được tài khoản và không thu phí qua người lạ. Đây thường là cú lừa lần hai.' },
]

export interface QuizRank { id: string; minRatio: number; title: string; message: string }

export const QUIZ_RANKS: QuizRank[] = [
  { id: 'khien-vang', minRatio: 0.9, title: 'Khiên Vàng', message: 'Kẻ lừa đảo gặp bạn chỉ phí cước. Hãy chỉ lại cho người thân nhé!' },
  { id: 'canh-giac', minRatio: 0.7, title: 'Người Cảnh Giác', message: 'Rất tốt. Xem lại các câu sai để bịt nốt kẽ hở.' },
  { id: 'tap-su', minRatio: 0.5, title: 'Tập Sự Phòng Vệ', message: 'Bạn đã có nền tảng. Ôn lại mục Dấu hiệu và Kịch bản.' },
  { id: 'nguy-co', minRatio: 0, title: 'Đang Gặp Nguy Cơ', message: 'Đừng lo, lướt lại trang một lượt rồi thử lại. Biết trước là thắng.' },
]
