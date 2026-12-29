'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
} from 'lucide-react'
import SiteShell from '@/components/site-shell'
import { useStore } from '@/lib/store'
import { sounds } from '@/lib/sound'

export default function MemberAccountPage() {
  const router = useRouter()
  const { siteContent, currentUser, refreshAuth, logout, soundEnabled } =
    useStore()
  const { brand } = siteContent

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMsg, setProfileMsg] = useState<{
    type: 'ok' | 'err'
    text: string
  } | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPass, setSavingPass] = useState(false)
  const [passMsg, setPassMsg] = useState<{
    type: 'ok' | 'err'
    text: string
  } | null>(null)

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '')
      setEmail(currentUser.email || '')
      setAddress(currentUser.address || '')
    }
  }, [currentUser])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileMsg(null)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'profile',
          fullName,
          email,
          address,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setProfileMsg({
          type: 'err',
          text: data.error || 'Cập nhật hồ sơ thất bại.',
        })
      } else {
        if (soundEnabled) sounds.playSuccess()
        await refreshAuth()
        setProfileMsg({
          type: 'ok',
          text: 'Đã cập nhật thông tin hồ sơ thành công!',
        })
      }
    } catch {
      setProfileMsg({ type: 'err', text: 'Lỗi kết nối máy chủ.' })
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setPassMsg({ type: 'err', text: 'Mật khẩu mới nhập lại không khớp.' })
      return
    }
    setSavingPass(true)
    setPassMsg(null)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'password',
          currentPassword,
          newPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setPassMsg({
          type: 'err',
          text: data.error || 'Đổi mật khẩu thất bại.',
        })
      } else {
        if (soundEnabled) sounds.playSuccess()
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setPassMsg({
          type: 'ok',
          text: 'Đổi mật khẩu thành công! Bạn có thể dùng mật khẩu mới cho lần đăng nhập tới.',
        })
      }
    } catch {
      setPassMsg({ type: 'err', text: 'Lỗi kết nối máy chủ.' })
    } finally {
      setSavingPass(false)
    }
  }

  if (!currentUser) {
    return (
      <SiteShell>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <div className="h-14 w-14 mx-auto rounded-full bg-secondary flex items-center justify-center text-primary">
            <User className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            Hồ Sơ Thành Viên {brand.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Vui lòng đăng nhập tài khoản thành viên để xem và cập nhật thông tin
            cá nhân, đổi mật khẩu và theo dõi đơn hàng.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/dang-nhap"
              className="px-7 py-3 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold"
            >
              Đăng nhập
            </Link>
            <Link
              href="/dang-ky"
              className="px-7 py-3 rounded-full border border-border bg-card text-xs uppercase tracking-widest font-semibold"
            >
              Đăng ký mới
            </Link>
          </div>
        </div>
      </SiteShell>
    )
  }

  return (
    <SiteShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Top Member Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary/15 border border-primary/40 text-primary flex items-center justify-center font-serif text-2xl font-bold">
              {currentUser.fullName.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-widest text-primary font-semibold">
                Thành viên {brand.name}
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
                {currentUser.fullName}
              </h1>
              <div className="text-xs text-muted-foreground">
                SĐT: <strong>{currentUser.phone}</strong>
                {currentUser.email ? ` • ${currentUser.email}` : ''}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/tra-cuu"
              className="px-5 py-2.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>Đơn hàng & Lịch hẹn của tôi</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout()
                router.push('/')
              }}
              className="px-4 py-2.5 rounded-full border border-burgundy/40 text-burgundy hover:bg-burgundy hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Form 1: Profile Info */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-xs space-y-5"
          >
            <div>
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Thông Tin Hồ Sơ Cá Nhân
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Thông tin này sẽ được tự động điền sẵn mỗi khi bạn đặt hàng hoặc
                đặt lịch thử đồ.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Họ và tên *</label>
              <div className="relative">
                <User className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                Số điện thoại (dùng để liên kết đơn hàng)
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  disabled
                  value={currentUser.phone}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-secondary/60 border border-border text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Email</label>
              <div className="relative">
                <Mail className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                Địa chỉ giao nhận mặc định
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-muted-foreground absolute left-3.5 top-3" />
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Nhập địa chỉ của bạn..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {profileMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                  profileMsg.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : 'bg-burgundy/10 border border-burgundy/30 text-burgundy'
                }`}
              >
                {profileMsg.type === 'ok' && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="px-7 py-3 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{savingProfile ? 'Đang lưu...' : 'Lưu thông tin'}</span>
            </button>
          </form>

          {/* Form 2: Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-xs space-y-4"
          >
            <div>
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Đổi Mật Khẩu
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Nên sử dụng mật khẩu tối thiểu 6 ký tự khó đoán để bảo vệ tài
                khoản.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Mật khẩu hiện tại *</label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Mật khẩu mới *</label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  minLength={6}
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                Nhập lại mật khẩu mới *
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  minLength={6}
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {passMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  passMsg.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : 'bg-burgundy/10 border border-burgundy/30 text-burgundy'
                }`}
              >
                {passMsg.text}
              </div>
            )}

            <button
              type="submit"
              disabled={savingPass}
              className="w-full py-3 rounded-full bg-burgundy text-burgundy-foreground text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {savingPass && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{savingPass ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}</span>
            </button>
          </form>
        </div>
      </div>
    </SiteShell>
  )
}
