'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Phone,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import { useStore } from '@/lib/store'

const FAQS = [
  {
    q: 'Thời gian thuê Áo cưới, Áo dài, Vest, Đồ thổ cẩm tiêu chuẩn là bao lâu?',
    a: 'Thời gian thuê tiêu chuẩn là 03 – 05 ngày (tính từ ngày nhận đồ trước lễ 1–2 ngày đến ngày trả sau lễ 1–2 ngày). Nếu bạn cần đi chụp ngoại cảnh xa hoặc tổ chức lễ ở tỉnh khác, NOVERA luôn linh hoạt hỗ trợ gia hạn thời gian thuê.',
  },
  {
    q: 'Tôi có cần tự giặt trang phục trước khi trả lại showroom không?',
    a: 'Không cần! Giá thuê tại NOVERA đã bao gồm dịch vụ giặt hấp và xử lý bảo quản chuyên nghiệp sau khi trả đồ. Bạn chỉ cần giữ trang phục tránh rách, cháy hoặc dính vết bẩn hóa chất khó xử lý.',
  },
  {
    q: 'Khi thuê đồ tôi có được chỉnh sửa phom dáng theo số đo cơ thể không?',
    a: 'Có. Đội ngũ thợ may tại Atelier NOVERA sẽ bóp eo, chỉnh vai hoặc điều chỉnh độ dài tà miễn phí theo số đo thực tế của bạn để trang phục ôm dáng hoàn hảo nhất trong ngày lễ.',
  },
  {
    q: 'Đặt may đo riêng mất khoảng bao lâu để hoàn thiện?',
    a: 'Với Áo dài, Vest và Đồ thiết kế: từ 7 – 14 ngày. Với Áo cưới đính kết thủ công hoặc Đồ thổ cẩm thiết kế riêng: từ 15 – 30 ngày. Bạn nên đặt lịch sớm để có ít nhất 1–2 buổi thử phom tinh chỉnh.',
  },
  {
    q: 'Tôi ở xa Lâm Đồng có thể đặt may đo hoặc thuê từ xa không?',
    a: 'Hoàn toàn được! Bạn có thể dùng công cụ Bản vẽ số đo CAD trên trang /atelier để gửi số đo, nhân viên NOVERA sẽ gọi video hướng dẫn kiểm tra lại số đo và giao nhận tận nơi toàn quốc.',
  },
  {
    q: 'Chính sách đặt cọc và đổi ngày tổ chức như thế nào?',
    a: 'Khách hàng đặt cọc giữ mẫu từ 30% giá trị đơn (qua VietQR hoặc trực tiếp tại showroom). Nếu cần đổi ngày tổ chức, bạn chỉ cần báo trước tối thiểu 07 ngày để NOVERA kiểm tra lịch trống và hỗ trợ dời lịch miễn phí.',
  },
]

export default function PolicyPage() {
  const { siteContent } = useStore()
  const { brand } = siteContent
  const hotlineHref = `tel:${brand.hotline.replace(/[^0-9+]/g, '')}`
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <SiteShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>Cam Kết Minh Bạch • {brand.name}</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground">
            Chính Sách Dịch Vụ & Hỏi Đáp
          </h1>
          <p className="text-sm text-muted-foreground">
            Quy định rõ ràng về Cho thuê, May đo, Đặt cọc và Bảo quản trang phục
            giúp bạn hoàn toàn an tâm khi đồng hành cùng {brand.name}.
          </p>
        </div>

        {/* 3 Core Policy Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/12 text-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold">
              Cho Thuê & Đặt Cọc
            </h2>
            <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed list-disc pl-4">
              <li>
                Đặt cọc giữ mẫu <strong>{brand.depositPercent || 30}%</strong>{' '}
                khi chốt thiết kế và ngày nhận đồ.
              </li>
              <li>
                Miễn phí chỉnh sửa số đo ôm dáng & miễn phí giặt hấp sau khi trả
                đồ.
              </li>
              <li>
                Khi nhận trang phục, khách thanh toán phần còn lại và để lại giấy
                tờ tùy thân (hoặc cọc thế chân tùy dòng thiết kế).
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/12 text-primary flex items-center justify-center">
              <Ruler className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold">
              May Đo Tại Atelier
            </h2>
            <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed list-disc pl-4">
              <li>
                Tư vấn chất liệu, phom dáng riêng và lấy hơn 20 chỉ số cơ thể
                chuẩn xác.
              </li>
              <li>
                Hỗ trợ 1–2 buổi thử phom mộc và tinh chỉnh miễn phí đến khi vừa
                vặn hoàn hảo.
              </li>
              <li>
                Bảo hành đường may, nới/bóp nhẹ miễn phí trong 30 ngày đầu sau
                bàn giao.
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/12 text-primary flex items-center justify-center">
              <RefreshCw className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold">
              Đổi Mẫu & Dời Lịch
            </h2>
            <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed list-disc pl-4">
              <li>
                Hỗ trợ đổi sang mẫu khác có giá trị tương đương hoặc cao hơn
                trước ngày nhận đồ tối thiểu 07 ngày.
              </li>
              <li>
                Hỗ trợ bảo lưu tiền cọc khi cần dời ngày tổ chức tiệc / chụp ảnh
                do lý do bất khả kháng.
              </li>
              <li>
                Mọi điều khoản đều ghi rõ trên biên nhận đơn hàng tại showroom.
              </li>
            </ul>
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-3xl font-semibold text-foreground">
              Câu Hỏi Thường Gặp (FAQ)
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-border bg-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-secondary/40 transition-colors"
                  >
                    <span className="text-sm font-semibold text-foreground">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-primary shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* CTA Box */}
        <div className="rounded-3xl bg-secondary/60 border border-border p-8 text-center space-y-4">
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
            Bạn còn thắc mắc cần tư vấn riêng?
          </h3>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Đội ngũ stylist của {brand.name} luôn sẵn sàng giải đáp và gửi mẫu
            thực tế qua Zalo hoặc đón tiếp bạn tại showroom.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <a
              href={brand.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Nhắn Zalo ngay</span>
            </a>
            <a
              href={hotlineHref}
              className="px-6 py-3 rounded-full bg-card border border-primary/40 text-xs uppercase tracking-widest font-semibold text-burgundy inline-flex items-center gap-2"
            >
              <Phone className="h-4 w-4" />
              <span>Hotline {brand.hotline}</span>
            </a>
            <Link
              href="/atelier"
              className="px-6 py-3 rounded-full border border-border bg-card text-xs uppercase tracking-widest font-semibold text-foreground hover:border-primary"
            >
              Đặt lịch thử đồ
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  )
}
