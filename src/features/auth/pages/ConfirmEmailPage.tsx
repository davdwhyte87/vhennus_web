import axios from 'axios'
import { Check, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { isValidEmailStrict } from '../../../Shared/utils'
import { getCodeAPI, verifyEmailAPI } from '../api'
import { useAuthStore } from '../useAuthStore'
import AppButton from '../../../Shared/components/Button'
import AppInput from '../../../Shared/components/AppInput'
import AuthLayout from '../components/AuthLayout'
import { takeRedirect, withNext } from '../redirect'

export default function ConfirmEmailPage() {
  const authStore = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const resend = async () => {
    if (!isValidEmailStrict(authStore.emailToBeVerified)) {
      toast.error('Enter a valid email address')
      return
    }
    authStore.setState({ isVerifyEmail: true })
    try {
      await getCodeAPI({ email: authStore.emailToBeVerified })
      toast.success('A new verification code has been sent.')
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Unable to send a code'
          : 'Unable to send a code'
      )
    } finally {
      authStore.setState({ isVerifyEmail: false })
    }
  }

  const confirm = async () => {
    if (
      !isValidEmailStrict(authStore.emailToBeVerified) ||
      !authStore.confirmationCode
    ) {
      toast.error('Enter the verification code from your email')
      return
    }
    authStore.setState({ isConfirmEmailLoading: true })
    try {
      await verifyEmailAPI({
        email: authStore.emailToBeVerified,
        code: authStore.confirmationCode,
      })
      toast.success('Email verified. Welcome to Vhennus.')
      // Signed in already (came from Login): go straight there. Otherwise the protected
      // page sends them to Login, which keeps the destination.
      navigate(takeRedirect(location.search), { replace: true })
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Unable to verify email'
          : 'Unable to verify email'
      )
    } finally {
      authStore.setState({ isConfirmEmailLoading: false })
    }
  }

  return (
    <AuthLayout
      eyebrow="Confirm your email"
      title="One more step."
      description="Use the code we sent to activate your Vhennus account."
      backTo="/signup"
      backLabel="Back to account creation"
      art="envelope"
      panelTitle="Almost there."
      panelText="Confirm your email to activate your account and claim your place on the planet."
    >
      <div className="flex items-center gap-3.5 rounded-[18px] bg-[#f5f5f7] p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white">
          <Mail size={19} className="text-[#120a16]" />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-bold text-[#120a16]">Check your inbox</span>
          <span className="block truncate text-[14px] text-[#5e5668]">
            We sent a code to {authStore.emailToBeVerified || 'your email address'}
          </span>
        </span>
      </div>

      <div className="mt-7">
        <AppInput
          label="Verification code"
          value={authStore.confirmationCode}
          onChange={(event) =>
            authStore.setState({ confirmationCode: event.target.value })
          }
          placeholder="Code from your email"
        />
      </div>

      <div className="mt-8 space-y-3">
        <AppButton
          fullWidth
          loading={authStore.isConfirmEmailLoading}
          onClick={confirm}
        >
          Verify email
          <Check size={18} />
        </AppButton>
        <AppButton
          fullWidth
          variant="secondary"
          loading={authStore.isVerifyEmail}
          onClick={resend}
        >
          <Mail size={18} />
          Resend code
        </AppButton>
      </div>

      <p className="mt-7 text-center text-[15px] text-[#5e5668]">
        Already confirmed?{' '}
        <Link
          to={withNext('/login', location.search)}
          className="font-medium text-[#6e1fa3] hover:text-[#120a16]"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
