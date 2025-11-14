<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';

	interface Course {
		id: number;
		title: string;
		description: string;
		subject: { key: string; name: string };
		gradeLevel: { key: string; name: string };
		lessonCount: number;
	}

	let courses: Course[] = [];
	let loading = true;
	let subjectName = '';
	let gradeName = '';

	$: subject = $page.params.subject;
	$: grade = $page.params.grade;

	onMount(async () => {
		try {
			courses = await api.courses.getAll({ subject, grade });
			if (courses.length > 0) {
				subjectName = courses[0].subject.name;
				gradeName = courses[0].gradeLevel.name;
			}
		} catch (error) {
			console.error('加载课程失败:', error);
		} finally {
			loading = false;
		}
	});

	function viewCourse(id: number) {
		goto(`/course/${id}`);
	}
</script>

<div class="container mx-auto px-4 py-8">
	<div class="mb-8">
		<button class="btn variant-ghost" onclick={() => goto('/')}>← 返回首页</button>
	</div>

	<div class="mb-8">
		<h1 class="h1 mb-2">{gradeName}{subjectName}课程</h1>
		<p class="text-surface-600">共 {courses.length} 门课程</p>
	</div>

	{#if loading}
		<div class="text-center">
			<p>加载中...</p>
		</div>
	{:else if courses.length === 0}
		<div class="card p-8 text-center">
			<p class="text-lg">暂无课程</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each courses as course}
				<div class="card variant-ghost p-6">
					<h2 class="h3 mb-2">{course.title}</h2>
					<p class="text-surface-600 mb-4">{course.description || '暂无描述'}</p>
					<div class="flex justify-between items-center">
						<span class="badge variant-filled-secondary">{course.lessonCount} 课节</span>
						<button class="btn variant-filled-primary btn-sm" onclick={() => viewCourse(course.id)}>
							查看课程
						</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
