<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';

	interface Subject {
		id: number;
		key: string;
		name: string;
	}

	interface Grade {
		id: number;
		key: string;
		name: string;
	}

	let subjects: Subject[] = [];
	let grades: Grade[] = [];
	let loading = true;

	onMount(async () => {
		try {
			[subjects, grades] = await Promise.all([api.subjects.getAll(), api.subjects.getGrades()]);
		} catch (error) {
			console.error('加载数据失败:', error);
		} finally {
			loading = false;
		}
	});

	function selectCourse(subjectKey: string, gradeKey: string) {
		goto(`/subjects/${subjectKey}/${gradeKey}`);
	}
</script>

<div class="container mx-auto px-4 py-8">
	<div class="text-center mb-12">
		<h1 class="h1 mb-4">学习网站</h1>
		<p class="text-lg text-surface-600">选择学科和年级开始学习</p>
	</div>

	{#if loading}
		<div class="text-center">
			<p>加载中...</p>
		</div>
	{:else}
		<div class="max-w-4xl mx-auto">
			<div class="card p-8">
				<h2 class="h2 mb-6">选择学科</h2>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
					{#each subjects as subject}
						<div class="card variant-ghost-primary p-6">
							<h3 class="h3 text-center">{subject.name}</h3>
						</div>
					{/each}
				</div>

				<h2 class="h2 mb-6">选择年级</h2>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
					{#each grades as grade}
						<div class="card variant-ghost-secondary p-6">
							<h3 class="h3 text-center">{grade.name}</h3>
						</div>
					{/each}
				</div>

				<h2 class="h2 mb-6">快速进入课程</h2>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
					{#each subjects as subject}
						{#each grades as grade}
							<button
								class="btn variant-filled-primary"
								onclick={() => selectCourse(subject.key, grade.key)}
							>
								{grade.name}{subject.name}
							</button>
						{/each}
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>
