<script lang="ts">
	import { goto } from '$app/navigation';
	import { api, setToken } from '$lib/api/client';
	import { authStore } from '$lib/stores/auth';

	let mode: 'login' | 'register' = 'login';
	let email = '';
	let username = '';
	let password = '';
	let error = '';
	let loading = false;

	async function handleSubmit() {
		error = '';
		loading = true;

		try {
			if (mode === 'register') {
				await api.auth.register({ email, username, password });
				mode = 'login';
				error = '注册成功，请登录';
			} else {
				const result = await api.auth.login({ email, password });
				setToken(result.token);
				authStore.setUser(result.user);
				goto('/');
			}
		} catch (err: any) {
			error = err.message || '操作失败';
		} finally {
			loading = false;
		}
	}
</script>

<div class="container mx-auto px-4 py-16">
	<div class="max-w-md mx-auto">
		<div class="card p-8">
			<h1 class="h1 text-center mb-8">{mode === 'login' ? '登录' : '注册'}</h1>

			{#if error}
				<div class="alert variant-filled-{error.includes('成功') ? 'success' : 'error'} mb-4">
					{error}
				</div>
			{/if}

			<form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
				<label class="label mb-4">
					<span>邮箱</span>
					<input class="input" type="email" bind:value={email} required />
				</label>

				{#if mode === 'register'}
					<label class="label mb-4">
						<span>用户名</span>
						<input class="input" type="text" bind:value={username} required />
					</label>
				{/if}

				<label class="label mb-6">
					<span>密码</span>
					<input class="input" type="password" bind:value={password} required />
				</label>

				<button class="btn variant-filled-primary w-full mb-4" type="submit" disabled={loading}>
					{loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
				</button>
			</form>

			<div class="text-center">
				<button
					class="btn btn-sm variant-ghost"
					onclick={() => {
						mode = mode === 'login' ? 'register' : 'login';
						error = '';
					}}
				>
					{mode === 'login' ? '没有账号？去注册' : '已有账号？去登录'}
				</button>
			</div>
		</div>
	</div>
</div>
