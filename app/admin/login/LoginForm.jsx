'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login } from '../actions'
import { Field, Notice, inputCls, btnPrimary } from '@/components/admin/ui'

export default function LoginForm() {
	const router = useRouter()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState('')

	async function onSubmit(e) {
		e.preventDefault()
		setBusy(true)
		setError('')
		const r = await login({ email, password })
		if (!r.ok) {
			setBusy(false)
			return setError(r.error)
		}
		router.replace('/admin')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Field label='Email'>
				<input type='email' autoComplete='username' required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
			</Field>
			<Field label='Mật khẩu'>
				<input type='password' autoComplete='current-password' required className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
			</Field>
			{error && <div className='mb-4'><Notice type='error'>{error}</Notice></div>}
			<button type='submit' className={`${btnPrimary} w-full`} disabled={busy}>
				{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
			</button>
		</form>
	)
}
