<script lang="ts">
	import '../app.postcss';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth';

	let { children } = $props();
	let user = $state<any>(null);

	authStore.subscribe((value) => {
		user = value;
	});

	onMount(() => {
		const token = localStorage.getItem('token');
		if (token) {
		}
	});

	function handleLogout() {
		authStore.logout();
		goto('/login');
	}
</script>

<div class="min-h-screen bg-surface-50">
	<header class="bg-surface-100 border-b border-surface-200">
		<div class="container mx-auto px-4 py-4">
			<div class="flex justify-between items-center">
				<a href="/" class="text-2xl font-bold text-primary-600">学习网站</a>
				<nav class="flex gap-4 items-center">
					<a href="/" class="btn variant-ghost">首页</a>
					{#if user}
						<span class="text-sm text-surface-600">欢迎, {user.username}</span>
						<button class="btn variant-ghost btn-sm" onclick={handleLogout}>退出</button>
					{:else}
						<a href="/login" class="btn variant-filled-primary btn-sm">登录</a>
					{/if}
				</nav>
			</div>
		</div>
	</header>

	<main>
		{@render children()}
	</main>

	<footer class="bg-surface-100 border-t border-surface-200 mt-16">
		<div class="container mx-auto px-4 py-8 text-center text-surface-600">
			<p>© 2024 学习网站. 本地开发版本</p>
		</div>
	</footer>
</div>
