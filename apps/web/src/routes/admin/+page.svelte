<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api/client';

	let stats = $state({
		subjects: 0,
		grades: 0,
		courses: 0,
		lessons: 0,
		users: 0,
	});
	let loading = $state(true);

	onMount(async () => {
		try {
			const [subjectsRes, gradesRes, coursesRes, lessonsRes, usersRes] = await Promise.all([
				api.admin.getList('subjects', { limit: 1 }),
				api.admin.getList('grades', { limit: 1 }),
				api.admin.getList('courses', { limit: 1 }),
				api.admin.getList('lessons', { limit: 1 }),
				api.admin.getList('users', { limit: 1 }),
			]);

			stats = {
				subjects: subjectsRes.pagination.total,
				grades: gradesRes.pagination.total,
				courses: coursesRes.pagination.total,
				lessons: lessonsRes.pagination.total,
				users: usersRes.pagination.total,
			};
		} catch (error) {
			console.error('加载统计数据失败:', error);
		} finally {
			loading = false;
		}
	});
</script>

<div class="max-w-7xl">
	<div class="mb-8">
		<h1 class="h1 mb-2">仪表盘</h1>
		<p class="text-surface-600">系统概览与数据统计</p>
	</div>

	{#if loading}
		<div class="text-center py-12">
			<p>加载中...</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
			<div class="card p-6">
				<div class="flex justify-between items-start mb-4">
					<div>
						<p class="text-surface-600 text-sm">学科数量</p>
						<h3 class="text-3xl font-bold mt-2">{stats.subjects}</h3>
					</div>
					<div class="text-3xl">📚</div>
				</div>
				<a href="/admin/subjects" class="text-primary-500 text-sm hover:underline">
					管理学科 →
				</a>
			</div>

			<div class="card p-6">
				<div class="flex justify-between items-start mb-4">
					<div>
						<p class="text-surface-600 text-sm">年级数量</p>
						<h3 class="text-3xl font-bold mt-2">{stats.grades}</h3>
					</div>
					<div class="text-3xl">🎓</div>
				</div>
				<a href="/admin/grades" class="text-primary-500 text-sm hover:underline">
					管理年级 →
				</a>
			</div>

			<div class="card p-6">
				<div class="flex justify-between items-start mb-4">
					<div>
						<p class="text-surface-600 text-sm">课程数量</p>
						<h3 class="text-3xl font-bold mt-2">{stats.courses}</h3>
					</div>
					<div class="text-3xl">📖</div>
				</div>
				<a href="/admin/courses" class="text-primary-500 text-sm hover:underline">
					管理课程 →
				</a>
			</div>

			<div class="card p-6">
				<div class="flex justify-between items-start mb-4">
					<div>
						<p class="text-surface-600 text-sm">课节数量</p>
						<h3 class="text-3xl font-bold mt-2">{stats.lessons}</h3>
					</div>
					<div class="text-3xl">📝</div>
				</div>
				<a href="/admin/lessons" class="text-primary-500 text-sm hover:underline">
					管理课节 →
				</a>
			</div>

			<div class="card p-6">
				<div class="flex justify-between items-start mb-4">
					<div>
						<p class="text-surface-600 text-sm">用户数量</p>
						<h3 class="text-3xl font-bold mt-2">{stats.users}</h3>
					</div>
					<div class="text-3xl">👥</div>
				</div>
				<a href="/admin/users" class="text-primary-500 text-sm hover:underline">
					管理用户 →
				</a>
			</div>
		</div>

		<div class="mt-8 card p-6">
			<h2 class="h3 mb-4">快速操作</h2>
			<div class="grid grid-cols-2 md:grid-cols-3 gap-4">
				<a href="/admin/subjects" class="btn variant-ghost">
					<span>新增学科</span>
				</a>
				<a href="/admin/grades" class="btn variant-ghost">
					<span>新增年级</span>
				</a>
				<a href="/admin/courses" class="btn variant-ghost">
					<span>新增课程</span>
				</a>
				<a href="/admin/lessons" class="btn variant-ghost">
					<span>新增课节</span>
				</a>
				<a href="/" class="btn variant-filled-primary">
					<span>访问前台</span>
				</a>
			</div>
		</div>
	{/if}
</div>
