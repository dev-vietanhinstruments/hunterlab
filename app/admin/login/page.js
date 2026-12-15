import LoginForm from './LoginForm'

export default function LoginPage() {
	return (
		<div className='flex min-h-screen items-center justify-center px-4'>
			<div className='w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6'>
				<h1 className='text-xl font-semibold text-primary'>HunterLab</h1>
				<p className='mb-5 text-sm text-slate-500'>Đăng nhập trang quản trị</p>
				<LoginForm />
			</div>
		</div>
	)
}
