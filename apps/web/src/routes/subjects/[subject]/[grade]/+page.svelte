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

<div class="max-w-6xl mx-auto px-6 py-6">
	<div class="mb-5">
		<button 
			class="px-5 py-2.5 bg-white rounded-lg shadow hover:shadow-md transition-all text-gray-600 hover:text-gray-800 flex items-center gap-2 text-base"
			onclick={() => goto('/')}
		>
			<span>←</span>
			<span>返回首页</span>
		</button>
	</div>

	<div class="mb-6">
		<h1 class="text-3xl font-bold text-gray-800 mb-2">{gradeName}{subjectName}课程</h1>
		<p class="text-gray-600">共 <span class="font-bold text-purple-600">{courses.length}</span> 门课程</p>
	</div>

	{#if loading}
		<div class="flex items-center justify-center min-h-[50vh]">
			<div class="text-center">
				<div class="text-6xl mb-4 animate-bounce">📚</div>
				<p class="text-xl font-bold text-gray-700">正在加载...</p>
			</div>
		</div>
	{:else if courses.length === 0}
		<div class="bg-white rounded-2xl shadow-lg p-10 text-center border border-gray-200">
			<div class="text-6xl mb-4">😊</div>
			<p class="text-xl font-bold text-gray-800">暂无课程</p>
		</div>
	{:else}
		<div class="grid grid-cols-2 gap-5">
			{#each courses as course}
				<div class="bg-white rounded-xl p-5 shadow-md border-2 border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all">
					<h2 class="text-xl font-bold text-gray-800 mb-2">{course.title}</h2>
					<p class="text-gray-600 mb-4 text-sm">{course.description || '暂无描述'}</p>
					<div class="flex justify-between items-center">
						<span class="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
							{course.lessonCount} 课节
						</span>
						<button 
							class="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium text-sm hover:bg-purple-700 transition-colors"
							onclick={() => viewCourse(course.id)}
						>
							查看课程
						</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	@keyframes bounce {
		0%, 100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-10px);
		}
	}

	.animate-bounce {
		animation: bounce 1s infinite;
	}
</style>
