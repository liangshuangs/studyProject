<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';

	interface Lesson {
		id: number;
		order: number;
		title: string;
		content: string;
		course: {
			id: number;
			title: string;
			subject: { key: string; name: string };
			gradeLevel: { key: string; name: string };
		};
	}

	let lesson: Lesson | null = null;
	let loading = true;

	$: lessonId = parseInt($page.params.id);

	onMount(async () => {
		try {
			lesson = await api.lessons.getById(lessonId);
		} catch (error) {
			console.error('加载课节失败:', error);
		} finally {
			loading = false;
		}
	});

	function goBack() {
		if (lesson) {
			goto(`/course/${lesson.course.id}`);
		} else {
			goto('/');
		}
	}
</script>

<div class="container mx-auto px-4 py-8">
	<div class="mb-8">
		<button class="btn variant-ghost" onclick={goBack}>← 返回课程</button>
	</div>

	{#if loading}
		<div class="text-center">
			<p>加载中...</p>
		</div>
	{:else if lesson}
		<div class="max-w-4xl mx-auto">
			<div class="card p-8">
				<div class="mb-4">
					<span class="badge variant-filled-primary">{lesson.course.gradeLevel.name}</span>
					<span class="badge variant-filled-secondary ml-2">{lesson.course.subject.name}</span>
					<span class="badge variant-filled ml-2">第 {lesson.order} 课</span>
				</div>
				<p class="text-sm text-surface-600 mb-2">{lesson.course.title}</p>
				<h1 class="h1 mb-8">{lesson.title}</h1>

				<div class="prose prose-lg max-w-none">
					{@html lesson.content.replace(/\n/g, '<br>')}
				</div>
			</div>
		</div>
	{:else}
		<div class="card p-8 text-center">
			<p class="text-lg">课节不存在</p>
		</div>
	{/if}
</div>
