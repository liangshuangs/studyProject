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

<div class="min-h-screen bg-gray-50">
	<header class="bg-white border-b border-gray-200 shadow-sm">
		<div class="max-w-6xl mx-auto px-6 py-4">
			<div class="flex justify-between items-center">
				<a href="/" class="text-3xl font-bold text-blue-600">活到老，学到老</a>
				<nav class="flex gap-4 items-center">
					<a href="/" class="px-4 py-2 text-base font-medium text-gray-700 hover:text-blue-600 transition-colors">首页</a>
					{#if user}
						<span class="text-base text-gray-600">欢迎, {user.username}</span>
						<button class="px-4 py-2 text-base font-medium text-gray-700 hover:text-red-600 transition-colors" onclick={handleLogout}>退出</button>
					{:else}
						<a href="/login" class="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">登录</a>
					{/if}
				</nav>
			</div>
		</div>
	</header>

	<main>
		{@render children()}
	</main>

	<footer class="bg-white border-t border-gray-200 mt-12">
		<div class="max-w-6xl mx-auto px-6 py-6 text-center text-gray-600">
			<p class="text-sm">© 2024 学习网站. 本地开发版本</p>
		</div>
	</footer>
</div>
