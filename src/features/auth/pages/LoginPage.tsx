import axios from 'axios'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { login, type LoginData } from '../api'
import { useAuthStore } from '../useAuthStore'
import AppButton from '../../../Shared/components/Button'
import AppInput from '../../../Shared/components/AppInput'
import AuthLayout from '../components/AuthLayout'
import { saveRedirect, safeNext, takeRedirect, withNext } from '../redirect'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const authStore = useAuthStore()

  const handleLogin = async () => {
    authStore.setState({ isLoginLoading: true })
    try {
      const credentials: LoginData = {
        user_name: authStore.userName,
        password: authStore.password,
      }
      const result = await login(credentials)
      authStore.setState({
        token: result.token,
        authUserName: authStore.userName,
      })
      if (result.email_confirmed) {
        navigate(takeRedirect(location.search), { replace: true })
      } else {
        // Keep the destination for after the email is confirmed.
        saveRedirect(safeNext(new URLSearchParams(location.search).get('next')))
        authStore.setState({ emailToBeVerified: result.email })
        navigate(withNext('/confirm_email', location.search))
      }
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || 'Unable to sign in'
          : 'Unable to sign in'
      )
    } finally {
      authStore.setState({ isLoginLoading: false })
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Continue building."
      description="Sign in to take part in the Vhennus community."
    >
      <div className="space-y-5">
        <AppInput
          label="Username"
          value={authStore.userName}
          onChange={(event) =>
            authStore.setState({ userName: event.target.value })
          }
          placeholder="Your username"
          autoComplete="username"
        />
        <AppInput
          label="Password"
          type="password"
          value={authStore.password}
          onChange={(event) =>
            authStore.setState({ password: event.target.value })
          }
          placeholder="Your password"
          autoComplete="current-password"
        />
      </div>

      <div className="mt-4 flex justify-end">
        <Link
          to="/forgot_password"
          className="text-sm font-medium text-[#6e1fa3] hover:text-[#120a16]"
        >
          Forgot password?
        </Link>
      </div>

      <AppButton
        fullWidth
        className="mt-8"
        loading={authStore.isLoginLoading}
        onClick={handleLogin}
      >
        Sign in
        <ArrowRight size={18} />
      </AppButton>

      <p className="mt-7 border-t border-[#e9e9ec] pt-6 text-center text-[15px] text-[#5e5668]">
        New to Vhennus?{' '}
        <Link
          to={withNext('/signup', location.search)}
          className="font-medium text-[#6e1fa3] hover:text-[#120a16]"
        >
          Create your account
        </Link>
      </p>
    </AuthLayout>
  )
}
