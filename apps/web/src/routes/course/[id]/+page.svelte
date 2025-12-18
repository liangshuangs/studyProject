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

	let course = $state<Course | null>(null);
	let loading = $state(true);

	let courseId = $derived(parseInt($page.params.id));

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
		goto('/');
	}

	function getSubjectStyle(key: string) {
		const styles: Record<string, { bg: string; text: string; icon: string; border: string }> = {
			english: { bg: 'bg-blue-100', text: 'text-blue-600', icon: '🌈', border: 'border-blue-400' },
			chinese: { bg: 'bg-pink-100', text: 'text-pink-600', icon: '📖', border: 'border-pink-400' },
			math: { bg: 'bg-green-100', text: 'text-green-600', icon: '🎯', border: 'border-green-400' },
		};
		return styles[key] || { bg: 'bg-purple-100', text: 'text-purple-600', icon: '⭐', border: 'border-purple-400' };
	}

	function getLessonIcon(index: number) {
		const icons = ['🎨', '✨', '🌟', '💡', '🎪', '🎭', '🎨', '🎯', '🎈', '🎀'];
		return icons[index % icons.length];
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
	<div class="max-w-4xl mx-auto px-6 py-6">
		<!-- 返回按钮 -->
		<button 
			class="mb-6 px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 hover:text-gray-900 flex items-center gap-2 text-base font-medium border border-gray-200/50"
			onclick={goBack}
		>
			<span class="text-lg">←</span>
			<span>返回</span>
		</button>

		{#if loading}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="text-center">
					<div class="text-7xl mb-4 animate-bounce">📚</div>
					<p class="text-xl font-bold text-gray-700">正在加载课程...</p>
				</div>
			</div>
		{:else if course}
			{@const style = getSubjectStyle(course.subject.key)}
			<div>
				<!-- 课程信息头部 -->
				<div class="mb-6">
					<!-- 标签 -->
					<div class="flex items-center gap-3 mb-4">
						<span class="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-xl text-sm font-semibold shadow-lg shadow-yellow-200/50">
							🎓 {course.gradeLevel.name}
						</span>
						<span class="px-4 py-2 bg-gradient-to-r from-blue-400 to-purple-400 text-white rounded-xl text-sm font-semibold shadow-lg shadow-purple-200/50">
							{style.icon} {course.subject.name}
						</span>
					</div>
					
					<!-- 课程标题 -->
					<h1 class="text-4xl font-bold mb-0 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent leading-tight">
						{course.title}
					</h1>
				</div>

				<!-- 课节列表卡片 -->
				<div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/50">
					<!-- 标题区 -->
					<div class="flex items-center gap-4 mb-6 pb-5 border-b-2 border-gray-100">
						<div class="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200/50">
							<span class="text-3xl">📚</span>
						</div>
						<div class="flex-1">
							<h2 class="text-2xl font-bold text-gray-800">
								课节列表
							</h2>
							<p class="text-gray-500 mt-1 text-sm">
								共 <span class="font-bold text-purple-600">{course.lessons.length}</span> 个课节
							</p>
						</div>
					</div>

					{#if course.lessons.length === 0}
						<div class="text-center py-16">
							<div class="text-6xl mb-4 opacity-50">📝</div>
							<p class="text-xl font-medium text-gray-600">暂无课节</p>
						</div>
					{:else}
						<div class="space-y-3">
							{#each course.lessons as lesson, index}
								{@const gradients = [
									'from-blue-500 to-cyan-500',
									'from-purple-500 to-pink-500',
									'from-green-500 to-emerald-500',
									'from-orange-500 to-red-500',
									'from-indigo-500 to-purple-500'
								]}
								{@const gradient = gradients[index % gradients.length]}
								<button
									class="w-full text-left bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border-2 border-gray-100 hover:border-purple-300 transition-all hover:shadow-lg group relative overflow-hidden"
									onclick={() => viewLesson(lesson.id)}
								>
									<!-- 背景装饰 -->
									<div class="absolute inset-0 bg-gradient-to-r {gradient} opacity-0 group-hover:opacity-5 transition-opacity"></div>
									
									<div class="flex items-center gap-5 relative">
										<!-- 序号 -->
										<div class="flex-shrink-0 w-14 h-14 bg-gradient-to-br {gradient} rounded-xl flex items-center justify-center font-bold text-2xl text-white shadow-lg group-hover:scale-110 transition-transform">
											{lesson.order}
										</div>
										
										<!-- 标题 -->
										<div class="flex-1 min-w-0">
											<h3 class="text-lg font-bold text-gray-800 group-hover:text-purple-600 transition-colors leading-tight">
												{lesson.title}
											</h3>
										</div>
										
										<!-- 箭头 -->
										<div class="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 group-hover:bg-purple-100 flex items-center justify-center transition-all group-hover:translate-x-1">
											<svg class="w-5 h-5 text-gray-400 group-hover:text-purple-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
											</svg>
										</div>
									</div>
								</button>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		{:else}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-12 text-center border border-white/50">
					<div class="text-6xl mb-4">😢</div>
					<p class="text-2xl font-bold text-gray-800 mb-2">课程不存在</p>
					<p class="text-base text-gray-600 mb-6">可能已被删除或链接有误</p>
					<button
						class="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
						onclick={goBack}
					>
						返回首页
					</button>
				</div>
			</div>
		{/if}
	</div>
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
