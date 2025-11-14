<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';

	interface Lesson {
		id: number;
		order: number;
		title: string;
	}

	interface Course {
		id: number;
		title: string;
		description: string;
		subject: { key: string; name: string };
		gradeLevel: { key: string; name: string };
		lessons: Lesson[];
	}

	let course: Course | null = null;
	let loading = true;

	$: courseId = parseInt($page.params.id);

	onMount(async () => {
		try {
			course = await api.courses.getById(courseId);
		} catch (error) {
			console.error('加载课程失败:', error);
		} finally {
			loading = false;
		}
	});

	function viewLesson(lessonId: number) {
		goto(`/lesson/${lessonId}`);
	}

	function goBack() {
		if (course) {
			goto(`/subjects/${course.subject.key}/${course.gradeLevel.key}`);
		} else {
			goto('/');
		}
	}
</script>

<div class="container mx-auto px-4 py-8">
	<div class="mb-8">
		<button class="btn variant-ghost" onclick={goBack}>← 返回课程列表</button>
	</div>

	{#if loading}
		<div class="text-center">
			<p>加载中...</p>
		</div>
	{:else if course}
		<div class="max-w-4xl mx-auto">
			<div class="card p-8 mb-8">
				<div class="mb-4">
					<span class="badge variant-filled-primary">{course.gradeLevel.name}</span>
					<span class="badge variant-filled-secondary ml-2">{course.subject.name}</span>
				</div>
				<h1 class="h1 mb-4">{course.title}</h1>
				<p class="text-lg text-surface-600">{course.description || '暂无描述'}</p>
			</div>

			<div class="card p-8">
				<h2 class="h2 mb-6">课节列表</h2>
				{#if course.lessons.length === 0}
					<p class="text-center text-surface-600">暂无课节</p>
				{:else}
					<div class="space-y-4">
						{#each course.lessons as lesson}
							<button
								class="card variant-ghost p-4 w-full text-left hover:variant-filled-surface transition-colors"
								onclick={() => viewLesson(lesson.id)}
							>
								<div class="flex items-center justify-between">
									<div class="flex items-center gap-4">
										<span class="badge variant-filled">{lesson.order}</span>
										<span class="text-lg">{lesson.title}</span>
									</div>
									<span class="text-primary-500">→</span>
								</div>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{:else}
		<div class="card p-8 text-center">
			<p class="text-lg">课程不存在</p>
		</div>
	{/if}
</div>
