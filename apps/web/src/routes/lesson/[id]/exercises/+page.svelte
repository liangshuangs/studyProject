<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';

	interface Exercise {
		id: number;
		order: number;
		type: string;
		content: string;
		question: string | null;
		answer: string | null;
	}

	let exercises = $state<Exercise[]>([]);
	let loading = $state(true);
	let currentIndex = $state(0);
	let userAnswers = $state<Record<number, string>>({});
	let showResult = $state(false);
	let resultMessage = $state('');

	let lessonId = $derived(parseInt($page.params.id));
	let currentExercise = $derived(exercises[currentIndex]);
	let progress = $derived(exercises.length > 0 ? ((currentIndex + 1) / exercises.length) * 100 : 0);
	let answeredCount = $derived(Object.keys(userAnswers).length);

	onMount(async () => {
		try {
			const response = await fetch(`http://localhost:4000/lessons/${lessonId}/exercises`);
			exercises = await response.json();
		} catch (error) {
			console.error('加载习题失败:', error);
		} finally {
			loading = false;
		}
	});

	function goBack() {
		goto(`/lesson/${lessonId}`);
	}

	function nextExercise() {
		showResult = false;
		resultMessage = '';
		if (currentIndex < exercises.length - 1) {
			currentIndex++;
		}
	}

	function prevExercise() {
		showResult = false;
		resultMessage = '';
		if (currentIndex > 0) {
			currentIndex--;
		}
	}

	function submitAnswer() {
		if (!currentExercise) return;
		
		const userAnswer = userAnswers[currentExercise.id]?.trim().toLowerCase();
		const correctAnswer = currentExercise.answer?.trim().toLowerCase();

		if (!userAnswer) {
			alert('请先输入答案');
			return;
		}

		showResult = true;
		if (userAnswer === correctAnswer) {
			resultMessage = '✅ 回答正确！';
		} else {
			resultMessage = `❌ 回答错误。正确答案是：${currentExercise.answer}`;
		}
	}

	function skipExercise() {
		nextExercise();
	}

	function resetExercises() {
		userAnswers = {};
		currentIndex = 0;
		showResult = false;
		resultMessage = '';
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
	<div class="max-w-4xl mx-auto px-6 py-6">
		<!-- 顶部导航 -->
		<div class="mb-6 flex items-center justify-between">
			<button 
				class="px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 hover:text-gray-900 flex items-center gap-2 text-base font-medium border border-gray-200/50"
				onclick={goBack}
			>
				<span class="text-lg">←</span>
				<span>返回课节</span>
			</button>

			<button
				class="px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-purple-600 hover:text-purple-700 font-medium border border-purple-200"
				onclick={resetExercises}
			>
				🔄 重新开始
			</button>
		</div>

		{#if loading}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="text-center">
					<div class="text-7xl mb-4 animate-bounce">📝</div>
					<p class="text-xl font-bold text-gray-700">正在加载习题...</p>
				</div>
			</div>
		{:else if exercises.length === 0}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-12 text-center border border-white/50">
					<div class="text-6xl mb-4">📚</div>
					<p class="text-2xl font-bold text-gray-800 mb-2">暂无习题</p>
					<p class="text-base text-gray-600 mb-6">这个课节还没有添加习题</p>
					<button
						class="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
						onclick={goBack}
					>
						返回课节
					</button>
				</div>
			</div>
		{:else}
			<div class="max-w-3xl mx-auto">
				<!-- 进度条 -->
				<div class="mb-8">
					<div class="flex justify-between items-center mb-3">
						<span class="text-sm font-semibold text-gray-600">
							第 {currentIndex + 1} / {exercises.length} 题
						</span>
						<div class="flex gap-4 text-sm font-medium">
							<span class="text-purple-600">已答 {answeredCount}</span>
						</div>
					</div>
					<div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
						<div 
							class="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300 rounded-full"
							style="width: {progress}%"
						></div>
					</div>
				</div>

				<!-- 习题卡片 -->
				{#if currentExercise}
					<div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/50 mb-6">
						<!-- 题型标签 -->
						<div class="mb-6">
							{#if currentExercise.type === 'single_choice'}
								<span class="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-semibold">
									单选题
								</span>
							{:else if currentExercise.type === 'multiple_choice'}
								<span class="px-4 py-2 bg-purple-100 text-purple-700 rounded-xl text-sm font-semibold">
									多选题
								</span>
							{:else}
								<span class="px-4 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-semibold">
									填空题
								</span>
							{/if}
						</div>

						<!-- 题目内容 -->
						<div class="mb-6">
							<h2 class="text-2xl font-bold text-gray-800 mb-4 leading-relaxed">
								{currentExercise.content}
							</h2>
							{#if currentExercise.question}
								<p class="text-lg text-gray-600 leading-relaxed">
									{currentExercise.question}
								</p>
							{/if}
						</div>

						<!-- 答题区域 -->
						<div class="mb-6">
							<label class="block mb-3">
								<span class="text-sm font-semibold text-gray-700 mb-2 block">你的答案：</span>
								<input
									type="text"
									class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none text-lg"
									placeholder="请输入答案..."
									bind:value={userAnswers[currentExercise.id]}
									disabled={showResult}
								/>
							</label>
						</div>

						<!-- 结果提示 -->
						{#if showResult}
							<div class="mb-6 p-4 rounded-xl {resultMessage.includes('✅') ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}">
								<p class="text-lg font-semibold {resultMessage.includes('✅') ? 'text-green-700' : 'text-red-700'}">
									{resultMessage}
								</p>
							</div>
						{/if}

						<!-- 操作按钮 -->
						{#if !showResult}
							<div class="grid grid-cols-2 gap-4">
								<button
									class="py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-lg transition-all"
									onclick={skipExercise}
								>
									⏭️ 跳过
								</button>
								<button
									class="py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
									onclick={submitAnswer}
								>
									✅ 提交答案
								</button>
							</div>
						{:else}
							<button
								class="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
								onclick={nextExercise}
								disabled={currentIndex === exercises.length - 1}
							>
								{currentIndex === exercises.length - 1 ? '✨ 已完成' : '➡️ 下一题'}
							</button>
						{/if}
					</div>

					<!-- 导航按钮 -->
					<div class="flex justify-center gap-4">
						<button
							class="px-6 py-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-medium border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
							onclick={prevExercise}
							disabled={currentIndex === 0}
						>
							← 上一题
						</button>
						<button
							class="px-6 py-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-medium border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
							onclick={nextExercise}
							disabled={currentIndex === exercises.length - 1}
						>
							下一题 →
						</button>
					</div>

					<!-- 完成提示 -->
					{#if currentIndex === exercises.length - 1 && showResult}
						<div class="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200 text-center">
							<div class="text-4xl mb-3">🎉</div>
							<p class="text-xl font-bold text-gray-800 mb-2">练习完成！</p>
							<p class="text-gray-600">
								已完成 <span class="font-bold text-green-600">{answeredCount}</span> / {exercises.length} 题
							</p>
						</div>
					{/if}
				{/if}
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
