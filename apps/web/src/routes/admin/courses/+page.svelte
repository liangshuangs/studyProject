<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api/client';

	let courses = $state<any[]>([]);
	let subjects = $state<any[]>([]);
	let grades = $state<any[]>([]);
	let loading = $state(true);
	let showModal = $state(false);
	let editingCourse = $state<any>(null);
	let formData = $state({ title: '', description: '', subjectId: 0, gradeLevelId: 0 });
	let submitting = $state(false);
	let errorMessage = $state('');
	let searchQuery = $state('');
	let filterSubjectId = $state(0);
	let filterGradeLevelId = $state(0);

	onMount(async () => {
		try {
			const [subjectsRes, gradesRes] = await Promise.all([
				api.subjects.getAll(),
				api.subjects.getGrades()
			]);
			subjects = subjectsRes;
			grades = gradesRes;
			await loadCourses();
		} catch (error: any) {
			console.error('初始化失败:', error);
			errorMessage = '加载数据失败，请刷新页面重试';
			loading = false;
		}
	});

	async function loadCourses() {
		loading = true;
		errorMessage = '';
		try {
			console.log('开始加载课程列表...');
			const response = await api.admin.getList('courses', {
				search: searchQuery || undefined,
				subjectId: filterSubjectId || undefined,
				gradeLevelId: filterGradeLevelId || undefined,
			});
			console.log('课程列表响应:', response);
			courses = response.data;
			console.log('课程数量:', courses.length);
		} catch (error: any) {
			console.error('加载课程失败:', error);
			errorMessage = `加载课程列表失败: ${error.message || '未知错误'}`;
		} finally {
			loading = false;
		}
	}

	function openCreateModal() {
		editingCourse = null;
		formData = { title: '', description: '', subjectId: 0, gradeLevelId: 0 };
		errorMessage = '';
		showModal = true;
	}

	function openEditModal(course: any) {
		editingCourse = course;
		formData = {
			title: course.title,
			description: course.description || '',
			subjectId: course.subjectId,
			gradeLevelId: course.gradeLevelId
		};
		errorMessage = '';
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingCourse = null;
		formData = { title: '', description: '', subjectId: 0, gradeLevelId: 0 };
		errorMessage = '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		errorMessage = '';

		if (formData.subjectId === 0) {
			errorMessage = '请选择学科';
			return;
		}
		if (formData.gradeLevelId === 0) {
			errorMessage = '请选择年级';
			return;
		}

		submitting = true;

		try {
			if (editingCourse) {
				await api.admin.update('courses', editingCourse.id, formData);
				alert('✅ 课程更新成功！');
			} else {
				await api.admin.create('courses', formData);
				alert('✅ 课程创建成功！');
			}
			closeModal();
			await loadCourses();
		} catch (error: any) {
			console.error('提交失败:', error);
			errorMessage = error.message || '操作失败，请重试';
		} finally {
			submitting = false;
		}
	}

	async function deleteCourse(course: any) {
		if (!confirm(`确定删除课程"${course.title}"吗？此操作不可恢复。`)) {
			return;
		}

		try {
			await api.admin.delete('courses', course.id);
			alert('✅ 课程删除成功！');
			await loadCourses();
		} catch (error: any) {
			console.error('删除失败:', error);
			if (error.message.includes('related data')) {
				alert('❌ 删除失败：该课程下有关联课节，请先删除相关课节');
			} else {
				alert('❌ 删除失败：' + (error.message || '未知错误'));
			}
		}
	}

	function handleSearch() {
		loadCourses();
	}
</script>

<div class="max-w-6xl">
	<div class="mb-8 flex justify-between items-center">
		<div>
			<h1 class="h2 mb-2">课程管理</h1>
			<p class="text-surface-600">管理系统中的所有课程</p>
		</div>
		<button class="btn variant-filled-primary" onclick={openCreateModal}>
			<span>+ 新增课程</span>
		</button>
	</div>

	{#if errorMessage && !showModal}
		<div class="alert variant-filled-error mb-6">
			<p>{errorMessage}</p>
		</div>
	{/if}

	<div class="card p-4 mb-6">
		<div class="grid grid-cols-1 md:grid-cols-4 gap-4">
			<input
				type="text"
				class="input"
				placeholder="搜索课程标题..."
				bind:value={searchQuery}
				onkeydown={(e) => e.key === 'Enter' && handleSearch()}
			/>
			<select class="select" bind:value={filterSubjectId}>
				<option value={0}>全部学科</option>
				{#each subjects as subject}
					<option value={subject.id}>{subject.name}</option>
				{/each}
			</select>
			<select class="select" bind:value={filterGradeLevelId}>
				<option value={0}>全部年级</option>
				{#each grades as grade}
					<option value={grade.id}>{grade.name}</option>
				{/each}
			</select>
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
		{:else if courses.length === 0}
			<div class="p-12 text-center">
				<div class="text-6xl mb-4">📖</div>
				<h3 class="h3 mb-2">暂无课程数据</h3>
				<p class="text-surface-600 mb-4">点击右上角"新增课程"按钮添加第一个课程</p>
			</div>
		{:else}
			<div class="table-container">
				<table class="table table-hover">
					<thead>
						<tr>
							<th class="w-20">ID</th>
							<th>标题</th>
							<th>学科</th>
							<th>年级</th>
							<th>课节数</th>
							<th class="w-32">操作</th>
						</tr>
					</thead>
					<tbody>
						{#each courses as course}
							<tr>
								<td>{course.id}</td>
								<td class="font-semibold">{course.title}</td>
								<td>
									<span class="badge variant-soft-primary">{course.subject.name}</span>
								</td>
								<td>
									<span class="badge variant-soft-secondary">{course.gradeLevel.name}</span>
								</td>
								<td class="text-center">{course._count?.lessons || 0}</td>
								<td>
									<div class="flex gap-2">
										<button
											class="btn btn-sm variant-ghost-primary"
											onclick={() => openEditModal(course)}
										>
											✏️ 编辑
										</button>
										<button
											class="btn btn-sm variant-ghost-error"
											onclick={() => deleteCourse(course)}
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
				共 {courses.length} 条记录
			</div>
		{/if}
	</div>
</div>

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
			<h2 class="h3 mb-6">{editingCourse ? '编辑课程' : '新增课程'}</h2>

			{#if errorMessage}
				<div class="alert variant-filled-error mb-4">
					<p>{errorMessage}</p>
				</div>
			{/if}

			<form onsubmit={handleSubmit}>
				<label class="label mb-4">
					<span class="font-semibold mb-2 block">课程标题 *</span>
					<input
						type="text"
						class="input"
						bind:value={formData.title}
						placeholder="例如: 高中英语必修一"
						required
						disabled={submitting}
					/>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">描述</span>
					<textarea
						class="textarea"
						bind:value={formData.description}
						placeholder="课程描述（可选）"
						rows="3"
						disabled={submitting}
					/>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">学科 *</span>
					<select class="select" bind:value={formData.subjectId} required disabled={submitting}>
						<option value={0} disabled>请选择学科</option>
						{#each subjects as subject}
							<option value={subject.id}>{subject.name}</option>
						{/each}
					</select>
				</label>

				<label class="label mb-6">
					<span class="font-semibold mb-2 block">年级 *</span>
					<select class="select" bind:value={formData.gradeLevelId} required disabled={submitting}>
						<option value={0} disabled>请选择年级</option>
						{#each grades as grade}
							<option value={grade.id}>{grade.name}</option>
						{/each}
					</select>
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
