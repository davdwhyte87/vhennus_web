import axios from 'axios'
import { Check, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { changePasswordAPI, getResetPasswordCodeAPI } from '../api'
import { useAuthStore } from '../useAuthStore'
import AppButton from '../../../Shared/components/Button'
import AppInput from '../../../Shared/components/AppInput'
import AuthLayout from '../components/AuthLayout'

export default function ForgotPasswordPage() {
  const authStore = useAuthStore()
  const navigate = useNavigate()

  const sendCode = async () => {
    if (!authStore.userName) {
      toast.error('Enter your username first')
      return
    }
    authStore.setState({ isGetChangePasswordCodeLoading: true })
    try {
      await getResetPasswordCodeAPI({ user_name: authStore.userName })
      toast.success('A reset code has been sent to your email.')
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Unable to send code'
          : 'Unable to send code'
      )
    } finally {
      authStore.setState({ isGetChangePasswordCodeLoading: false })
    }
  }

  const resetPassword = async () => {
    if (!authStore.userName || !authStore.confirmationCode || !authStore.password) {
      toast.error('Complete all required fields')
      return
    }
    if (authStore.password !== authStore.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    authStore.setState({ isChangePasswordLoading: true })
    try {
      await changePasswordAPI({
        user_name: authStore.userName,
        code: authStore.confirmationCode,
        password: authStore.password,
      })
      toast.success('Password updated. You can now sign in.')
      navigate('/login')
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Unable to reset password'
          : 'Unable to reset password'
      )
    } finally {
      authStore.setState({ isChangePasswordLoading: false })
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Set a new password."
      description="Request a reset code, then choose a new password for your account."
      backTo="/login"
      backLabel="Back to sign in"
      art="key"
      panelTitle={<>Locked out?<br />We&rsquo;ve got you.</>}
      panelText="Reset your password in a couple of steps and get back to your world on Vhennus."
    >
      <div className="rounded-[20px] bg-[#f5f5f7] p-5">
        <p className="text-[15px] font-bold text-[#120a16]">How it works</p>
        <ol className="mt-3 space-y-3">
          {['Enter your username and request a code.', 'Check your email for the code.', 'Enter the code and your new password below.'].map((step, i) => (
            <li key={step} className="flex items-center gap-3 text-[15px] text-[#3d3445]">
              <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full bg-[#120a16] text-[13px] font-bold text-white">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-7 space-y-5">
        <AppInput
          label="Username"
          value={authStore.userName}
          onChange={(event) =>
            authStore.setState({ userName: event.target.value })
          }
          placeholder="Your username"
          autoComplete="username"
        />
        <AppButton
          fullWidth
          variant="secondary"
          loading={authStore.isGetChangePasswordCodeLoading}
          onClick={sendCode}
        >
          <Mail size={18} />
          Send reset code
        </AppButton>
        <div className="flex items-center gap-3.5 py-1 text-[12px] font-semibold tracking-[0.08em] text-[#8e8496]">
          <span className="h-px flex-1 bg-[#e9e9ec]" />
          THEN
          <span className="h-px flex-1 bg-[#e9e9ec]" />
        </div>
        <AppInput
          label="Reset code"
          value={authStore.confirmationCode}
          onChange={(event) =>
            authStore.setState({ confirmationCode: event.target.value })
          }
          placeholder="Code from your email"
        />
        <AppInput
          label="New password"
          type="password"
          value={authStore.password}
          onChange={(event) =>
            authStore.setState({ password: event.target.value })
          }
          placeholder="Choose a new password"
          autoComplete="new-password"
        />
        <AppInput
          label="Confirm new password"
          type="password"
          value={authStore.confirmPassword}
          onChange={(event) =>
            authStore.setState({ confirmPassword: event.target.value })
          }
          placeholder="Repeat your new password"
          autoComplete="new-password"
        />
      </div>

      <AppButton
        fullWidth
        className="mt-8"
        loading={authStore.isChangePasswordLoading}
        onClick={resetPassword}
      >
        Update password
        <Check size={18} />
      </AppButton>

      <p className="mt-7 text-center text-[15px] text-[#5e5668]">
        Remembered it?{' '}
        <Link
          to="/login"
          className="font-medium text-[#6e1fa3] hover:text-[#120a16]"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
