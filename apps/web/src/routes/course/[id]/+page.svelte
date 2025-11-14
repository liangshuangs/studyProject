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

<div class="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
	<div class="container mx-auto px-4 py-6 md:py-8">
		<!-- 返回按钮 -->
		<button 
			class="mb-6 px-6 py-3 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 font-bold text-gray-700 flex items-center gap-2 border-4 border-purple-200"
			onclick={goBack}
		>
			<span class="text-2xl">🏠</span>
			<span class="text-lg">返回首页</span>
		</button>

		{#if loading}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="text-center">
					<div class="text-8xl mb-6 animate-bounce">📚</div>
					<p class="text-2xl font-bold text-gray-700">正在加载课程...</p>
				</div>
			</div>
		{:else if course}
			{@const style = getSubjectStyle(course.subject.key)}
			<div class="max-w-5xl mx-auto">
				<!-- 课程信息卡片 -->
				<div class="bg-white rounded-3xl shadow-2xl p-6 md:p-10 mb-8 border-4 {style.border} transform hover:scale-[1.02] transition-all">
					<!-- 标签区域 -->
					<div class="flex flex-wrap gap-3 mb-6">
						<span class="px-5 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-full font-bold text-base md:text-lg shadow-lg flex items-center gap-2">
							<span class="text-xl">🎓</span>
							{course.gradeLevel.name}
						</span>
						<span class="px-5 py-2 {style.bg} {style.text} rounded-full font-bold text-base md:text-lg shadow-lg flex items-center gap-2">
							<span class="text-xl">{style.icon}</span>
							{course.subject.name}
						</span>
					</div>
					
					<!-- 课程标题 -->
					<h1 class="text-3xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent leading-tight">
						{course.title}
					</h1>
					
					<!-- 课程描述 -->
					<div class="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-dashed {style.border}">
						<div class="flex items-start gap-3">
							<span class="text-3xl">📝</span>
							<p class="text-lg md:text-xl text-gray-700 leading-relaxed flex-1">
								{course.description || '开启精彩的学习之旅吧！'}
							</p>
						</div>
					</div>
				</div>

				<!-- 课节列表 -->
				<div class="bg-white rounded-3xl shadow-2xl p-6 md:p-10 border-4 border-green-200">
					<div class="flex items-center gap-4 mb-8 pb-6 border-b-4 border-dashed border-purple-200">
						<span class="text-5xl">📖</span>
						<div>
							<h2 class="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
								课节列表
							</h2>
							<p class="text-gray-600 font-medium mt-2 text-lg">
								共 <span class="text-2xl font-bold text-purple-600">{course.lessons.length}</span> 个精彩课节
							</p>
						</div>
					</div>

					{#if course.lessons.length === 0}
						<div class="text-center py-16">
							<div class="text-8xl mb-6 animate-pulse">😊</div>
							<p class="text-2xl font-bold text-gray-700">还没有课节哦~</p>
							<p class="text-lg text-gray-500 mt-3">敬请期待更多精彩内容</p>
						</div>
					{:else}
						<div class="space-y-4">
							{#each course.lessons as lesson, index}
								{@const colors = [
									{ bg: 'bg-blue-50', border: 'border-blue-400', hover: 'hover:border-blue-500 hover:shadow-blue-200', text: 'text-blue-600' },
									{ bg: 'bg-pink-50', border: 'border-pink-400', hover: 'hover:border-pink-500 hover:shadow-pink-200', text: 'text-pink-600' },
									{ bg: 'bg-green-50', border: 'border-green-400', hover: 'hover:border-green-500 hover:shadow-green-200', text: 'text-green-600' },
									{ bg: 'bg-yellow-50', border: 'border-yellow-400', hover: 'hover:border-yellow-500 hover:shadow-yellow-200', text: 'text-yellow-600' },
									{ bg: 'bg-purple-50', border: 'border-purple-400', hover: 'hover:border-purple-500 hover:shadow-purple-200', text: 'text-purple-600' }
								]}
								{@const color = colors[index % colors.length]}
								<button
									class="{color.bg} rounded-2xl p-5 md:p-6 w-full text-left border-4 {color.border} {color.hover} shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1"
									onclick={() => viewLesson(lesson.id)}
								>
									<div class="flex items-center justify-between gap-4">
										<div class="flex items-center gap-4 flex-1">
											<!-- 序号 -->
											<div class="flex-shrink-0 w-12 h-12 md:w-14 md:h-14 {color.text} bg-white rounded-xl flex items-center justify-center font-bold text-xl md:text-2xl shadow-md border-2 {color.border}">
												{lesson.order}
											</div>
											
											<!-- 图标和标题 -->
											<div class="flex items-center gap-3 flex-1 min-w-0">
												<span class="text-3xl md:text-4xl flex-shrink-0">{getLessonIcon(index)}</span>
												<span class="text-lg md:text-xl font-bold text-gray-800 leading-tight">{lesson.title}</span>
											</div>
										</div>
										
										<!-- 箭头 -->
										<span class="{color.text} font-bold text-2xl md:text-3xl flex-shrink-0 animate-pulse">→</span>
									</div>
								</button>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		{:else}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="bg-white rounded-3xl shadow-2xl p-12 text-center border-4 border-red-300">
					<div class="text-8xl mb-6">😢</div>
					<p class="text-3xl font-bold text-gray-800 mb-3">课程不存在</p>
					<p class="text-lg text-gray-600 mb-6">可能已被删除或链接有误</p>
					<button
						class="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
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
