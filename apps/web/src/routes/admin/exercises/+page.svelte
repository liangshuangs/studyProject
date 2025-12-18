<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/api/client';

	let exercises = $state<any[]>([]);
	let lessons = $state<any[]>([]);
	let courses = $state<any[]>([]);
	let subjects = $state<any[]>([]);
	let grades = $state<any[]>([]);
	let loading = $state(true);
	let showModal = $state(false);
	let editingExercise = $state<any>(null);
	let formData = $state({ lessonId: 0, order: 1, type: 'fill_blank', content: '', question: '', answer: '' });
	let submitting = $state(false);
	let errorMessage = $state('');
	let searchQuery = $state('');
	let filterLessonId = $state(0);
	let filterCourseId = $state(0);
	let filterSubjectId = $state(0);
	let filterGradeLevelId = $state(0);

	onMount(async () => {
		try {
			const [lessonsRes, coursesRes, subjectsRes, gradesRes] = await Promise.all([
				api.admin.getList('lessons', {}),
				api.courses.getAll(),
				api.subjects.getAll(),
				api.subjects.getGrades()
			]);
			lessons = lessonsRes.data;
			courses = coursesRes;
			subjects = subjectsRes;
			grades = gradesRes;
			await loadExercises();
		} catch (error: any) {
			console.error('初始化失败:', error);
			errorMessage = '加载数据失败，请刷新页面重试';
			loading = false;
		}
	});

	async function loadExercises() {
		loading = true;
		errorMessage = '';
		try {
			const response = await api.admin.getList('exercises', {
				search: searchQuery || undefined,
				lessonId: filterLessonId || undefined,
				courseId: filterCourseId || undefined,
				subjectId: filterSubjectId || undefined,
				gradeLevelId: filterGradeLevelId || undefined,
			});
			exercises = response.data;
		} catch (error: any) {
			console.error('加载习题失败:', error);
			errorMessage = `加载习题列表失败: ${error.message || '未知错误'}`;
		} finally {
			loading = false;
		}
	}

	function openCreateModal() {
		editingExercise = null;
		formData = { lessonId: 0, order: 1, type: 'fill_blank', content: '', question: '', answer: '' };
		errorMessage = '';
		showModal = true;
	}

	function openEditModal(exercise: any) {
		editingExercise = exercise;
		formData = {
			lessonId: exercise.lessonId,
			order: exercise.order,
			type: exercise.type || 'fill_blank',
			content: exercise.content,
			question: exercise.question || '',
			answer: exercise.answer || ''
		};
		errorMessage = '';
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingExercise = null;
		formData = { lessonId: 0, order: 1, type: 'fill_blank', content: '', question: '', answer: '' };
		errorMessage = '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		errorMessage = '';

		if (formData.lessonId === 0) {
			errorMessage = '请选择课节';
			return;
		}
		if (formData.order < 1) {
			errorMessage = '序号必须大于0';
			return;
		}

		submitting = true;

		try {
			const submitData = {
				lessonId: formData.lessonId,
				order: formData.order,
				type: formData.type,
				content: formData.content,
				question: formData.question || undefined,
				answer: formData.answer || undefined,
			};

			if (editingExercise) {
				await api.admin.update('exercises', editingExercise.id, submitData);
				alert('✅ 习题更新成功！');
			} else {
				await api.admin.create('exercises', submitData);
				alert('✅ 习题创建成功！');
			}
			closeModal();
			await loadExercises();
		} catch (error: any) {
			console.error('提交失败:', error);
			errorMessage = error.message || '操作失败，请重试';
		} finally {
			submitting = false;
		}
	}

	async function deleteExercise(exercise: any) {
		if (!confirm(`确定删除习题 #${exercise.order} 吗？此操作不可恢复。`)) {
			return;
		}

		try {
			await api.admin.delete('exercises', exercise.id);
			alert('✅ 习题删除成功！');
			await loadExercises();
		} catch (error: any) {
			console.error('删除失败:', error);
			alert('❌ 删除失败：' + (error.message || '未知错误'));
		}
	}

	function handleSearch() {
		loadExercises();
	}
</script>

<div class="max-w-6xl">
	<div class="mb-8 flex justify-between items-center">
		<div>
			<h1 class="h2 mb-2">习题管理</h1>
			<p class="text-surface-600">管理系统中的所有习题</p>
		</div>
		<button class="btn variant-filled-primary" onclick={openCreateModal}>
			<span>+ 新增习题</span>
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
				placeholder="搜索习题内容..."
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
		{:else if exercises.length === 0}
			<div class="p-12 text-center">
				<div class="text-6xl mb-4">📝</div>
				<h3 class="h3 mb-2">暂无习题数据</h3>
				<p class="text-surface-600 mb-4">点击右上角"新增习题"按钮添加第一个习题</p>
			</div>
		{:else}
			<div class="table-container">
				<table class="table table-hover">
					<thead>
						<tr>
							<th class="w-20">ID</th>
							<th>课节</th>
							<th>学科</th>
							<th>年级</th>
							<th class="w-20">序号</th>
							<th class="w-24">题型</th>
							<th>习题内容</th>
							<th class="w-32">操作</th>
						</tr>
					</thead>
					<tbody>
						{#each exercises as exercise}
							<tr>
								<td>{exercise.id}</td>
								<td class="font-semibold">{exercise.lesson.title}</td>
								<td>
									<span class="badge variant-soft-primary">{exercise.lesson.course.subject.name}</span>
								</td>
								<td>
									<span class="badge variant-soft-secondary">{exercise.lesson.course.gradeLevel.name}</span>
								</td>
								<td class="font-bold">{exercise.order}</td>
								<td>
									{#if exercise.type === 'single_choice'}
										<span class="badge variant-filled-primary">单选</span>
									{:else if exercise.type === 'multiple_choice'}
										<span class="badge variant-filled-secondary">多选</span>
									{:else}
										<span class="badge variant-filled">填空</span>
									{/if}
								</td>
								<td class="max-w-md truncate">{exercise.content}</td>
								<td>
									<div class="flex gap-2">
										<button
											class="btn btn-sm variant-ghost-primary"
											onclick={() => openEditModal(exercise)}
										>
											✏️ 编辑
										</button>
										<button
											class="btn btn-sm variant-ghost-error"
											onclick={() => deleteExercise(exercise)}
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
				共 {exercises.length} 条记录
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
			<h2 class="h3 mb-6">{editingExercise ? '编辑习题' : '新增习题'}</h2>

			{#if errorMessage}
				<div class="alert variant-filled-error mb-4">
					<p>{errorMessage}</p>
				</div>
			{/if}

			<form onsubmit={handleSubmit}>
				<label class="label mb-4">
					<span class="font-semibold mb-2 block">课节 *</span>
					<select class="select" bind:value={formData.lessonId} required disabled={submitting}>
						<option value={0} disabled>请选择课节</option>
						{#each lessons as lesson}
							<option value={lesson.id}>
								{lesson.title} ({lesson.course?.subject?.name} - {lesson.course?.gradeLevel?.name})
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
						placeholder="习题顺序编号"
						min="1"
						required
						disabled={submitting}
					/>
					<p class="text-sm text-surface-600 mt-1">用于排序，数字越小排在越前</p>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">题型 *</span>
					<select class="select" bind:value={formData.type} required disabled={submitting}>
						<option value="fill_blank">填空题</option>
						<option value="single_choice">单选题</option>
						<option value="multiple_choice">多选题</option>
					</select>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">习题内容 *</span>
					<textarea
						class="textarea"
						bind:value={formData.content}
						placeholder="输入习题的主要内容..."
						rows="6"
						required
						disabled={submitting}
					/>
				</label>

				<label class="label mb-4">
					<span class="font-semibold mb-2 block">问题（选填）</span>
					<textarea
						class="textarea"
						bind:value={formData.question}
						placeholder="输入问题（可选）..."
						rows="3"
						disabled={submitting}
					/>
				</label>

				<label class="label mb-6">
					<span class="font-semibold mb-2 block">答案（选填）</span>
					<textarea
						class="textarea"
						bind:value={formData.answer}
						placeholder="输入答案（可选）..."
						rows="3"
						disabled={submitting}
					/>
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
