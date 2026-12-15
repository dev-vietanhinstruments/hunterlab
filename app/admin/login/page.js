import LoginForm from './LoginForm'

export default function LoginPage() {
	return (
		<div className='flex min-h-screen items-center justify-center bg-gradient-to-br from-primary to-secondary px-4'>
			<div className='w-full max-w-sm rounded-2xl bg-white p-7 shadow-xl'>
				<div className='mb-3 flex size-11 items-center justify-center rounded-xl bg-primary text-lg font-bold text-white'>H</div>
				<h1 className='text-xl font-semibold text-primary'>HunterLab</h1>
				<p className='mb-5 text-sm text-slate-500'>Đăng nhập trang quản trị</p>
				<LoginForm />
			</div>
		</div>
	)
}
