<script lang="ts">
	import '../../app.postcss';
	import { page } from '$app/stores';

	let { children } = $props();

	const menuItems = [
		{ path: '/admin', label: '仪表盘', iconText: '📈' },
		{ path: '/admin/subjects', label: '学科管理', iconText: '科' },
		{ path: '/admin/grades', label: '年级管理', iconText: '级' },
		{ path: '/admin/courses', label: '课程管理', iconText: '课' },
		{ path: '/admin/lessons', label: '课节管理', iconText: '节' },
		{ path: '/admin/exercises', label: '习题管理', iconText: '题' },
		{ path: '/admin/users', label: '用户管理', iconText: '用' },
	];

	let currentPath = $derived($page.url.pathname);
</script>

<div class="min-h-screen bg-gray-50 flex">
	<!-- 左侧导航 -->
	<aside class="w-64 bg-gray-900 text-white flex-shrink-0">
		<div class="p-6">
			<h1 class="text-2xl font-bold mb-2 text-white">后台管理</h1>
			<p class="text-sm text-gray-400">studyProject Admin</p>
		</div>

		<nav class="px-3">
			{#each menuItems as item}
				<a
					href={item.path}
					class="flex items-center gap-3 px-4 py-3 mb-1 rounded-lg transition-colors
						{currentPath === item.path
							? 'bg-blue-600 text-white'
							: 'text-gray-300 hover:bg-gray-800 hover:text-white'}"
				>
					<div class="w-8 h-8 flex items-center justify-center bg-white/10 rounded text-lg font-bold">
						{item.iconText}
					</div>
					<span class="font-medium">{item.label}</span>
				</a>
			{/each}
		</nav>

		<div class="absolute bottom-6 left-6">
			<a href="/" class="text-gray-400 hover:text-white text-sm flex items-center gap-2">
				<span>←</span>
				<span>返回前台</span>
			</a>
		</div>
	</aside>

	<!-- 右侧内容区 -->
	<div class="flex-1 flex flex-col min-w-0">
		<!-- 顶部栏 -->
		<header class="bg-white border-b border-gray-200 px-8 py-4">
			<div class="flex justify-between items-center">
				<div>
					<h2 class="text-xl font-semibold text-gray-900">
						{menuItems.find((item) => item.path === currentPath)?.label || '后台管理'}
					</h2>
					<p class="text-sm text-gray-600 mt-1">
						{currentPath}
					</p>
				</div>
				<div class="flex items-center gap-4">
					<span class="text-sm text-gray-600">管理员</span>
				</div>
			</div>
		</header>

		<!-- 主内容区 -->
		<main class="flex-1 p-8 overflow-auto">
			{@render children()}
		</main>
	</div>
</div>
