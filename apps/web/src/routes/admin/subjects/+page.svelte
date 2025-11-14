<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api/client';

	let subjects = $state<any[]>([]);
	let loading = $state(true);
	let showModal = $state(false);
	let editingSubject = $state<any>(null);
	let formData = $state({ key: '', name: '' });
	let submitting = $state(false);
	let errorMessage = $state('');
	let searchQuery = $state('');

	onMount(() => {
		loadSubjects();
	});

	async function loadSubjects() {
		loading = true;
		try {
			const response = await api.admin.getList('subjects', {
				search: searchQuery || undefined,
			});
			subjects = response.data;
		} catch (error: any) {
			console.error('加载学科失败:', error);
			errorMessage = '加载学科列表失败';
		} finally {
			loading = false;
		}
	}

	function openCreateModal() {
		editingSubject = null;
		formData = { key: '', name: '' };
		errorMessage = '';
		showModal = true;
	}

	function openEditModal(subject: any) {
		editingSubject = subject;
		formData = { key: subject.key, name: subject.name };
		errorMessage = '';
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingSubject = null;
		formData = { key: '', name: '' };
		errorMessage = '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			if (editingSubject) {
				await api.admin.update('subjects', editingSubject.id, formData);
				alert('✅ 学科更新成功！');
			} else {
				await api.admin.create('subjects', formData);
				alert('✅ 学科创建成功！');
			}
			closeModal();
			await loadSubjects();
		} catch (error: any) {
			console.error('提交失败:', error);
			if (error.message.includes('Unique constraint')) {
				errorMessage = '唯一键已存在，请使用其他值';
			} else {
				errorMessage = error.message || '操作失败，请重试';
			}
		} finally {
			submitting = false;
		}
	}

	async function deleteSubject(subject: any) {
		if (!confirm(`确定删除学科"${subject.name}"吗？此操作不可恢复。`)) {
			return;
		}

		try {
			await api.admin.delete('subjects', subject.id);
			alert('✅ 学科删除成功！');
			await loadSubjects();
		} catch (error: any) {
			console.error('删除失败:', error);
			if (error.message.includes('related data')) {
				alert('❌ 删除失败：该学科下有关联课程，请先删除相关课程');
			} else {
				alert('❌ 删除失败：' + (error.message || '未知错误'));
			}
		}
	}

	function handleSearch() {
		loadSubjects();
	}
</script>

<div class="max-w-6xl">
	<!-- 页面头部 -->
	<div class="mb-8 flex justify-between items-center">
		<div>
			<h1 class="h2 mb-2">学科管理</h1>
			<p class="text-surface-600">管理系统中的所有学科</p>
		</div>
		<button class="btn variant-filled-primary" onclick={openCreateModal}>
			<span>+ 新增学科</span>
		</button>
	</div>

	<!-- 搜索栏 -->
	<div class="card p-4 mb-6">
		<div class="flex gap-4">
			<input
				type="text"
				class="input flex-1"
				placeholder="搜索学科名称或唯一键..."
				bind:value={searchQuery}
				onkeydown={(e) => e.key === 'Enter' && handleSearch()}
			/>
			<button class="btn variant-filled-secondary" onclick={handleSearch}>
				<span>🔍 搜索</span>
			</button>
		</div>
	</div>

	<!-- 数据表格 -->
	<div class="card">
		{#if loading}
			<div class="p-12 text-center">
				<p class="text-surface-600">加载中...</p>
			</div>
		{:else if subjects.length === 0}
			<div class="p-12 text-center">
				<div class="text-6xl mb-4">📚</div>
				<h3 class="h3 mb-2">暂无学科数据</h3>
				<p class="text-surface-600 mb-4">点击右上角"新增学科"按钮添加第一个学科</p>
			</div>
		{:else}
			<div class="table-container">
				<table class="table table-hover">
					<thead>
						<tr>
							<th class="w-20">ID</th>
							<th>唯一键</th>
							<th>名称</th>
							<th class="w-32">操作</th>
						</tr>
					</thead>
					<tbody>
						{#each subjects as subject}
							<tr>
								<td>{subject.id}</td>
								<td>
									<code class="code bg-surface-200 px-2 py-1 rounded">{subject.key}</code>
								</td>
								<td class="font-semibold">{subject.name}</td>
								<td>
									<div class="flex gap-2">
										<button
											class="btn btn-sm variant-ghost-primary"
											onclick={() => openEditModal(subject)}
										>
											✏️ 编辑
										</button>
										<button
											class="btn btn-sm variant-ghost-error"
											onclick={() => deleteSubject(subject)}
										>
											🗑️ 删除
										</button>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<div class="p-4 text-sm text-surface-600 border-t border-surface-200">
				共 {subjects.length} 条记录
			</div>
		{/if}
	</div>
</div>

<!-- 模态框 -->
{#if showModal}
	<div
		class="modal-overlay"
		onclick={closeModal}
	>
		<div
			class="modal-content p-8"
			onclick={(e) => e.stopPropagation()}
			role="dialog"
			aria-modal="true"
		>
			<h2 class="h3 mb-6">{editingSubject ? '编辑学科' : '新增学科'}</h2>

			{#if errorMessage}
				<div class="alert variant-filled-error mb-4">
					<p>{errorMessage}</p>
				</div>
			{/if}

			<form onsubmit={handleSubmit}>
				<label class="label mb-4">
					<span class="font-semibold mb-2 block">唯一键 *</span>
					<input
						type="text"
						class="input"
						bind:value={formData.key}
						placeholder="例如: english"
						required
						disabled={submitting}
					/>
					<p class="text-sm text-surface-600 mt-1">用于系统内部标识，建议使用英文小写</p>
				</label>

				<label class="label mb-6">
					<span class="font-semibold mb-2 block">名称 *</span>
					<input
						type="text"
						class="input"
						bind:value={formData.name}
						placeholder="例如: 英语"
						required
						disabled={submitting}
					/>
					<p class="text-sm text-surface-600 mt-1">学科的显示名称</p>
				</label>

				<div class="flex gap-4 justify-end">
					<button
						type="button"
						class="btn variant-ghost"
						onclick={closeModal}
						disabled={submitting}
					>
						取消
					</button>
					<button type="submit" class="btn variant-filled-primary" disabled={submitting}>
						{submitting ? '提交中...' : '确定'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<style>
	.table-container {
		overflow-x: auto;
	}
	
	:global(.modal-overlay) {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 9999;
	}
	
	:global(.modal-content) {
		background: white;
		border-radius: 0.5rem;
		box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
		max-width: 28rem;
		width: 100%;
		margin: 0 1rem;
	}
</style>
