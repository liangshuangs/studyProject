<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api/client';

	let users = $state<any[]>([]);
	let loading = $state(true);
	let errorMessage = $state('');
	let searchQuery = $state('');

	onMount(() => {
		loadUsers();
	});

	async function loadUsers() {
		loading = true;
		try {
			const response = await api.admin.getList('users', {
				search: searchQuery || undefined,
			});
			users = response.data;
		} catch (error: any) {
			console.error('加载用户失败:', error);
			errorMessage = '加载用户列表失败';
		} finally {
			loading = false;
		}
	}

	async function deleteUser(user: any) {
		if (!confirm(`确定删除用户"${user.username}"吗？此操作不可恢复。`)) {
			return;
		}

		try {
			await api.admin.delete('users', user.id);
			alert('✅ 用户删除成功！');
			await loadUsers();
		} catch (error: any) {
			console.error('删除失败:', error);
			alert('❌ 删除失败：' + (error.message || '未知错误'));
		}
	}

	function handleSearch() {
		loadUsers();
	}

	function formatDate(dateString: string) {
		return new Date(dateString).toLocaleString('zh-CN', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<div class="max-w-6xl">
	<div class="mb-8">
		<h1 class="h2 mb-2">用户管理</h1>
		<p class="text-surface-600">查看和管理系统中的所有用户</p>
		<div class="mt-3 p-3 bg-warning-100 border border-warning-300 rounded-lg">
			<p class="text-sm text-warning-800">
				📌 注意：用户通过前台注册创建，此处仅可查看和删除用户
			</p>
		</div>
	</div>

	<div class="card p-4 mb-6">
		<div class="flex gap-4">
			<input
				type="text"
				class="input flex-1"
				placeholder="搜索用户名或邮箱..."
				bind:value={searchQuery}
				onkeydown={(e) => e.key === 'Enter' && handleSearch()}
			/>
			<button class="btn variant-filled-secondary" onclick={handleSearch}>
				<span>🔍 搜索</span>
			</button>
		</div>
	</div>

	<div class="card">
		{#if loading}
			<div class="p-12 text-center">
				<p class="text-surface-600">加载中...</p>
			</div>
		{:else if users.length === 0}
			<div class="p-12 text-center">
				<div class="text-6xl mb-4">👥</div>
				<h3 class="h3 mb-2">暂无用户数据</h3>
				<p class="text-surface-600 mb-4">用户可通过前台注册页面创建账号</p>
			</div>
		{:else}
			<div class="table-container">
				<table class="table table-hover">
					<thead>
						<tr>
							<th class="w-20">ID</th>
							<th>邮箱</th>
							<th>用户名</th>
							<th>注册时间</th>
							<th class="w-24">操作</th>
						</tr>
					</thead>
					<tbody>
						{#each users as user}
							<tr>
								<td>{user.id}</td>
								<td>
									<div class="flex items-center gap-2">
										<span class="text-primary-600">📧</span>
										<span>{user.email}</span>
									</div>
								</td>
								<td class="font-semibold">{user.username}</td>
								<td class="text-sm text-surface-600">
									{formatDate(user.createdAt)}
								</td>
								<td>
									<button
										class="btn btn-sm variant-ghost-error"
										onclick={() => deleteUser(user)}
									>
										🗑️ 删除
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<div class="p-4 text-sm text-surface-600 border-t border-surface-200">
				共 {users.length} 条记录
			</div>
		{/if}
	</div>
</div>

<style>
	.table-container {
		overflow-x: auto;
	}
</style>
