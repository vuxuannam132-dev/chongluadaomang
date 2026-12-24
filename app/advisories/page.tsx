import { KiemChungInteractive } from '@/components/kiem-chung-interactive'

export const metadata = {
  title: 'Kiểm Chứng Nào! — Soi Kỹ Tin Đồn, Chắn Đứng Lừa Đảo | Phòng tránh lừa đảo',
  description:
    'Học cách nhận diện và phòng tránh lừa đảo qua thẻ lật dấu hiệu, trò soi trang giả, bộ quy tắc 3Đ, TẮC - TÌM - TỪ, 4B, kịch bản nhập vai và trắc nghiệm kiến thức.',
}

export default function AdvisoriesPage() {
  return (
    <main className="min-h-screen w-full">
      <KiemChungInteractive />
    </main>
  )
}
