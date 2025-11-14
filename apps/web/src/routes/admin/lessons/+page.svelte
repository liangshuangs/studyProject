<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api/client';

	let lessons = $state<any[]>([]);
	let courses = $state<any[]>([]);
	let subjects = $state<any[]>([]);
	let grades = $state<any[]>([]);
	let loading = $state(true);
	let showModal = $state(false);
	let editingLesson = $state<any>(null);
	let formData = $state({ courseId: 0, order: 1, title: '', content: '' });
	let submitting = $state(false);
	let errorMessage = $state('');
	let searchQuery = $state('');
	let filterCourseId = $state(0);
	let filterSubjectId = $state(0);
	let filterGradeLevelId = $state(0);
	let aiGenerating = $state(false);

	onMount(async () => {
		try {
			const [coursesRes, subjectsRes, gradesRes] = await Promise.all([
				api.courses.getAll(),
				api.subjects.getAll(),
				api.subjects.getGrades()
			]);
			courses = coursesRes;
			subjects = subjectsRes;
			grades = gradesRes;
			await loadLessons();
		} catch (error: any) {
			console.error('初始化失败:', error);
			errorMessage = '加载数据失败，请刷新页面重试';
			loading = false;
		}
	});

	async function loadLessons() {
		loading = true;
		errorMessage = '';
		try {
			const response = await api.admin.getList('lessons', {
				search: searchQuery || undefined,
				courseId: filterCourseId || undefined,
				subjectId: filterSubjectId || undefined,
				gradeLevelId: filterGradeLevelId || undefined,
			});
			lessons = response.data;
		} catch (error: any) {
			console.error('加载课节失败:', error);
			errorMessage = `加载课节列表失败: ${error.message || '未知错误'}`;
		} finally {
			loading = false;
		}
	}

	function openCreateModal() {
		editingLesson = null;
		formData = { courseId: 0, order: 1, title: '', content: '' };
		errorMessage = '';
		showModal = true;
	}

	function openEditModal(lesson: any) {
		editingLesson = lesson;
		formData = {
			courseId: lesson.courseId,
			order: lesson.order,
			title: lesson.title,
			content: lesson.content
		};
		errorMessage = '';
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingLesson = null;
		formData = { courseId: 0, order: 1, title: '', content: '' };
		errorMessage = '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		errorMessage = '';

		if (formData.courseId === 0) {
			errorMessage = '请选择课程';
			return;
		}
		if (formData.order < 1) {
			errorMessage = '序号必须大于0';
			return;
		}

		submitting = true;

		try {
			if (editingLesson) {
				await api.admin.update('lessons', editingLesson.id, formData);
				alert('✅ 课节更新成功！');
			} else {
				await api.admin.create('lessons', formData);
				alert('✅ 课节创建成功！');
			}
			closeModal();
			await loadLessons();
		} catch (error: any) {
			console.error('提交失败:', error);
			errorMessage = error.message || '操作失败，请重试';
		} finally {
			submitting = false;
		}
	}

	async function deleteLesson(lesson: any) {
		if (!confirm(`确定删除课节"${lesson.title}"吗？此操作不可恢复。`)) {
			return;
		}

		try {
			await api.admin.delete('lessons', lesson.id);
			alert('✅ 课节删除成功！');
			await loadLessons();
		} catch (error: any) {
			console.error('删除失败:', error);
			alert('❌ 删除失败：' + (error.message || '未知错误'));
		}
	}

	function handleSearch() {
		loadLessons();
	}

	async function generateAIContent() {
		if (!formData.courseId || formData.courseId === 0) {
			alert('请先选择课程');
			return;
		}
		if (!formData.title || formData.title.trim() === '') {
			alert('请先输入课节标题');
			return;
		}

		aiGenerating = true;
		try {
			// 获取课程信息
			const selectedCourse = courses.find(c => c.id === formData.courseId);
			if (!selectedCourse) {
				alert('找不到选择的课程信息');
				return;
			}

			// 构建提示词
			const prompt = `请为以下课程生成课节内容：

课程名称：${selectedCourse.title}
课程描述：${selectedCourse.description || '无'}
学科：${selectedCourse.subject?.name || '未知'}
年级：${selectedCourse.gradeLevel?.name || '未知'}
课节标题：${formData.title}

请生成详细的课节内容，包括：
1. 学习目标
2. 重点知识点
3. 详细讲解
4. 例题或练习
5. 小结

请使用Markdown格式组织内容。`;

			// 调用AI API生成内容
			const response = await fetch('http://localhost:4000/ai/generate', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ prompt }),
			});

			if (!response.ok) {
				throw new Error('AI生成失败');
			}

			const result = await response.json();
			formData.content = result.content;
			alert('✅ AI内容生成成功！');
		} catch (error: any) {
			console.error('AI生成失败:', error);
			alert('❌ AI生成失败：' + (error.message || '未知错误'));
		} finally {
			aiGenerating = false;
		}
	}
</script>

<div class="max-w-6xl">
	<div class="mb-8 flex justify-between items-center">
		<div>
			<h1 class="h2 mb-2">课节管理</h1>
			<p class="text-surface-600">管理系统中的所有课节</p>
		</div>
		<button class="btn variant-filled-primary" onclick={openCreateModal}>
			<span>+ 新增课节</span>
		</button>
	</div>

	{#if errorMessage && !showModal}
		<div class="alert variant-filled-error mb-6">
			<p>{errorMessage}</p>
		</div>
	{/if}

	<div class="card p-4 mb-6">
		<div class="grid grid-cols-1 md:grid-cols-5 gap-4">
			<input
				type="text"
				class="input"
				placeholder="搜索课节标题..."
				bind:value={searchQuery}
				onkeydown={(e) => e.key === 'Enter' && handleSearch()}
			/>
			<select class="select" bind:value={filterCourseId}>
				<option value={0}>全部课程</option>
				{#each courses as course}
					<option value={course.id}>{course.title}</option>
				{/each}
			</select>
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
		{:else if lessons.length === 0}
			<div class="p-12 text-center">
				<div class="text-6xl mb-4">📝</div>
				<h3 class="h3 mb-2">暂无课节数据</h3>
				<p class="text-surface-600 mb-4">点击右上角"新增课节"按钮添加第一个课节</p>
			</div>
		{:else}
			<div class="table-container">
				<table class="table table-hover">
					<thead>
						<tr>
							<th class="w-20">ID</th>
							<th>课程</th>
							<th>学科</th>
							<th>年级</th>
							<th>标题</th>
							<th class="w-32">操作</th>
						</tr>
					</thead>
					<tbody>
						{#each lessons as lesson}
							<tr>
								<td>{lesson.id}</td>
								<td class="font-semibold">{lesson.course.title}</td>
								<td>
									<span class="badge variant-soft-primary">{lesson.course.subject.name}</span>
								</td>
								<td>
									<span class="badge variant-soft-secondary">{lesson.course.gradeLevel.name}</span>
								</td>
								<td class="font-semibold">{lesson.title}</td>
								<td>
									<div class="flex gap-2">
										<button
											class="btn btn-sm variant-ghost-primary"
											onclick={() => openEditModal(lesson)}
										>
											✏️ 编辑
										</button>
										<button
											class="btn btn-sm variant-ghost-error"
											onclick={() => deleteLesson(lesson)}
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
				共 {lessons.length} 条记录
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
			<h2 class="h3 mb-6">{editingLesson ? '编辑课节' : '新增课节'}</h2>

			{#if errorMessage}
				<div class="alert variant-filled-error mb-4">
					<p>{errorMessage}</p>
				</div>
			{/if}

			<form onsubmit={handleSubmit}>
				<label class="label mb-4">
					<span class="font-semibold mb-2 block">课程 *</span>
					<select class="select" bind:value={formData.courseId} required disabled={submitting}>
						<option value={0} disabled>请选择课程</option>
						{#each courses as course}
							<option value={course.id}>
								{course.title} ({course.subject?.name} - {course.gradeLevel?.name})
							</option>
						{/each}
					</select>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">序号 *</span>
					<input
						type="number"
						class="input"
						bind:value={formData.order}
						placeholder="课节顺序编号"
						min="1"
						required
						disabled={submitting}
					/>
					<p class="text-sm text-surface-600 mt-1">用于排序，数字越小排在越前</p>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">课节标题 *</span>
					<input
						type="text"
						class="input"
						bind:value={formData.title}
						placeholder="例如: 第一课 问候语"
						required
						disabled={submitting}
					/>
				</label>

				<label class="label mb-6">
					<div class="flex justify-between items-center mb-2">
						<span class="font-semibold block">课节内容 *</span>
						<button
							type="button"
							class="btn btn-sm variant-filled-secondary"
							onclick={generateAIContent}
							disabled={aiGenerating || submitting}
						>
							{aiGenerating ? '🤖 AI生成中...' : '🤖 AI生成'}
						</button>
					</div>
					<textarea
						class="textarea"
						bind:value={formData.content}
						placeholder="输入课节的详细内容..."
						rows="12"
						required
						disabled={submitting}
					/>
					<p class="text-sm text-surface-600 mt-1">支持输入多行文本内容，或点击"AI生成"按钮自动生成</p>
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
		max-width: 42rem;
		width: 100%;
		margin: 0 1rem;
		max-height: 90vh;
		overflow-y: auto;
	}
</style>
